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
    books: [],         // 정규화된 도서 배열
  };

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

    state.fileName = fileName || '장서목록.csv';
    state.encoding = encoding;
    state.headers = safeHeaders;
    state.ignoredPiiCols = ignoredPiiCols;
    state.rawRows = dataRows;
    state.mapping = autoDetectMapping(safeHeaders);
    rebuildBooks();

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
    return getSummary();
  }

  /** 장서 목록 완전 삭제 */
  function clearCatalog() {
    state.fileName = '';
    state.encoding = '';
    state.headers = [];
    state.ignoredPiiCols = [];
    state.rawRows = [];
    state.mapping = { title: -1, author: -1, publisher: -1, year: -1, callNo: -1, available: -1 };
    state.books = [];
  }

  /** 주제어 추출 */
  function extractQueryTerms(topic, areaName, extraKeywords) {
    const raw = [topic || '', ...(extraKeywords || [])].join(' ');
    const terms = raw
      .split(/[\s,·⋅.()/'"?!:~\-]+/)
      .map(w => w.replace(/(에서|으로|하기|하는|한|의|을|를|은|는|이|가|와|과|에|로|도)$/, '').trim())
      .filter(w => w.length >= 2 && !/^(우리|방법|이해|탐구|활동|알기|여러|가지|다양|수업)$/.test(w));
    return [...new Set(terms)];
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
    const terms = extractQueryTerms(topic, areaName, extraKeywords);
    const termsLower = terms.map(t => t.toLowerCase());

    const scored = [];
    for (let i = 0; i < state.books.length; i++) {
      const book = state.books[i];
      let titleScore = 0;
      const matchedTerms = [];

      if (rawTopic.length >= 2 && book.titleLower.includes(rawTopic)) {
        titleScore += 30;
      }
      for (let j = 0; j < termsLower.length; j++) {
        const t = termsLower[j];
        if (book.titleLower.includes(t)) {
          titleScore += 16;
          matchedTerms.push(terms[j]);
        }
      }

      let kdcScore = 0;
      if (book.kdcMajor && primaryKdc && book.kdcMajor === primaryKdc) {
        kdcScore = 8;
      } else if (book.kdcMajor && secondaryKdcs.includes(book.kdcMajor)) {
        kdcScore = 4;
      }

      // 주제가 입력된 경우에는 서명 매칭이 있거나, 주제가 아주 짧을 때만 KDC 일치 포함
      const totalScore = titleScore > 0 ? (titleScore + kdcScore) : (termsLower.length === 0 ? kdcScore : 0);
      if (totalScore <= 0) continue;

      const availBoost = /(가능|비치|^Y$|^O$)/i.test(book.available) && !/(불가|대출중|분실|파손)/i.test(book.available) ? 2 : 0;
      scored.push({
        ...book,
        score: totalScore + availBoost,
        titleScore,
        kdcScore,
        matchedTerms,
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

  function getSummary() {
    return {
      loaded: state.rawRows.length > 0,
      fileName: state.fileName,
      encoding: state.encoding,
      headers: state.headers,
      ignoredPiiCols: state.ignoredPiiCols,
      totalRows: state.rawRows.length,
      totalBooks: state.books.length,
      mapping: { ...state.mapping },
      fieldSpecs: FIELD_SPECS,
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
    clearCatalog,
    searchMatchingBooks,
    getSummary,
    renderMappingControlsHtml,
    extractKdcMajor,
  };
})(window);
