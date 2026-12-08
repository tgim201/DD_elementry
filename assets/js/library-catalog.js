/* =====================================================================
 *  학교도서관 장서 목록 CSV 로컬 연결 모듈 (library-catalog.js)
 *  - 브라우저 안에서만 처리 (외부 서버 전송 없음)
 *  - UTF-8 / EUC-KR 자동 판별 (한글 깨짐 방지)
 *  - 대출자·학생 개인정보 열 자동 제외
 *  - 5,000권 이상 대용량 목록도 멈춤 없이 빠르게 검색
 *  - 목록에 없는 도서는 절대 지어내지 않음
 * ===================================================================== */
(function (global) {
  'use strict';

  const { esc } = global.Util;

  const PII_HEADER_RE = /(대출자|이용자|차용자|학생명|학생이름|성명|학번|학년반번호|전화|연락처|휴대폰|주소|생년월일|주민|이메일|아이디|회원번호)/i;

  const FIELD_SPECS = [
    { key: 'title', label: '서명 (책 제목 · 필수)', patterns: [/^(서명|도서명|자료명|책제목|표제|제목|title)$/i, /(서명|도서명|자료명|표제|책\s*제목)/i] },
    { key: 'author', label: '저자 (지은이)', patterns: [/^(저자|지은이|저작자|글쓴이|author)$/i, /(저자|지은이|저작자)/i] },
    { key: 'publisher', label: '출판사 (발행처)', patterns: [/^(출판사|발행처|발행사|publisher)$/i, /(출판사|발행처|발행자)/i] },
    { key: 'year', label: '출판연도 (발행년)', patterns: [/^(출판연도|발행년|발행연도|출판년|year)$/i, /(출판연도|발행년|발행연|출판년)/i] },
    { key: 'callNo', label: '청구기호 (또는 분류기호)', patterns: [/^(청구기호|분류기호|청구번호|분류번호|kdc|callno)$/i, /(청구기호|분류기호|청구번호|분류번호|kdc)/i] },
    { key: 'available', label: '대출 가능 여부', patterns: [/^(대출가능|대출가능여부|도서상태|자료상태|대출상태|상태|available|status)$/i, /(대출.*가능|도서상태|자료상태|대출상태)/i] },
  ];

  const state = {
    fileName: '',
    encoding: '',
    headers: [],       // 개인정보 열이 제외된 열 목록 [{ index, name }]
    ignoredPiiCols: [],
    rawRows: [],       // 원시 배열 행 (개인정보 열은 이미 공백 처리됨)
    mapping: { title: -1, author: -1, publisher: -1, year: -1, callNo: -1, available: -1 },
    books: [],         // 정규화된 도서 배열 (6개 열만 보관)
    uploadedAt: '',
    uploadedAtMs: 0,
    fingerprint: '',
    syncStatus: 'idle', // 'idle' | 'synced' | 'local_only' | 'syncing' | 'failed' | 'conflict'
    syncError: '',
    remoteMeta: null,
  };

  function computeFingerprint(fileName, books, uploadedAtMs) {
    const first = books[0] ? `${books[0].title}|${books[0].callNo}` : '';
    const last = books.length > 1 ? `${books[books.length - 1].title}|${books[books.length - 1].callNo}` : '';
    const raw = `${fileName}|${books.length}|${first}|${last}|${uploadedAtMs || 0}`;
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fp_' + (h >>> 0).toString(16);
  }

  /** UTF-8(strict) 우선 디코딩 후 실패 시 EUC-KR 자동 전환 */
  function decodeBuffer(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    // UTF-8 BOM
    if (bytes.length >= 3 && bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) {
      return { text: new TextDecoder('utf-8').decode(bytes.subarray(3)), encoding: 'UTF-8 (BOM)' };
    }
    try {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      return { text, encoding: 'UTF-8' };
    } catch (_) {
      try {
        const text = new TextDecoder('euc-kr').decode(bytes);
        return { text, encoding: 'EUC-KR' };
      } catch (__) {
        return { text: new TextDecoder('utf-8').decode(bytes), encoding: 'UTF-8 (fallback)' };
      }
    }
  }

  /** RFC-4180 호환 고속 CSV 파서 (쉼표·따옴표·줄바꿈 지원) */
  function parseCsvText(text) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;
    const len = text.length;

    for (let i = 0; i < len; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (i + 1 < len && text[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field.trim());
        field = '';
      } else if (ch === '\r') {
        if (i + 1 < len && text[i + 1] === '\n') i++;
        row.push(field.trim());
        if (row.some(c => c !== '')) rows.push(row);
        row = [];
        field = '';
      } else if (ch === '\n') {
        row.push(field.trim());
        if (row.some(c => c !== '')) rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
    if (field !== '' || row.length > 0) {
      row.push(field.trim());
      if (row.some(c => c !== '')) rows.push(row);
    }
    return rows;
  }

  /** 열 이름 기반 자동 열 연결 추정 */
  function autoDetectMapping(safeHeaders) {
    const mapping = { title: -1, author: -1, publisher: -1, year: -1, callNo: -1, available: -1 };
    const usedIndices = new Set();

    FIELD_SPECS.forEach(spec => {
      for (const pat of spec.patterns) {
        const found = safeHeaders.find(h => !usedIndices.has(h.index) && pat.test(h.name));
        if (found) {
          mapping[spec.key] = found.index;
          usedIndices.add(found.index);
          break;
        }
      }
    });
    return mapping;
  }

  /** 청구기호에서 KDC 백의 자리(000~900) 추출 */
  function extractKdcMajor(callNo) {
    const m = String(callNo || '').match(/(?:^|[^\d])([0-9])\d{2}(?:\.\d+)?/);
    return m ? `${m[1]}00` : '';
  }

  /** 현재 열 연결 설정으로 도서 객체 배열 생성 */
  function rebuildBooks() {
    const m = state.mapping;
    const books = [];
    if (m.title < 0) {
      state.books = [];
      return books;
    }
    for (let i = 0; i < state.rawRows.length; i++) {
      const r = state.rawRows[i];
      const title = (r[m.title] || '').trim();
      if (!title) continue;
      const author = m.author >= 0 ? (r[m.author] || '').trim() : '';
      const publisher = m.publisher >= 0 ? (r[m.publisher] || '').trim() : '';
      const year = m.year >= 0 ? (r[m.year] || '').trim() : '';
      const callNo = m.callNo >= 0 ? (r[m.callNo] || '').trim() : '';
      const available = m.available >= 0 ? (r[m.available] || '').trim() : '';
      books.push({
        id: `libbook_${i}`,
        title,
        titleLower: title.toLowerCase(),
        author,
        publisher,
        year,
        callNo,
        kdcMajor: extractKdcMajor(callNo),
        available,
      });
    }
    state.books = books;
    return books;
  }

  /** ArrayBuffer에서 CSV 로드 (브라우저 로컬 전용) */
  function loadFromArrayBuffer(arrayBuffer, fileName) {
    const { text, encoding } = decodeBuffer(arrayBuffer);
    const rows = parseCsvText(text);
    if (!rows.length) {
      throw new Error('파일에서 읽을 수 있는 행을 찾지 못했습니다.');
    }
    const headerRow = rows[0];
    const safeHeaders = [];
    const piiIndices = new Set();
    const ignoredPiiCols = [];

    headerRow.forEach((colName, idx) => {
      const cleanName = String(colName || `열 ${idx + 1}`).trim();
      if (PII_HEADER_RE.test(cleanName)) {
        piiIndices.add(idx);
        ignoredPiiCols.push(cleanName);
      } else {
        safeHeaders.push({ index: idx, name: cleanName });
      }
    });

    // 개인정보 열 값은 메모리에도 보관하지 않고 즉시 제거
    const dataRows = rows.slice(1).map(r => r.map((cell, idx) => (piiIndices.has(idx) ? '' : cell)));

    const nowMs = Date.now();
    state.fileName = fileName || '장서목록.csv';
    state.encoding = encoding;
    state.headers = safeHeaders;
    state.ignoredPiiCols = ignoredPiiCols;
    state.rawRows = dataRows;
    state.mapping = autoDetectMapping(safeHeaders);
    rebuildBooks();
    state.uploadedAtMs = nowMs;
    state.uploadedAt = new Date(nowMs).toLocaleString('ko-KR');
    state.fingerprint = computeFingerprint(state.fileName, state.books, nowMs);
    state.syncStatus = 'local_only';
    state.syncError = '';
    state.remoteMeta = null;

    return getSummary();
  }

  /** File 객체에서 CSV 로드 */
  function loadFromFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('파일이 선택되지 않았습니다.'));
      const reader = new FileReader();
      reader.onload = () => {
        try {
          resolve(loadFromArrayBuffer(reader.result, file.name));
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('파일을 읽는 중 오류가 발생했습니다.'));
      reader.readAsArrayBuffer(file);
    });
  }

  /** 열 연결 수동 변경 */
  function updateMapping(newMapping) {
    state.mapping = { ...state.mapping, ...newMapping };
    rebuildBooks();
    const nowMs = Date.now();
    state.uploadedAtMs = nowMs;
    state.uploadedAt = new Date(nowMs).toLocaleString('ko-KR');
    state.fingerprint = computeFingerprint(state.fileName, state.books, nowMs);
    state.syncStatus = 'local_only';
    state.syncError = '';
    return getSummary();
  }

  /**
   * 6개 허용 열(서명·저자·출판사·출판연도·청구기호·대출가능여부)만 추출해 저장용 레코드 생성
   * 개인정보 열은 절대 포함하지 않음.
   */
  function exportCompactRecord() {
    const rows = state.books.map(b => [
      b.title || '',
      b.author || '',
      b.publisher || '',
      b.year || '',
      b.callNo || '',
      b.available || '',
    ]);
    return {
      fileName: state.fileName || '장서목록.csv',
      encoding: state.encoding || 'UTF-8',
      totalBooks: rows.length,
      uploadedAt: state.uploadedAt || new Date().toLocaleString('ko-KR'),
      uploadedAtMs: state.uploadedAtMs || Date.now(),
      fingerprint: state.fingerprint || computeFingerprint(state.fileName, state.books, state.uploadedAtMs),
      rows,
    };
  }

  /** 저장된(로컬/Firestore) 6열 튜플 레코드를 메모리에 복원 */
  function loadFromCompactRecord(record, syncMeta) {
    if (!record || !Array.isArray(record.rows)) {
      clearCatalog();
      return getSummary();
    }
    const books = [];
    for (let i = 0; i < record.rows.length; i++) {
      const tup = record.rows[i];
      if (!Array.isArray(tup)) continue;
      const title = String(tup[0] || '').trim();
      if (!title) continue;
      const author = String(tup[1] || '').trim();
      const publisher = String(tup[2] || '').trim();
      const year = String(tup[3] || '').trim();
      const callNo = String(tup[4] || '').trim();
      const available = String(tup[5] || '').trim();
      books.push({
        id: `libbook_${i}`,
        title,
        titleLower: title.toLowerCase(),
        author,
        publisher,
        year,
        callNo,
        kdcMajor: extractKdcMajor(callNo),
        available,
      });
    }
    state.fileName = record.fileName || '장서목록.csv';
    state.encoding = record.encoding || 'UTF-8';
    state.headers = [];
    state.ignoredPiiCols = [];
    state.rawRows = [];
    state.mapping = { title: 0, author: 1, publisher: 2, year: 3, callNo: 4, available: 5 };
    state.books = books;
    state.uploadedAt = record.uploadedAt || '';
    state.uploadedAtMs = +(record.uploadedAtMs || 0);
    state.fingerprint = record.fingerprint || computeFingerprint(state.fileName, books, state.uploadedAtMs);
    if (syncMeta) setSyncMeta(syncMeta);
    return getSummary();
  }

  function setSyncMeta(meta) {
    if (!meta) return;
    if (meta.syncStatus !== undefined) state.syncStatus = meta.syncStatus;
    if (meta.syncError !== undefined) state.syncError = meta.syncError;
    if (meta.remoteMeta !== undefined) state.remoteMeta = meta.remoteMeta;
    if (meta.uploadedAt !== undefined) state.uploadedAt = meta.uploadedAt;
    if (meta.uploadedAtMs !== undefined) state.uploadedAtMs = meta.uploadedAtMs;
    if (meta.fingerprint !== undefined) state.fingerprint = meta.fingerprint;
  }

  /** 장서 목록 완전 삭제 (메모리 초기화) */
  function clearCatalog() {
    state.fileName = '';
    state.encoding = '';
    state.headers = [];
    state.ignoredPiiCols = [];
    state.rawRows = [];
    state.mapping = { title: -1, author: -1, publisher: -1, year: -1, callNo: -1, available: -1 };
    state.books = [];
    state.uploadedAt = '';
    state.uploadedAtMs = 0;
    state.fingerprint = '';
    state.syncStatus = 'idle';
    state.syncError = '';
    state.remoteMeta = null;
  }

  const TOPIC_SYNONYMS = [
    { re: /문화\s*유산|문화재/, terms: ['문화유산', '문화재', '유물', '유적'] },
    { re: /우리\s*고장|지역\s*사회|마을/, terms: ['고장', '마을', '지역', '지도'] },
    { re: /생태계|먹이\s*그물|먹이\s*사슬/, terms: ['생태계', '먹이', '생물', '자연'] },
    { re: /기후\s*변화|환경\s*오염|지구\s*온난화|탄소/, terms: ['기후', '환경', '지구', '온난화', '탄소'] },
    { re: /가짜\s*뉴스|허위\s*정보|미디어|매체|신뢰성/, terms: ['가짜뉴스', '뉴스', '미디어', '정보'] },
    { re: /저작권|출처|인용/, terms: ['저작권', '출처', '정보윤리'] },
    { re: /십진\s*분류|KDC|청구\s*기호|도서관/, terms: ['도서관', '분류', '책', '백과'] },
    { re: /민주\s*주의|선거|인권|헌법/, terms: ['민주주의', '선거', '인권', '헌법', '시민'] },
    { re: /사계절|계절|날씨/, terms: ['사계절', '계절', '봄', '여름', '가을', '겨울', '날씨'] },
    { re: /분수|소수|도형|그래프/, terms: ['분수', '소수', '도형', '그래프', '수학'] },
    { re: /인공지능|코딩|소프트웨어|로봇/, terms: ['인공지능', 'AI', '코딩', '로봇', '컴퓨터'] },
  ];

  const ELEM_FRIENDLY_RE = /(초등|어린이|그림책|동화|이야기|탐험|백과|만화|교과서|아동|키즈|와이|Why|질문)/i;
  const UNAVAIL_STATUS_RE = /(불가|대출중|대출 중|분실|파손|폐기|제적|수리|예약중|연체)/i;
  const AVAIL_STATUS_RE = /(가능|비치|서가|^Y$|^O$)/i;

  /** 주제어 추출 (기본 주제어 + 확장 동의어 분리) */
  function extractQueryTerms(topic, areaName, extraKeywords) {
    const cleanTokens = str => String(str || '')
      .split(/[\s,·⋅.()/'"?!:~\-]+/)
      .map(w => w.replace(/(에서|으로|에게|부터|까지|하기|하는|한|의|을|를|은|는|이|가|와|과|에|로|도)$/, '').trim())
      .filter(w => w.length >= 2 && !/^(우리|방법|이해|탐구|활동|알기|여러|가지|다양|수업|단원|초등|학생|문제|해결|내용|특징|과정|결과|생활|모습|살펴보기|알아보기)$/.test(w));

    const primary = cleanTokens(topic);
    const secondary = cleanTokens([...(extraKeywords || []), areaName || ''].join(' '));
    const topicText = String(topic || '');
    const contextText = [...(extraKeywords || []), areaName || ''].join(' ');
    const topicSynonyms = [];
    const contextSynonyms = [];
    TOPIC_SYNONYMS.forEach(rule => {
      if (topicText && rule.re.test(topicText)) {
        rule.terms.forEach(t => {
          if (!primary.includes(t)) topicSynonyms.push(t);
        });
      } else if (contextText && rule.re.test(contextText)) {
        rule.terms.forEach(t => {
          if (!primary.includes(t) && !secondary.includes(t)) contextSynonyms.push(t);
        });
      }
    });

    return {
      primary: [...new Set(primary)],
      secondary: [...new Set(secondary.filter(t => !primary.includes(t)))],
      topicSynonyms: [...new Set(topicSynonyms)],
      contextSynonyms: [...new Set(contextSynonyms)],
    };
  }

  /**
   * 주제어와 서명 겹침 + recommendKDC 추천 분류번호로 도서 정렬 (최대 10권)
   * 목록에 없는 책은 절대 지어내지 않음.
   */
  function searchMatchingBooks(topic, subjectKey, areaName, extraKeywords, limit) {
    const maxCount = limit || 10;
    if (!state.books.length) {
      return { loaded: false, totalBooks: 0, matches: [], kdcRecommendations: [] };
    }
    const kdcList = global.Recommender
      ? global.Recommender.recommendKDC(subjectKey || 'korean', areaName || '', topic || '')
      : [];
    const primaryKdc = kdcList[0] ? kdcList[0].code : '';
    const secondaryKdcs = kdcList.slice(1).map(k => k.code);

    const rawTopic = String(topic || '').trim().toLowerCase();
    const compactTopic = rawTopic.replace(/\s+/g, '');
    const { primary, secondary, topicSynonyms, contextSynonyms } = extractQueryTerms(topic, areaName, extraKeywords);
    const hasTopicText = rawTopic.length >= 2;

    const scored = [];
    for (let i = 0; i < state.books.length; i++) {
      const book = state.books[i];
      const titleCompact = book.titleLower.replace(/\s+/g, '');
      let topicDirectScore = 0;
      let contextScore = 0;
      const matchedTerms = [];

      if (hasTopicText && (book.titleLower.includes(rawTopic) || (compactTopic.length >= 2 && titleCompact.includes(compactTopic)))) {
        topicDirectScore += 32;
      }
      primary.forEach(term => {
        const tl = term.toLowerCase();
        if (book.titleLower.includes(tl) || titleCompact.includes(tl)) {
          topicDirectScore += 18;
          if (!matchedTerms.includes(term)) matchedTerms.push(term);
        }
      });
      topicSynonyms.forEach(term => {
        const tl = term.toLowerCase();
        if (book.titleLower.includes(tl) || titleCompact.includes(tl)) {
          topicDirectScore += 12;
          if (!matchedTerms.includes(term)) matchedTerms.push(term);
        }
      });
      secondary.forEach(term => {
        const tl = term.toLowerCase();
        if (book.titleLower.includes(tl) || titleCompact.includes(tl)) {
          contextScore += 8;
          if (!matchedTerms.includes(term)) matchedTerms.push(term);
        }
      });
      contextSynonyms.forEach(term => {
        const tl = term.toLowerCase();
        if (book.titleLower.includes(tl) || titleCompact.includes(tl)) {
          contextScore += 6;
          if (!matchedTerms.includes(term)) matchedTerms.push(term);
        }
      });

      const titleScore = topicDirectScore + contextScore;
      let kdcScore = 0;
      let kdcMatchedCode = '';
      if (book.kdcMajor && primaryKdc && book.kdcMajor === primaryKdc) {
        kdcScore = 8;
        kdcMatchedCode = primaryKdc;
      } else if (book.kdcMajor && secondaryKdcs.includes(book.kdcMajor)) {
        kdcScore = 4;
        kdcMatchedCode = book.kdcMajor;
      }

      // 주제가 입력된 경우에는 '주제 자체의 핵심어(또는 주제 유사어)'가 서명과 일치해야만 적합 도서로 채택 (무관한 단원 도서 억지 매칭 방지)
      const totalScore = hasTopicText
        ? (topicDirectScore > 0 ? (titleScore + kdcScore) : 0)
        : (titleScore > 0 ? (titleScore + kdcScore) : kdcScore);
      if (totalScore <= 0) continue;

      const isAvailable = !book.available || !UNAVAIL_STATUS_RE.test(book.available);
      const availBoost = (book.available && AVAIL_STATUS_RE.test(book.available) && isAvailable) ? 2 : (isAvailable ? 0 : -4);
      const isElementaryFriendly = ELEM_FRIENDLY_RE.test(book.title) || /^[아유초J]/i.test(book.callNo || '');
      const elemBoost = isElementaryFriendly ? 2 : 0;

      const reasonParts = [];
      if (matchedTerms.length) {
        reasonParts.push(`주제어 '${matchedTerms.slice(0, 2).join('·')}' 서명 일치`);
      } else if (titleScore > 0) {
        reasonParts.push('수업 주제 서명 일치');
      }
      if (kdcMatchedCode) {
        const kInfo = kdcList.find(k => k.code === kdcMatchedCode);
        reasonParts.push(`추천 서가 KDC ${kdcMatchedCode}${kInfo ? `(${kInfo.name})` : ''} 일치`);
      }
      if (!isAvailable) {
        reasonParts.push(`현재 ${book.available || '대출 불가'}`);
      }

      scored.push({
        ...book,
        score: totalScore + availBoost + elemBoost,
        titleScore,
        kdcScore,
        matchedTerms,
        isAvailable,
        isElementaryFriendly,
        matchReason: reasonParts.join(' · ') || '교과 영역 연계 도서',
      });
    }

    scored.sort((a, b) => b.score - a.score || b.titleScore - a.titleScore || a.title.localeCompare(b.title, 'ko'));

    return {
      loaded: true,
      totalBooks: state.books.length,
      matches: scored.slice(0, maxCount),
      kdcRecommendations: kdcList,
    };
  }

  /**
   * 최종 지도안·활동지용 학교도서관 수업 교재 평가 및 자동 선정
   * - 교사가 직접 체크한 도서가 있으면 그 목록을 우선 사용 (mode: 'selected')
   * - 장서가 연결되어 있고 직접 체크하지 않았다면 주제 적합 소장 도서 상위 최대 3권 자동 제시 (mode: 'auto')
   * - 장서가 연결되어 있으나 적합한 소장 도서가 없으면 빈 배열과 안내 상태 반환 (mode: 'none' · 절대 지어내지 않음)
   */
  function getBooksForLessonPlan(options) {
    const opts = options || {};
    const selectedBooks = Array.isArray(opts.selectedBooks) ? opts.selectedBooks : [];
    const maxAuto = opts.maxAuto || 3;
    const summary = getSummary();
    const kdcList = global.Recommender
      ? global.Recommender.recommendKDC(opts.subjectKey || 'korean', opts.areaName || '', opts.topic || '')
      : [];

    if (!summary.loaded) {
      if (selectedBooks.length) {
        return {
          catalogLoaded: false,
          fileName: '',
          totalBooks: 0,
          mode: 'selected',
          books: selectedBooks,
          candidateCount: selectedBooks.length,
          kdcRecommendations: kdcList,
        };
      }
      return {
        catalogLoaded: false,
        fileName: '',
        totalBooks: 0,
        mode: 'unloaded',
        books: [],
        candidateCount: 0,
        kdcRecommendations: kdcList,
      };
    }

    const searchRes = searchMatchingBooks(
      opts.topic || '',
      opts.subjectKey || 'korean',
      opts.areaName || '',
      opts.knowledge || [],
      10
    );

    if (selectedBooks.length) {
      const byId = new Map(searchRes.matches.map(m => [m.id, m]));
      const enriched = selectedBooks.map(b => {
        const hit = byId.get(b.id);
        return hit ? { ...b, matchReason: b.matchReason || hit.matchReason, isAvailable: hit.isAvailable } : b;
      });
      return {
        catalogLoaded: true,
        fileName: summary.fileName,
        totalBooks: summary.totalBooks,
        mode: 'selected',
        books: enriched,
        candidateCount: searchRes.matches.length,
        kdcRecommendations: searchRes.kdcRecommendations,
      };
    }

    if (searchRes.matches.length) {
      // 대출 가능한 도서를 우선 추천하되, 모두 대출중이면 상위 적합 도서 제시
      const availMatches = searchRes.matches.filter(b => b.isAvailable !== false);
      const picked = (availMatches.length ? availMatches : searchRes.matches).slice(0, maxAuto);
      return {
        catalogLoaded: true,
        fileName: summary.fileName,
        totalBooks: summary.totalBooks,
        mode: 'auto',
        books: picked,
        candidateCount: searchRes.matches.length,
        kdcRecommendations: searchRes.kdcRecommendations,
      };
    }

    return {
      catalogLoaded: true,
      fileName: summary.fileName,
      totalBooks: summary.totalBooks,
      mode: 'none',
      books: [],
      candidateCount: 0,
      kdcRecommendations: searchRes.kdcRecommendations,
    };
  }

  function getSummary() {
    return {
      loaded: state.books.length > 0 || state.rawRows.length > 0,
      fileName: state.fileName,
      encoding: state.encoding,
      headers: state.headers,
      ignoredPiiCols: state.ignoredPiiCols,
      totalRows: state.rawRows.length || state.books.length,
      totalBooks: state.books.length,
      mapping: { ...state.mapping },
      fieldSpecs: FIELD_SPECS,
      uploadedAt: state.uploadedAt,
      uploadedAtMs: state.uploadedAtMs,
      fingerprint: state.fingerprint,
      syncStatus: state.syncStatus,
      syncError: state.syncError,
      remoteMeta: state.remoteMeta,
    };
  }

  /** 열 연결 UI HTML 생성 */
  function renderMappingControlsHtml() {
    if (!state.headers.length) return '';
    return `
      <div class="lib-mapping-grid">
        ${FIELD_SPECS.map(spec => `
          <label class="lib-map-item">
            <span>${esc(spec.label)}</span>
            <select class="form-select lib-map-select" data-map-key="${esc(spec.key)}">
              <option value="-1">(연결 안 함)</option>
              ${state.headers.map(h => `<option value="${h.index}" ${state.mapping[spec.key] === h.index ? 'selected' : ''}>${esc(h.name)}</option>`).join('')}
            </select>
          </label>
        `).join('')}
      </div>`;
  }

  global.LibraryCatalog = {
    FIELD_SPECS,
    loadFromFile,
    loadFromArrayBuffer,
    updateMapping,
    exportCompactRecord,
    loadFromCompactRecord,
    setSyncMeta,
    clearCatalog,
    searchMatchingBooks,
    getBooksForLessonPlan,
    getSummary,
    renderMappingControlsHtml,
    extractKdcMajor,
  };
})(window);
