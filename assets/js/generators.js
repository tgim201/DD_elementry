/* =====================================================================
 *  3트랙 지도안 & 수업용 읽기 텍스트 생성 엔진 (generators.js)
 *  1) generateReadingText(kb, state)
 *     - 11개 교과 × 3개 학년군 × 6개 텍스트 장르 맞춤형 읽기 자료 생성
 *     - 핵심 어휘, 사실/의견 문장, 출처(KDC 청구기호), 읽기 질문 자동 포함
 *     - 교사가 직접 입력/수정한 텍스트도 분석하여 동일 구조로 변환
 *  2) generateLessonPlan(kb, state, readingText)
 *     - Track A: 교과교사 × 사서교사 2열(Two-column) 코티칭 40분 지도안
 *     - Track B: 에릭슨 개념기반 탐구 7단계 1열 지도안 (압축형/전체형 지원)
 *     - Track C: 사서교사 Big6 6단계 정보활용 1열 지도안
 * ===================================================================== */
(function (global) {
  'use strict';
  const { josa, fill, canDo, sentences, keywords, uniq, today } = global.Util;
  const { gradeBandOf } = global.Ontology;
  const { recommendKDC, suggestConceptualFrame } = global.Recommender;

  /* ---------------- 텍스트 장르 목록 (현장 친화적 문학·비문학·뉴스기사 용어 + 복수 선택 지원) ---------------- */
  const TEXT_GENRES = [
    { id: 'expository', name: '비문학 · 설명문', shortName: '비문학(설명문)', desc: '개념의 뜻과 특징, 구체적인 사례를 알기 쉽게 설명하는 글' },
    { id: 'cause', name: '비문학 · 원인과 결과', shortName: '비문학(원인·결과)', desc: '현상이 일어난 까닭과 그로 인해 나타나는 결과를 분석하는 글' },
    { id: 'compare', name: '비문학 · 비교와 대조', shortName: '비문학(비교·대조)', desc: '두 가지 대상이나 사례의 공통점과 차이점을 견주어 보는 글' },
    { id: 'argument', name: '비문학 · 주장과 근거', shortName: '비문학(주장·근거)', desc: '주제에 대한 글쓴이의 주장과 뒷받침 근거를 담은 설득하는 글' },
    { id: 'fiction', name: '문학 · 생활 동화/이야기', shortName: '문학(이야기)', desc: '교실이나 일상 속 인물이 겪는 사건을 통해 핵심 개념을 깨닫는 이야기' },
    { id: 'news', name: '뉴스기사', shortName: '뉴스기사', desc: '생생한 현장 소식을 전하는 기사문' },
  ];

  /** 주제가 공백일 때 현재 선택한 성취기준·단원으로부터 정확한 기본 주제를 계산 */
  function resolveEffectiveTopic(kb, state, frame) {
    const typed = String(state.topic || '').trim();
    if (typed) return typed;
    if (state.track === 'C') {
      const libStd = (kb.library.standards || []).find(s => s.code === state.libStdCode) || (kb.library.standards || [])[0];
      return libStd ? libStd.text.replace(/\.$/, '') : (frame && frame.topic ? frame.topic : '도서관 정보 탐색');
    }
    const subj = state.subjectKey ? kb.subjectByKey[state.subjectKey] : null;
    const area = subj && state.areaId ? (subj.areas.find(a => a.id === state.areaId) || subj.areas[0]) : (subj ? subj.areas[0] : null);
    if (state.knowledge && state.knowledge.length) {
      return `${state.knowledge.slice(0, 2).join('·')} 탐구`;
    }
    if (area) return `${area.name} 탐구`;
    return (frame && frame.topic) || '핵심 개념 탐구';
  }

  /* ---------------- 핵심 어휘 뜻풀이 자동 사전 + 생성 (초등 눈높이) ---------------- */
  const VOCAB_DICT = {
    '상호작용': '서로 영향을 주고받으며 관계를 맺는 것',
    '시스템': '여러 요소가 서로 연결되어 함께 움직이는 체계',
    '균형': '어느 한쪽으로 기울지 않고 고르게 유지되는 상태',
    '다양성': '모양이나 생각, 문화가 여러 가지로 다른 특징',
    '지속가능성': '미래 세대도 함께 누릴 수 있도록 환경과 자원을 아끼고 지키는 것',
    '신뢰성': '정보나 자료가 믿을 만하고 정확한 정도',
    '정보 신뢰성': '글이나 뉴스, 자료의 내용이 믿을 만하고 정확한 정도',
    '저작권': '글, 그림, 음악 등을 만든 사람이 자기 작품에 대해 가지는 권리',
    '저작권 존중': '다른 사람이 만든 글이나 그림을 허락 없이 베끼지 않고 소중히 여기는 태도',
    '청구기호': '도서관에서 책이 꽂힌 자리를 알려 주는 숫자·글자 기호',
    '분류 체계': '비슷한 주제끼리 기준을 정해 차례대로 나누어 정리하는 방법',
    '출처': '자료나 정보가 처음 나온 곳(지은이, 책 이름, 출판사 등)',
    '바른 출처 표기': '참고한 책이나 누리집의 이름과 지은이를 정확하게 밝혀 적는 것',
    '사실': '실제로 있었던 일이나 진짜인지 확인할 수 있는 내용',
    '의견': '어떤 일에 대한 개인의 생각, 느낌, 주장',
    '사실과 의견': '확인할 수 있는 사실과 글쓴이의 생각인 의견을 나누어 보는 것',
    '타당한 근거': '주장이 옳다는 것을 뒷받침해 주는 알맞고 정확한 까닭이나 자료',
    '일반화': '여러 사례에서 공통으로 찾아낸 언제나 통하는 원리 문장',
    '규칙': '일정한 기준에 따라 되풀이되거나 지켜야 하는 약속과 질서',
    '규칙성': '일정한 기준에 따라 되풀이되거나 질서 있게 나타나는 성질',
    '맥락': '어떤 말이나 글이 쓰인 상황, 배경, 앞뒤 관계',
    '공동체': '같은 생활 터전이나 목적을 나누며 함께 살아가는 모임',
    '공감': '다른 사람의 마음이나 처지를 헤아리며 함께 느끼는 것',
    '변화': '시간이 흐르면서 모습이나 상태, 성질이 달라지는 것',
    '책임': '자기가 맡은 일이나 선택의 결과를 끝까지 감당하는 태도',
    '존중': '다른 사람의 생각과 권리를 소중하게 여기는 태도',
    '우리 고장': '내가 살고 있는 동네와 지역사회',
    '문화유산': '옛사람들이 남긴 건물, 물건, 이야기 등 소중히 지켜야 할 문화재',
    '문화유산 보존': '조상들이 남긴 문화유산을 아끼고 다음 세대에 잘 물려주는 일',
    '민주주의': '모든 사람이 동등한 권리를 가지고 대화와 투표로 함께 결정하는 원리',
    '합리적 선택': '필요한 것과 비용을 꼼꼼히 따져 가장 알맞은 방법을 고르는 것',
    '생태계': '생물과 햇빛·물·흙 같은 주변 환경이 서로 영향을 주고받으며 사는 공간',
    '중심 생각': '글이나 문단에서 글쓴이가 가장 전하고 싶은 핵심 내용',
    '근거': '어떤 생각이나 주장이 맞다는 것을 보여 주는 사실이나 이유',
    '인물의 마음': '이야기 속 인물이 겪는 상황에서 느끼는 감정과 생각',
    '계절 변화': '봄·여름·가을·겨울이 바뀌며 날씨와 자연 모습이 달라지는 현상',
    '자료 찾기': '궁금한 내용을 해결하기 위해 도서관이나 책에서 알맞은 정보를 찾는 활동',
    '책과 도서관': '여러 분야의 책이 모여 있고 함께 이용하는 우리 학교의 배움 공간',
    '비판적 읽기': '글의 내용을 무조건 믿지 않고 사실과 근거가 맞는지 따져 보며 읽는 것',
    '효율성': '들인 시간과 노력에 비해 알맞고 좋은 결과를 얻는 정도',
  };

  function buildVocabList(words, topic, concept1, concept2, grade) {
    const cands = uniq([concept1, concept2, ...words]).filter(Boolean).slice(0, 6);
    const out = [];
    const maxVocab = grade <= 2 ? 3 : 4;
    cands.forEach(w => {
      if (out.length >= maxVocab) return;
      const clean = String(w).trim();
      if (!clean) return;
      const def = VOCAB_DICT[clean]
        || (clean === topic ? `오늘 수업에서 중점적으로 탐구하는 중심 주제(${clean})`
          : `'${topic}'을(를) 깊이 이해할 때 꼭 알아야 하는 핵심 개념어`);
      out.push({ word: clean, meaning: def, example: `우리는 오늘 수업에서 ${josa(clean, '을')} 중심으로 새로운 사실을 알아보았다.` });
    });
    return out;
  }

  /* ---------------- 학년별(1~6학년) 적정 읽기 텍스트 분량 및 문장 수준 기준표 ---------------- */
  const GRADE_TEXT_SPECS = {
    1: {
      grade: 1,
      band: '1-2',
      levelTitle: '초등 1학년 (입문기 짧은 단문 중심)',
      targetCharsMin: 180,
      targetCharsMax: 250,
      targetRangeLabel: '공백 포함 약 180~250자 (짧은 2~3단락 · 5~6문장)',
      paragraphCountLabel: '짧은 3단락',
      sentenceStyle: '문장당 20~30자 내외의 짧은 단문과 친숙한 기초 어휘',
      estimatedReadTime: '약 2분 (소리 내어 읽기 적합)',
      aiPromptGuide: '초등 1학년 아이들이 부담 없이 소리 내어 읽을 수 있도록 아주 짧은 3개의 단락(전체 글자 수 공백 포함 180~240자 이내, 각 단락은 2문장씩 짧은 단문)으로 작성하세요.',
    },
    2: {
      grade: 2,
      band: '1-2',
      levelTitle: '초등 2학년 (기초 읽기 짧은 단락)',
      targetCharsMin: 270,
      targetCharsMax: 360,
      targetRangeLabel: '공백 포함 약 270~360자 (짧은 3단락 · 7~8문장)',
      paragraphCountLabel: '짧은 3단락',
      sentenceStyle: '일상 경험과 연결된 친근한 문장 (단락당 2~3문장)',
      estimatedReadTime: '약 2~3분',
      aiPromptGuide: '초등 2학년 눈높이에 맞춰 짧은 3개의 단락(전체 글자 수 공백 포함 270~350자 내외, 각 단락은 2~3문장)으로 쉽고 친근하게 작성하세요.',
    },
    3: {
      grade: 3,
      band: '3-4',
      levelTitle: '초등 3학년 (문단 중심 생각 파악기)',
      targetCharsMin: 460,
      targetCharsMax: 580,
      targetRangeLabel: '공백 포함 약 460~580자 (4단락 · 9~11문장)',
      paragraphCountLabel: '4단락',
      sentenceStyle: '중심 문장과 뒷받침 문장이 뚜렷한 기본 문단 구조',
      estimatedReadTime: '약 3~4분',
      aiPromptGuide: '초등 3학년 수준에 맞춰 중심 문장과 뒷받침 문장이 분명한 4개의 단락(전체 글자 수 공백 포함 460~560자 내외, 단락당 2~3문장)으로 작성하세요.',
    },
    4: {
      grade: 4,
      band: '3-4',
      levelTitle: '초등 4학년 (사실·의견 및 사례 탐구기)',
      targetCharsMin: 620,
      targetCharsMax: 760,
      targetRangeLabel: '공백 포함 약 620~760자 (4단락 · 12~14문장)',
      paragraphCountLabel: '4단락',
      sentenceStyle: '구체적 사례와 사실·의견이 조화된 중학년 표준 설명·논설 구조',
      estimatedReadTime: '약 4~5분',
      aiPromptGuide: '초등 4학년 수준에 맞춰 구체적 사례와 사실·의견이 잘 드러나는 4개의 단락(전체 글자 수 공백 포함 620~750자 내외, 단락당 3~4문장)으로 작성하세요.',
    },
    5: {
      grade: 5,
      band: '5-6',
      levelTitle: '초등 5학년 (개념 분석 및 다각적 읽기)',
      targetCharsMin: 880,
      targetCharsMax: 1050,
      targetRangeLabel: '공백 포함 약 880~1,050자 (5단락 · 15~18문장)',
      paragraphCountLabel: '5단락',
      sentenceStyle: '인과·비교 분석, 객관적 근거 제시, 비판적 질문이 포함된 고학년 심화 글',
      estimatedReadTime: '약 5~6분',
      aiPromptGuide: '초등 5학년 고학년 수준에 맞춰 깊이 있는 탐구가 가능하도록 5개의 단락(전체 글자 수 공백 포함 880~1,020자 내외, 단락당 3~4문장)으로 풍부한 사례와 근거를 담아 작성하세요.',
    },
    6: {
      grade: 6,
      band: '5-6',
      levelTitle: '초등 6학년 (심층 개념·비판적 종합 장문)',
      targetCharsMin: 1080,
      targetCharsMax: 1320,
      targetRangeLabel: '공백 포함 약 1,080~1,320자 (5~6단락 · 18~22문장)',
      paragraphCountLabel: '5~6단락 (장문)',
      sentenceStyle: '복합 개념 연결, 다원적 관점 비교, 정보 신뢰성 검증 및 일반화 원리를 담은 장문 텍스트',
      estimatedReadTime: '약 6~7분',
      aiPromptGuide: '초등 6학년 최고학년 수준에 맞춰 심층적인 독해와 토론이 가능하도록 5~6개의 충실한 단락(전체 글자 수 공백 포함 1,100~1,280자 내외, 단락당 3~4문장)으로 깊이 있는 장문 텍스트를 작성하세요.',
    },
  };

  function computeReadingTextStats(paragraphs, grade) {
    const g = +grade || 4;
    const spec = GRADE_TEXT_SPECS[g] || GRADE_TEXT_SPECS[4];
    const cleanParas = (paragraphs || []).map(p => String(p || '').replace(/^[❶❷❸❹❺❻❼❽❾❿]\s*/, '').trim());
    const joinedWithSpaces = cleanParas.join(' ');
    const joinedNoSpaces = joinedWithSpaces.replace(/\s+/g, '');
    const sentCount = sentences(joinedWithSpaces).length;
    return {
      grade: g,
      charCountWithSpaces: joinedWithSpaces.length,
      charCountNoSpaces: joinedNoSpaces.length,
      paragraphCount: cleanParas.length,
      sentenceCount: sentCount,
      levelTitle: spec.levelTitle,
      targetRangeLabel: spec.targetRangeLabel,
      sentenceStyle: spec.sentenceStyle,
      estimatedReadTime: spec.estimatedReadTime,
      targetCharsMin: spec.targetCharsMin,
      targetCharsMax: spec.targetCharsMax,
    };
  }

  /* ---------------- 단일 장르 읽기 텍스트 생성 헬퍼 ---------------- */
  function buildSingleGenreReading(kb, state, genre, ctx) {
    const { grade, subjName, areaName, topic, concept1, concept2, k1, k2, k3, mainKdc, frame, kw } = ctx;
    // 이 주제의 내장 지문이 없을 때는 내용을 지어내지 않고, 교사가 채우는 틀을 제시한다.
    const low = grade <= 2;
    const title = `[교사 작성 필요] '${topic}' 읽기 자료 틀`;
    const paragraphs = low ? [
      `❶ (이 주제의 내장 지문이 없습니다. 교과서나 그림책을 보고 '${topic}'에서 볼 수 있는 모습을 2문장으로 써 넣어 주세요.)`,
      `❷ ('${k1}'의 예를 아이들 눈높이의 2문장으로 써 넣어 주세요.)`,
      `❸ (생활에서 실천할 수 있는 일을 1~2문장으로 써 넣어 주세요.)`,
    ] : [
      `❶ (이 주제의 내장 지문이 없습니다. 교과서·도서관 자료를 확인해 '${topic}'의 뜻과 배경을 써 넣어 주세요.)`,
      `❷ ('${k1}'의 구체적인 사례와 확인할 수 있는 사실을 써 넣어 주세요.)`,
      `❸ ('${k2}'${k2 === concept1 ? '' : `, '${concept1}'`}과 관련지어 설명할 내용을 써 넣어 주세요.)`,
      `❹ (글쓴이의 생각이나 학생에게 던질 문제 상황을 써 넣고, 참고한 자료의 출처를 적어 주세요.)`,
    ];
    const factSentences = [];
    const opinionSentences = [];

    let finalTitle = title;
    let finalParagraphs = paragraphs;
    let finalVocab = buildVocabList(kw, topic, concept1, concept2, grade);
    let finalFacts = factSentences;
    let finalOpinions = opinionSentences;
    let finalQuestions = {
      factual: `[사실 확인] 글에서 설명하는 '${topic}'의 핵심 특징과 '${k1}'·'${k2}'의 사례는 무엇인가요?`,
      inferential: `[개념 추론] 글의 내용을 바탕으로 볼 때, '${concept1}'과(와) '${concept2}'은(는) 서로 어떤 관계를 맺고 있나요?`,
      critical: `[비판·전이] 글쓴이의 생각에 동의하나요? 오늘 읽은 원리를 우리 학교나 마을의 실제 상황에 어떻게 적용할 수 있을지 제안해 보세요.`,
    };

    let finalReviewed = false;
    let finalReviewStatus = '교사 작성 필요';
    let finalReviewedAt = null;
    let finalSources = [];

    if (global.ReadingCorpus && typeof global.ReadingCorpus.buildDomainReadingPassage === 'function') {
      const domainPassage = global.ReadingCorpus.buildDomainReadingPassage(kb, state, genre);
      if (domainPassage && Array.isArray(domainPassage.paragraphs) && domainPassage.paragraphs.length) {
        finalTitle = domainPassage.title || finalTitle;
        finalParagraphs = domainPassage.paragraphs;
        if (Array.isArray(domainPassage.vocab) && domainPassage.vocab.length) finalVocab = domainPassage.vocab;
        if (Array.isArray(domainPassage.factSentences) && domainPassage.factSentences.length) finalFacts = domainPassage.factSentences;
        if (Array.isArray(domainPassage.opinionSentences) && domainPassage.opinionSentences.length) finalOpinions = domainPassage.opinionSentences;
        if (domainPassage.questions && domainPassage.questions.factual) finalQuestions = domainPassage.questions;
        finalReviewed = domainPassage.reviewed === true;
        finalReviewStatus = finalReviewed ? '원문 확인' : (domainPassage.reviewStatus || '검토 전 초안');
        finalReviewedAt = domainPassage.reviewedAt || null;
        finalSources = Array.isArray(domainPassage.sources) ? domainPassage.sources : (domainPassage.source ? [domainPassage.source] : []);
      }
    }

    const genreObj = TEXT_GENRES.find(g => g.id === genre) || TEXT_GENRES[0];
    const needsTeacherText = finalTitle.startsWith('[교사 작성 필요]');
    return {
      needsTeacherText,
      reviewed: needsTeacherText ? false : finalReviewed,
      reviewStatus: needsTeacherText ? '교사 작성 필요' : finalReviewStatus,
      reviewedAt: needsTeacherText ? null : finalReviewedAt,
      sources: needsTeacherText ? ['교사 작성 필요 (교과서·도서관 자료 참고)'] : (finalSources.length ? finalSources : ['내장 초안 지문 (제출 전 원문 확인 필요)']),
      genre,
      genreName: genreObj.name,
      title: finalTitle,
      paragraphs: finalParagraphs,
      vocab: finalVocab,
      factSentences: finalFacts,
      opinionSentences: finalOpinions,
      questions: finalQuestions,
    };
  }

  /* ---------------- 학년별(1~6학년)·다중 장르 맞춤형 수업용 텍스트 생성 ---------------- */
  function generateReadingText(kb, state) {
    const grade = +state.grade || 4;
    const band = gradeBandOf(grade);
    const subj = state.subjectKey ? kb.subjectByKey[state.subjectKey] : null;
    const area = subj ? (subj.areas.find(a => a.id === state.areaId) || subj.areas[0]) : null;
    const libStd = (kb.library.standards || []).find(s => s.code === state.libStdCode) || (kb.library.standards || [])[0];
    const frame = suggestConceptualFrame(kb, state);

    const topic = resolveEffectiveTopic(kb, state, frame);
    const concept1 = state.concept1 || frame.concept1;
    const concept2 = state.concept2 || frame.concept2;
    const activeGenres = (Array.isArray(state.genres) && state.genres.length)
      ? uniq(state.genres).filter(id => TEXT_GENRES.some(g => g.id === id))
      : [state.genre || 'expository'];
    const genreList = activeGenres.length ? activeGenres : ['expository'];
    const primaryGenre = genreList[0];

    const subjName = state.track === 'C' ? '도서관과 정보생활' : (subj ? subj.short : '초등 탐구');
    const areaName = state.track === 'C' ? (libStd ? libStd.areaName : '정보탐색과 도서관') : (area ? area.name : '핵심 탐구');
    const kList = (state.knowledge && state.knowledge.length ? state.knowledge : (area ? area.knowledge : [])).slice(0, 3);
    const k1 = kList[0] || topic;
    const k2 = kList[1] || concept1;
    const k3 = kList[2] || concept2;
    const kdcList = recommendKDC(state.subjectKey || 'korean', areaName, `${topic} ${k1} ${k2}`);
    const mainKdc = kdcList[0] || { code: '000', name: '총류', sub: '' };
    const kw = uniq([topic, concept1, concept2, k1, k2, k3]).filter(Boolean);

    if (state.customText && state.customText.trim().length > 10) {
      const rawParas = state.customText.trim().split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
      const sents = sentences(state.customText);
      const customKw = keywords(state.customText, 6, [topic, concept1, concept2, k1, k2]);
      const customVocabList = Array.isArray(state.customVocab) && state.customVocab.length
        ? state.customVocab.filter(v => v && v.word && v.word.trim()).map(v => ({ word: v.word.trim(), meaning: (v.meaning || '').trim() || '교사 정리 어휘' }))
        : buildVocabList(customKw, topic, concept1, concept2, grade);
      const customFactList = Array.isArray(state.customFacts) && state.customFacts.filter(Boolean).length
        ? state.customFacts.map(x => String(x).trim()).filter(Boolean)
        : sents.filter(s => /(이다|있다|된다|나타난다|이루어진다|포함한다|사용한다|나뉜다|밝혀졌다)/.test(s)).slice(0, 2);
      const customOpinionList = Array.isArray(state.customOpinions) && state.customOpinions.filter(Boolean).length
        ? state.customOpinions.map(x => String(x).trim()).filter(Boolean)
        : sents.filter(s => /(해야 한다|중요하다|생각한다|바람직하다|필요하다|좋다|아름답다|소중하다)/.test(s)).slice(0, 2);
      const finalParas = rawParas.length ? rawParas : [state.customText.trim()];
      const genreLabel = genreList.map(id => (TEXT_GENRES.find(g => g.id === id) || TEXT_GENRES[0]).name).join(' + ');
      const customSourceText = (state.customSource || '').trim();
      return {
        isCustom: true,
        needsTeacherText: false,
        reviewed: false,
        reviewStatus: '교사 수정',
        reviewedAt: today(),
        sources: customSourceText ? [customSourceText] : ['교사 직접 작성·수정 자료'],
        customSource: customSourceText,
        grade,
        title: (state.customTextTitle || '').trim() || `[탐구 읽기 자료] ${topic}`,
        subtitle: `${grade}학년 · ${subjName} (${areaName}) 맞춤 읽기 자료`,
        genre: primaryGenre,
        genres: genreList,
        genreName: genreLabel,
        gradeBand: band,
        paragraphs: finalParas,
        passages: [{ label: '교사 작성·수정 자료', genre: primaryGenre, genreName: genreLabel, title: (state.customTextTitle || '').trim() || topic, paragraphs: finalParas }],
        stats: computeReadingTextStats(finalParas, grade),
        vocab: customVocabList,
        factSentences: customFactList.length ? customFactList : (sents.slice(0, 2)),
        opinionSentences: customOpinionList.length ? customOpinionList : [],
        source: {
          kdcCode: mainKdc.code,
          kdcName: mainKdc.name,
          kdcSub: mainKdc.sub || '',
          searchQuery: topic,
          citation: customSourceText,
        },
        questions: {
          factual: `글에서 설명하는 '${topic}'의 핵심 특징이나 주요 내용은 무엇인가요?`,
          inferential: `글의 내용을 바탕으로 볼 때, '${concept1}'과(와) '${concept2}'은(는) 어떤 관계가 있나요?`,
          critical: `글쓴이의 생각에 동의하나요? 오늘 읽은 내용을 우리 생활에 어떻게 적용할 수 있을지 써 보세요.`,
        },
        keywords: customVocabList.map(v => v.word).concat(customKw).filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 8),
      };
    }

    const ctx = { grade, subjName, areaName, topic, concept1, concept2, k1, k2, k3, mainKdc, frame, kw };
    const builtPassages = genreList.map((gId, idx) => {
      const built = buildSingleGenreReading(kb, state, gId, ctx);
      const trimmedParas = genreList.length >= 2 && built.paragraphs.length > 3
        ? built.paragraphs.slice(0, 3)
        : built.paragraphs;
      return {
        label: genreList.length >= 2 ? `자료 ${idx + 1}` : '읽기 자료',
        needsTeacherText: built.needsTeacherText,
        reviewed: built.reviewed,
        reviewStatus: built.reviewStatus,
        reviewedAt: built.reviewedAt,
        sources: built.sources,
        genre: gId,
        genreName: built.genreName,
        title: built.title,
        paragraphs: trimmedParas,
        vocab: built.vocab,
        factSentences: built.factSentences,
        opinionSentences: built.opinionSentences,
        questions: built.questions,
      };
    });

    const first = builtPassages[0];
    const allNeedsTeacher = builtPassages.every(p => p.needsTeacherText);
    const anyNeedsTeacher = builtPassages.some(p => p.needsTeacherText);
    const allReviewed = builtPassages.every(p => p.reviewed === true);
    const combinedReviewStatus = allNeedsTeacher ? '교사 작성 필요' : (allReviewed ? '원문 확인' : (anyNeedsTeacher ? '교사 작성 필요' : '검토 전 초안'));
    const combinedSources = uniq(builtPassages.flatMap(p => p.sources || []));
    const combinedGenreName = builtPassages.map(p => p.genreName).join(' + ');
    const finalTitle = builtPassages.length >= 2
      ? (allNeedsTeacher ? `[교사 작성 필요] '${topic}' 비교 읽기 자료 틀` : `[비교 읽기 자료 ${builtPassages.length}종] ${topic}`)
      : first.title;

    const finalParagraphs = builtPassages.length >= 2
      ? builtPassages.flatMap(p => [`【${p.label} · ${p.genreName}】 ${p.title}`, ...p.paragraphs])
      : first.paragraphs;

    const finalQuestions = builtPassages.length >= 2
      ? {
          factual: first.questions.factual,
          inferential: `[자료 비교] '${builtPassages[0].label}(${builtPassages[0].genreName})'과 '${builtPassages[1].label}(${builtPassages[1].genreName})'은 같은 주제 '${topic}'을(를) 어떤 형식과 관점으로 다르게 전달하고 있나요?`,
          critical: `[목적별 선택] 나의 탐구 목적에 더 알맞은 자료는 무엇이며, 그 까닭과 출처 확인 방법을 써 보세요.`,
        }
      : first.questions;

    const baseText = {
      isCustom: false,
      isAiGenerated: false,
      needsTeacherText: allNeedsTeacher,
      reviewed: allReviewed,
      reviewStatus: combinedReviewStatus,
      reviewedAt: first.reviewedAt || null,
      sources: combinedSources,
      customSource: (state.customSource || '').trim(),
      grade,
      title: finalTitle,
      subtitle: `${grade}학년(${band}학년군) · ${subjName} (${areaName}) · ${combinedGenreName}`,
      genre: primaryGenre,
      genres: genreList,
      genreName: combinedGenreName,
      gradeBand: band,
      paragraphs: finalParagraphs,
      passages: builtPassages,
      stats: computeReadingTextStats(finalParagraphs, grade),
      vocab: first.vocab,
      factSentences: first.factSentences,
      opinionSentences: first.opinionSentences,
      source: {
        kdcCode: mainKdc.code,
        kdcName: mainKdc.name,
        kdcSub: mainKdc.sub || '',
        searchQuery: topic,
        citation: (state.customSource || '').trim(),
      },
      questions: finalQuestions,
      keywords: kw,
    };

    if (state.aiReadingText && Array.isArray(state.aiReadingText.paragraphs) && state.aiReadingText.paragraphs.length) {
      const ai = state.aiReadingText;
      baseText.isAiGenerated = true;
      baseText.title = ai.title || baseText.title;
      baseText.paragraphs = ai.paragraphs;
      baseText.passages = [{ label: 'AI 맞춤 자료', genre: primaryGenre, genreName: combinedGenreName, title: baseText.title, paragraphs: ai.paragraphs }];
      baseText.stats = computeReadingTextStats(baseText.paragraphs, grade);
      if (Array.isArray(ai.vocab) && ai.vocab.length) baseText.vocab = ai.vocab;
      if (Array.isArray(ai.factSentences) && ai.factSentences.length) baseText.factSentences = ai.factSentences;
      if (Array.isArray(ai.opinionSentences) && ai.opinionSentences.length) baseText.opinionSentences = ai.opinionSentences;
      if (ai.questions) {
        baseText.questions = {
          factual: ai.questions.factual || baseText.questions.factual,
          inferential: ai.questions.inferential || baseText.questions.inferential,
          critical: ai.questions.critical || baseText.questions.critical,
        };
      }
    }

    return baseText;
  }

  /* ---------------- 전략 객체 조회 + Step 3(개념탐구) & Step 4(정보·독서) 통합 + 학년 적합성 검증 ---------------- */
  function resolveStrategies(state, kb) {
    const grade = +state.grade || 4;
    const isSuitable = s => !global.StrategyCatalog.isGradeSuitable || global.StrategyCatalog.isGradeSuitable(s, grade);
    const maxCount = (state.track === 'A' && state.scheduleModel === 'split_2session') ? 4 : 3;

    const inquiryIds = Array.isArray(state.selectedInquiryStrategies) ? state.selectedInquiryStrategies : [];
    const infoReadIds = Array.isArray(state.selectedStrategies) ? state.selectedStrategies : [];
    const combinedIds = uniq([...inquiryIds, ...infoReadIds]);

    const rawIds = combinedIds.length
      ? combinedIds
      : global.Recommender.recommendStrategySet(kb, state);
    const list = uniq(rawIds)
      .map(id => global.StrategyCatalog.byId[id])
      .filter(s => s && isSuitable(s))
      .slice(0, maxCount);
    // 선택 순서가 아니라 탐구 단계가 앞선 전략부터 배치 (관계 맺기 → 전이하기)
    const phaseRank = s => {
      const p = (s.phases && s.phases.length) ? s.phases : [3];
      return p.reduce((a, b) => a + b, 0) / p.length;
    };
    list.sort((a, b) => phaseRank(a) - phaseRank(b));
    if (!list.length) {
      const fallbackIds = global.Recommender.recommendStrategySet(kb, state);
      fallbackIds.forEach(id => {
        const s = global.StrategyCatalog.byId[id];
        if (s && isSuitable(s) && list.length < maxCount) list.push(s);
      });
    }
    if (!list.length) {
      const firstSafe = global.StrategyCatalog.list.find(isSuitable) || global.StrategyCatalog.list[0];
      if (firstSafe) list.push(firstSafe);
    }
    return list;
  }

  function applyVarsToStrategy(strat, vars) {
    if (!strat) return { name: '', desc: '', prompts: [], act: '', steps: [] };
    return {
      ...strat,
      prompts: (strat.prompts || []).map(p => fill(p, vars)),
      act: fill(strat.act || '', vars),
      steps: (strat.steps || []).map(s => fill(s, vars)),
    };
  }

  /* =====================================================================
   *  지도안 생성 메인 함수 (Track A / Track B / Track C)
   * ===================================================================== */
  function generateLessonPlan(kb, state, readingText) {
    const grade = +state.grade || 4;
    const band = gradeBandOf(grade);
    const track = state.track || 'A';
    const subj = state.subjectKey ? kb.subjectByKey[state.subjectKey] : kb.subjects[0];
    const area = subj ? (subj.areas.find(a => a.id === state.areaId) || subj.areas[0]) : null;

    // 1) 교과 성취기준: 협력수업(A) 및 교과교사 단독수업(B)에서만 제시 (사서교사 단독수업 C는 제외)
    const subjStds = (track === 'A' || track === 'B')
      ? global.Recommender.recommendSubjectStandards(kb, grade, subj, area, state.topic, state.knowledge, state.skills)
      : [];
    const subjStd = (track === 'A' || track === 'B')
      ? (subjStds.find(s => s.code === state.subjStdCode) || subjStds[0] || null)
      : null;

    // 2) 2022 도서관과 정보생활 성취기준: 협력수업(A) 및 사서교사 단독수업(C)에서만 제시 (교과교사 단독수업 B는 제외)
    const libStds = (track === 'A' || track === 'C')
      ? global.Recommender.recommendLibraryStandards(kb, grade, subj, area, state.topic, state.skills)
      : [];
    const libStd = (track === 'A' || track === 'C')
      ? ((kb.library.standards || []).find(s => s.code === state.libStdCode) || libStds[0] || (kb.library.standards || [])[0] || null)
      : null;
    const libArea = libStd
      ? (kb.library.areas.find(a => a.id === libStd.areaId) || kb.library.areas[0])
      : null;

    const frame = suggestConceptualFrame(kb, state);

    const topic = resolveEffectiveTopic(kb, state, frame);
    const concept1 = state.concept1 || frame.concept1;
    const concept2 = state.concept2 || frame.concept2;
    const question = state.conceptualQ || frame.conceptualQ;
    const generalization = state.generalization || frame.generalization;
    const vars = { topic, concept: concept1, concept2, question, general: generalization };

    const kList = track === 'C'
      ? (libArea ? libArea.knowledge.filter(k => k.band === band).map(k => k.text) : [])
      : ((state.knowledge && state.knowledge.length) ? state.knowledge : (area ? area.knowledge.slice(0, 3) : []));
    const sList = track === 'C'
      ? (libArea ? libArea.skills.slice(0, 3) : [])
      : ((state.skills && state.skills.length) ? state.skills : (area ? area.skills.slice(0, 3) : []));
    const aList = (state.attitudes && state.attitudes.length)
      ? state.attitudes
      : (track === 'C'
        ? (libArea ? libArea.attitudes.slice(0, 2) : ['정보를 비판적으로 수용하는 태도', '타인의 저작권을 존중하는 태도'])
        : (track === 'B'
          ? (area && area.attitudes && area.attitudes.length ? area.attitudes : ['호기심을 가지고 주도적으로 탐구하는 태도', '배운 원리를 일상생활에 실천하는 태도'])
          : uniq([...((area && area.attitudes) || []), ...(libArea ? libArea.attitudes.slice(0, 1) : []), '상호 존중하며 협력적으로 소통하는 태도']).slice(0, 2)));

    const kdcList = (track === 'A' || track === 'C')
      ? recommendKDC(state.subjectKey || 'korean', area ? area.name : '', `${topic} ${kList.join(' ')}`)
      : [];
    const strats = resolveStrategies(state, kb).map(s => applyVarsToStrategy(s, vars));
    const stratCount = strats.length; // 1 ~ 3종
    const four = stratCount >= 4;
    const sIntro = strats[0];
    const sDev1 = four ? strats[1] : strats[0];
    const sDev2 = four ? strats[2] : (stratCount >= 2 ? strats[1] : strats[0]);
    const sWrap = four ? strats[3] : (stratCount >= 3 ? strats[2] : (stratCount === 2 ? strats[1] : strats[0]));

    const wsLabel = strat => {
      const idx = Math.max(0, strats.findIndex(x => x && strat && x.id === strat.id));
      const numCircle = ['①', '②', '③', '④'][idx] || `${idx + 1}`;
      return `활동지 ${numCircle} (${strat.name})`;
    };
    const stratSummaryNames = uniq(strats.map(s => `【${s.name}】`)).join(' · ');
    const rubricStratNames = uniq(strats.map(s => s.name)).join(' · ');

    // 차시 학습목표 구성 (수업 형태별 성취기준 분리 및 학년군 눈높이 반영)
    const mainSkill = sList[0] || '탐구하기';
    const isLowGrade = grade <= 2;
    const objectives = [];
    if (track === 'A') {
      objectives.push(`[교과] ${subjStd ? subjStd.code + ' ' : ''}'${topic}'에 관한 사례를 살펴보며 ${josa(concept1, '와')} ${josa(concept2, '의')} 관계를 ${canDo(mainSkill)}.`);
      objectives.push(isLowGrade
        ? `[도서관] ${libStd ? libStd.code + ' ' : ''}${stratSummaryNames} 활동과 그림책·주제 책을 활용해 궁금한 내용을 찾아 친구와 나눌 수 있다.`
        : `[도서관] ${libStd ? libStd.code + ' ' : ''}${stratSummaryNames} 전략과 도서관 자료를 활용하여 핵심 정보를 찾고 출처를 바르게 적을 수 있다.`);
    } else if (track === 'B') {
      objectives.push(`[교과 성취기준] ${subjStd ? subjStd.code + ' ' + subjStd.text : `'${topic}'의 사례를 탐구하여 '${generalization}'라는 원리를 알 수 있다.`}`);
      objectives.push(`[탐구·기능] ${stratSummaryNames} 전략을 활용하여 '${topic}'에 담긴 '${concept1}'·'${concept2}'의 관계를 ${canDo(mainSkill)}.`);
    } else {
      objectives.push(`[2022 도서관과 정보생활] ${libStd ? libStd.code + ' ' + libStd.text : '궁금한 내용을 해결하기 위해 도서관에서 알맞은 책을 찾아 활용할 수 있다.'}`);
      objectives.push(isLowGrade
        ? `[과정·태도] ${stratSummaryNames} 활동으로 책에서 찾은 내용을 쉽게 정리하고 도서관 이용 약속을 지킬 수 있다.`
        : `[과정·태도] ${stratSummaryNames} 전략으로 자료를 비교·정리하고 저작권과 바른 출처 표기를 실천할 수 있다.`);
    }

    /* ---------------- 학교도서관 장서 목록 연계 교재 평가 (자동 추천 · 교사 선택 반영) ---------------- */
    const libCatalogResult = (global.LibraryCatalog && typeof global.LibraryCatalog.getBooksForLessonPlan === 'function')
      ? global.LibraryCatalog.getBooksForLessonPlan({
          topic,
          subjectKey: state.subjectKey,
          areaName: track === 'C' ? (libArea ? libArea.name : '') : (area ? area.name : ''),
          knowledge: kList,
          selectedBooks: state.selectedLibraryBooks,
          maxAuto: 3,
        })
      : {
          catalogLoaded: false,
          fileName: '',
          totalBooks: 0,
          mode: (Array.isArray(state.selectedLibraryBooks) && state.selectedLibraryBooks.length) ? 'selected' : 'unloaded',
          books: Array.isArray(state.selectedLibraryBooks) ? state.selectedLibraryBooks : [],
          candidateCount: Array.isArray(state.selectedLibraryBooks) ? state.selectedLibraryBooks.length : 0,
          kdcRecommendations: kdcList,
        };
    const lessonBooks = libCatalogResult.books || [];
    const bookMaterialTags = lessonBooks.slice(0, 2).map(b =>
      `우리 학교 소장 도서『${b.title}』${b.callNo ? `(${b.callNo})` : ''}`
    );
    const primaryBookRef = lessonBooks.length
      ? `『${lessonBooks[0].title}』${lessonBooks[0].callNo ? ` [청구기호 ${lessonBooks[0].callNo}]` : ''}${lessonBooks.length > 1 ? ` 외 ${lessonBooks.length - 1}권` : ''}`
      : '';

    /* ---------------- 트랙별 교수·학습 타임라인 구성 (학년군 눈높이 맞춤) ---------------- */
    let timeline = [];
    let trackTitle = '';
    let trackBadge = '';
    let modelName = '';

    if (track === 'A') {
      trackTitle = '함께하는 협력수업 — 교과×사서교사 협력수업 (2열 코티칭 지도안)';
      trackBadge = '함께하는 협력수업 · 교과×사서교사 협력수업';
      modelName = '개념기반 탐구 + 학교도서관 정보활용 통합 모형 (40분)';
      timeline = [
        {
          phase: '도입',
          subPhase: isLowGrade ? '관계 맺기 · 궁금한 점 떠올리기' : '관계 맺기 · 정보 요구 정하기',
          time: '8분',
          strategy: sIntro,
          subjectTeacher: [
            `• [동기유발] '${topic}' 관련 사진이나 생활 이야기를 보여 주며 학생들의 경험을 떠올리게 한다.`,
            `• 발문: "${sIntro.prompts[0] || `${josa(topic, '을')} 본 적이 있나요?`}"`,
            `• 오늘 함께 살펴볼 핵심 개념(${concept1}, ${concept2})과 탐구 질문("${question}")을 칠판에 안내한다.`,
          ],
          librarianTeacher: [
            `• [활동 안내] 오늘 활용할 ${stratSummaryNames} 활동 방법을 학생 눈높이에 맞춰 쉽게 안내한다.`,
            isLowGrade
              ? `• 발문: "우리 궁금증을 풀기 위해 도서관 그림책·이야기책 코너에서 어떤 책을 찾아보면 좋을까요?"`
              : `• 발문: "이 질문을 해결하려면 도서관(KDC ${kdcList[0].code} ${kdcList[0].name} 서가)과 읽기 자료에서 어떤 정보를 찾아야 할까요?"`,
            `• ${libStd ? libStd.code : ''} 성취기준과 연계하여 도서관 자료 이용 약속을 안내한다.`,
          ],
          studentActivity: [
            `• 생활 속 경험을 떠올리며 오늘 해결할 탐구 질문과 핵심 개념을 확인한다.`,
            `• 오늘 해 볼 활동 순서와 찾아볼 내용을 짝·모둠과 이야기한다.`,
          ],
          materials: [`도입 그림·사진 자료`, `탐구 질문 판`],
          assessment: `경험 연결 및 탐구 질문 이해 관찰`,
        },
        {
          phase: '전개 1',
          subPhase: isLowGrade ? '조사하기 · 그림책·읽기 자료 살펴보기' : '조사하기 · 도서관 자료 탐색 및 읽기',
          time: '12분',
          strategy: sDev1,
          subjectTeacher: [
            `• [교과 탐구] 수업용 읽기 자료(「${readingText.title}」)의 낱말(${readingText.vocab.map(v => v.word).join(', ')})과 단원 내용(${kList.slice(0, 2).join(', ')})을 쉽게 짚어 준다.`,
            `• 읽기에 어려움을 느끼는 학생 옆에서 쉬운 도움 질문으로 이해를 돕는다.`,
          ],
          librarianTeacher: [
            isLowGrade
              ? `• [도서관 탐색] 도서관 그림책·주제 책 코너에서 주제와 어울리는 책의 표지·제목·그림을 살피며 고르는 방법을 시범 보인다.`
              : `• [도서관 탐색] KDC ${kdcList[0].code}번대(${kdcList[0].name}) 서가 위치와 책등 분류번호, 책의 차례·찾아보기로 필요한 내용을 찾는 법을 시범 보인다.`,
            ...(primaryBookRef ? [`• [우리 학교 소장 교재 활용] 학교도서관 소장 도서 ${primaryBookRef}을(를) 함께 펼치며 본시 주제와 연결된 근거를 찾도록 안내한다.`] : []),
            `• 【${sDev1.name}】 활동으로 읽기 자료와 도서관 책에서 중요한 내용을 찾아 기록하도록 안내한다.`,
            `• 발문: "${sDev1.prompts[0] || '자료에서 가장 중요한 내용은 어디에 있나요?'}"`,
          ],
          studentActivity: [
            isLowGrade
              ? `• 읽기 자료(「${readingText.title}」)와 그림책을 함께 살펴보며 중요한 말이나 장면을 찾는다.`
              : `• 수업용 읽기 자료(「${readingText.title}」)와 도서관 주제 도서를 읽으며 핵심 사실에 표시한다.`,
            `• ${sDev1.act}`,
          ],
          materials: [
            `수업용 읽기 자료`,
            ...(bookMaterialTags.length ? bookMaterialTags : [isLowGrade ? `주제 그림책·어린이 책 꾸러미` : `KDC ${kdcList[0].code} 주제 도서 꾸러미`]),
            wsLabel(sDev1),
          ],
          assessment: isLowGrade ? `주제 책 찾기 및 핵심 내용 파악 관찰` : `핵심 정보 찾기 및 기록 확인`,
        },
        {
          phase: '전개 2',
          subPhase: isLowGrade ? '조직하기 · 찾은 내용 정리하고 나누기' : '조직하기 · 찾은 사실 묶고 관계 정리하기',
          time: '12분',
          strategy: sDev2,
          subjectTeacher: [
            `• [개념 정리] 【${sDev2.name}】 활동으로 찾은 내용들을 '${concept1}'과(와) '${concept2}'의 관계로 묶어 정리하도록 돕는다.`,
            `• 발문: "${sDev2.prompts[0] || `찾은 내용들에는 어떤 공통점이나 연결이 있나요?`}"`,
            `• 모둠을 돌아보며 단순 나열을 넘어 두 개념이 어떻게 이어지는지 말로 표현하도록 돕는다.`,
          ],
          librarianTeacher: [
            `• [정보 정리] 여러 책과 자료에서 찾은 내용을 알기 쉽게 한눈에 정리하는 요령을 안내한다.`,
            isLowGrade
              ? `• 참고한 책의 제목과 지은이를 활동지 아래에 간단히 적어 보도록 돕는다.`
              : `• 인용한 내용 옆에 참고한 책의 출처(${grade >= 5 ? '지은이, 책 제목, 출판사, 연도' : '책 제목, 지은이'})를 바르게 적었는지 확인한다.`,
          ],
          studentActivity: [
            `• ${sDev2.act}`,
            isLowGrade
              ? `• 짝·모둠과 이야기하며 '${concept1}'과(와) '${concept2}'의 관계를 정리하고 책 제목을 적는다.`
              : `• 모둠원과 토의하며 '${concept1}'과(와) '${concept2}'의 연결을 정리하고 출처를 적는다.`,
          ],
          materials: [wsLabel(sDev2), `색연필·붙임쪽지`, isLowGrade ? `책 제목 적기 안내판` : `출처 표기 안내판`],
          assessment: `내용 정리 완성도 및 모둠 참여 관찰`,
        },
        {
          phase: '정리',
          subPhase: isLowGrade ? '마무리 · 생각 나누기와 생활 실천 약속' : '일반화 · 생활 적용 및 배움 돌아보기',
          time: '8분',
          strategy: sWrap,
          subjectTeacher: [
            isLowGrade
              ? `• [핵심 정리] 오늘 알게 된 중요한 생각("${generalization}")을 학생들의 쉬운 말로 함께 소리 내어 정리한다.`
              : `• [핵심 원리 정리] 모둠별 발견을 모아 오늘의 핵심 이해 문장("${generalization}")을 학생들의 말로 완성한다.`,
            `• 발문: "오늘 배운 내용을 우리 교실이나 집에서 어떻게 실천해 볼 수 있을까요?"`,
          ],
          librarianTeacher: [
            `• [나눔·독서 확장] 【${sWrap.name}】 결과를 친구들과 나누며 오늘 새롭게 알게 된 점을 되돌아보게 한다.`,
            isLowGrade
              ? `• 주제와 관련된 재미있는 그림책 코너를 소개하며 쉬는 시간에도 이어서 읽어 보도록 격려한다.`
              : `• 오늘 주제와 이어지는 후속 추천 서가(KDC ${kdcList.map(k => k.code).join('·')}번대)를 안내하며 꾸준한 독서로 확장한다.`,
          ],
          studentActivity: [
            `• ${sWrap.act}`,
            isLowGrade
              ? `• 오늘 알게 된 한 문장을 발표하고 더 읽어 보고 싶은 책을 떠올린다.`
              : `• 나만의 핵심 정리 문장과 출처를 발표하고, 더 읽고 싶은 주제 책을 기록한다.`,
          ],
          materials: [wsLabel(sWrap), `후속 추천 도서 안내판`],
          assessment: isLowGrade ? `배움 표현 및 실천 다짐 관찰` : `핵심 원리 이해 및 출처·자기점검 평가`,
        },
      ];
    } else if (track === 'B') {
      // 교실수업: 개념기반 탐구 6단계 (초등교사 단독 1열 지도안, concept_inquiry.ttl 반영)
      const modeB = state.inquiryMode || 'compact40';
      const isFull = modeB === 'full6' || modeB === 'full7';
      trackTitle = '교실수업 — 초등교사 단독수업 (개념기반 탐구 1열 지도안)';
      trackBadge = '교실수업 · 초등교사 단독수업';
      modelName = isFull
        ? '개념기반 탐구 6단계 전체 흐름안 (관계 맺기 ~ 전이하기)'
        : '개념기반 탐구 6단계 → 40분 차시 압축 지도안';

      if (isFull) {
        const phases6 = [
          { no: 1, name: '1단계: 관계 맺기', time: '6분', strat: sIntro, goal: '호기심을 깨우고 주제를 생활 경험에 연결하기' },
          { no: 2, name: '2단계: 집중하기', time: '6분', strat: sIntro, goal: '핵심 개념 알아보기 및 탐구 질문 정하기' },
          { no: 3, name: '3단계: 조사하기', time: '9분', strat: sDev1, goal: '읽기 자료와 여러 사례에서 사실과 근거 모으기' },
          { no: 4, name: '4단계: 조직하기', time: '8분', strat: sDev2, goal: '모은 사실을 묶고 비교하며 관계 정리하기' },
          { no: 5, name: '5단계: 일반화하기', time: '5분', strat: sWrap, goal: '두 개념의 관계를 한 문장으로 정리하기' },
          { no: 6, name: '6단계: 전이하기', time: '6분', strat: sWrap, goal: '알게 된 원리를 새로운 사례와 생활에 적용하기' },
        ];
        timeline = phases6.map(p => {
          const st = applyVarsToStrategy(p.strat, vars);
          return {
            phase: p.name,
            subPhase: p.goal,
            time: p.time,
            strategy: st,
            teacherActivity: [
              `• [${p.goal}] 【${st.name}】 활동을 안내하고 학생들이 생각을 자유롭게 표현하도록 돕는다.`,
              `• 핵심 발문: "${st.prompts[0] || question}"`,
              p.no === 3 ? `• 수업용 읽기 자료(「${readingText.title}」)를 나누어 주고 핵심 낱말과 사실을 찾게 한다.`
                : p.no === 5 ? `• '${concept1}'과(와) '${concept2}'의 관계를 학생들의 쉬운 말로 한 문장씩 정리하도록 돕는다.`
                  : `• 모둠을 돌아보며 핵심 개념(${concept1}, ${concept2})에 초점을 맞추도록 피드백한다.`,
            ],
            studentActivity: [
              `• ${st.act}`,
              p.no === 5 ? `• 모둠이 정리한 문장("${generalization}")을 짝·모둠과 함께 읽어 보며 다듬는다.`
                : `• 짝·모둠과 생각을 나누며 탐구 활동지를 작성한다.`,
            ],
            materials: [
              wsLabel(st),
              ...(p.no === 3 ? [`읽기 자료「${readingText.title}」`, ...bookMaterialTags] : [`개념 카드·생각 기록판`]),
            ],
            assessment: `${p.name.split(':')[1] || p.name} 단계 활동 관찰 및 활동지 확인`,
          };
        });
      } else {
        timeline = [
          {
            phase: '도입',
            subPhase: '1단계 관계 맺기 · 2단계 집중하기',
            time: '8분',
            strategy: sIntro,
            teacherActivity: [
              `• [관계 맺기] '${topic}' 관련 그림·사진이나 생활 이야기를 보여 주며 호기심을 일으킨다.`,
              `• 발문: "${sIntro.prompts[0] || `${josa(topic, '을')} 보면 어떤 생각이 떠오르나요?`}"`,
              `• [집중하기] 오늘의 핵심 개념 【${concept1}】, 【${concept2}】과(와) 탐구 질문("${question}"), ${stratSummaryNames} 활동 순서를 안내한다.`,
            ],
            studentActivity: [
              `• 핵심 개념의 뜻을 떠올려 보고 오늘 해결할 탐구 질문을 함께 읽어 본다.`,
              `• 자신의 경험과 알고 있는 내용을 짝과 간단히 나눈다.`,
            ],
            materials: [`도입 그림·사진 자료`, `핵심 개념 카드(${concept1}, ${concept2})`],
            assessment: `배경지식 연결 및 탐구 질문 이해 관찰`,
          },
          {
            phase: '전개 1',
            subPhase: '3단계 조사하기',
            time: '12분',
            strategy: sDev1,
            teacherActivity: [
              `• [조사하기] 수업용 읽기 자료(「${readingText.title}」)를 나누어 주고 낯선 낱말(${readingText.vocab.map(v => v.word).join(', ')})을 함께 살펴본다.`,
              ...(primaryBookRef ? [`• [학교도서관 연계 교재] 우리 학교도서관 소장 도서 ${primaryBookRef}을(를) 참고 자료로 함께 제시해 사례를 넓힌다.`] : []),
              `• 【${sDev1.name}】 활동으로 글 속의 구체적인 사례와 사실 근거를 찾도록 안내한다.`,
              `• 발문: "${sDev1.prompts[0] || readingText.questions.factual}"`,
            ],
            studentActivity: [
              `• 읽기 자료를 천천히 읽으며 '${kList.slice(0, 2).join(', ')}' 관련 중요한 사실에 표시한다.`,
              `• ${sDev1.act}`,
            ],
            materials: [`수업용 읽기 자료「${readingText.title}」`, ...bookMaterialTags, wsLabel(sDev1)],
            assessment: `글에서 핵심 사실과 근거 찾기 확인`,
          },
          {
            phase: '전개 2',
            subPhase: '4단계 조직하기 · 5단계 일반화하기',
            time: '12분',
            strategy: sDev2,
            teacherActivity: [
              `• [조직하기] 【${sDev2.name}】 활동으로 찾은 내용들의 공통점과 관계를 한눈에 보이게 정리하도록 돕는다.`,
              `• 발문: "${sDev2.prompts[0] || readingText.questions.inferential}"`,
              `• [일반화하기] 문장 틀("[${concept1}]과(와) [${concept2}]은(는) ~한다")을 제시해 학생 스스로 핵심 원리 문장을 써 보도록 돕는다.`,
            ],
            studentActivity: [
              `• ${sDev2.act}`,
              `• 정리한 내용을 바탕으로 모둠의 핵심 이해 문장("${generalization}")을 쓰고 칠판에 공유한다.`,
            ],
            materials: [wsLabel(sDev2), `문장 정리 카드`],
            assessment: `내용 정리 완성도 및 핵심 원리 문장 확인`,
          },
          {
            phase: '정리',
            subPhase: '6단계 전이하기 (생활 속 적용 및 마무리)',
            time: '8분',
            strategy: sWrap,
            teacherActivity: [
              `• [전이하기] 오늘 알게 된 원리를 우리 학급·집·마을의 새로운 상황에 적용해 보는 질문을 던진다.`,
              `• 발문: "${readingText.questions.critical}"`,
              `• 【${sWrap.name}】 활동을 마무리하며 새롭게 알게 된 점과 실천 다짐을 함께 나눈다.`,
            ],
            studentActivity: [
              `• 배운 원리를 생활 속 새로운 사례에 적용해 실천 방법을 제안한다.`,
              `• ${sWrap.act}`,
            ],
            materials: [wsLabel(sWrap), `실천 다짐 기록판`],
            assessment: `생활 속 적용 및 배움 마무리 관찰`,
          },
        ];
      }
    } else {
      // 도서관과 정보생활: 사서교사 단독수업 (2022 도서관과 정보생활 + Big6 6단계, 학년군 눈높이 분기)
      trackTitle = '도서관과 정보생활 — 사서교사 단독수업 (Big6 정보활용 1열 지도안)';
      trackBadge = '도서관과 정보생활 · 사서교사 단독수업';
      modelName = 'Big6 정보문제해결 6단계 모형 + 2022 도서관과 정보생활 교육과정';
      timeline = [
        {
          phase: '도입 (1~2단계)',
          subPhase: isLowGrade ? '궁금한 점 정하기 · 책 찾을 곳 알아보기' : '과제 정의 · 정보탐색 전략 세우기',
          time: '8분',
          strategy: sIntro,
          teacherActivity: [
            `• [과제 정의] '${topic}' 관련 궁금한 상황을 들려주고 오늘 알아볼 문제를 함께 정한다.`,
            `• 오늘 진행할 ${stratSummaryNames} 활동 순서를 안내한다.`,
            isLowGrade
              ? `• [탐색 준비] 도서관 안내 그림을 보며 그림책·이야기책 코너와 책 고르는 약속을 함께 확인한다.`
              : `• [탐색 전략] 질문 해결에 알맞은 자료(도서관 책, 백과사전${grade >= 5 ? ', 온라인 자료' : ''})와 KDC 분류(${kdcList[0].code} ${kdcList[0].name}), 핵심 검색어를 함께 정한다.`,
          ],
          studentActivity: [
            isLowGrade
              ? `• 오늘 궁금한 점을 말해 보고 도서관의 어느 코너에서 책을 찾으면 좋을지 떠올려 본다.`
              : `• 해결할 탐구 질문을 정하고, 도서관에서 찾을 핵심 검색어와 KDC 분류 번호를 예상해 본다.`,
          ],
          materials: isLowGrade ? [`도서관 코너 안내 그림`, `도서관 이용 약속판`] : [`학교도서관 서가 안내도`, `KDC 십진분류표 포스터`],
          assessment: isLowGrade ? `궁금증 표현 및 도서관 약속 이해 관찰` : `탐구 질문 설정 및 검색 계획 수립 확인`,
        },
        {
          phase: '전개 1 (3단계)',
          subPhase: isLowGrade ? '도서관에서 책 찾아 살펴보기' : '소재 파악 및 접근 (서가·자료 탐색)',
          time: '10분',
          strategy: sDev1,
          teacherActivity: [
            isLowGrade
              ? `• [책 찾기] 그림책·주제 책 서가에서 책 제목과 표지 그림을 살펴보며 내 궁금증에 맞는 책을 고르는 법을 시범 보인다.`
              : `• [자료 찾기] KDC ${kdcList[0].code}번대(${kdcList[0].name}) 서가에서 책등 분류번호를 보고 주제 책을 고른 뒤, 차례와 찾아보기로 필요한 쪽을 찾는 법을 시범 보인다.`,
            ...(primaryBookRef ? [`• [우리 학교 소장 교재 활용] 학교도서관 소장 도서 ${primaryBookRef}을(를) 서가에서 직접 찾아 펼치는 활동을 안내한다.`] : []),
            `• 【${sDev1.name}】 활동으로 주제 책과 읽기 자료(「${readingText.title}」)의 주요 내용을 탐색하게 한다.`,
            `• 발문: "${sDev1.prompts[0] || (isLowGrade ? '책 표지와 그림을 보고 어떤 내용일지 맞혀 볼까요?' : `${topic} 관련 책은 어느 서가에서 어떻게 찾을 수 있나요?`)}"`,
          ],
          studentActivity: [
            isLowGrade
              ? `• 서가에서 주제와 어울리는 그림책이나 어린이 책을 직접 골라 자리로 가져온다.`
              : `• KDC 주제 분류표를 보고 ${kdcList[0].code}번대 서가에서 주제 책을 찾아 차례와 찾아보기를 살펴본다.`,
            `• ${sDev1.act}`,
          ],
          materials: isLowGrade
            ? [`그림책·주제 책 서가`, ...bookMaterialTags, `수업용 읽기 자료`, wsLabel(sDev1)]
            : [`KDC 주제 분류표 안내판`, ...(bookMaterialTags.length ? bookMaterialTags : [`KDC ${kdcList[0].code}번대 서가 도서`]), `수업용 읽기 자료`, wsLabel(sDev1)],
          assessment: isLowGrade ? `주제에 맞는 책 고르기 관찰` : `분류 번호 이해 및 서가 도서 탐색 확인`,
        },
        {
          phase: '전개 2 (4단계)',
          subPhase: isLowGrade ? '책 읽고 중요한 내용 찾기' : '정보 활용 (핵심 읽기 · 사실과 의견 구분)',
          time: '14분',
          strategy: sDev2,
          teacherActivity: [
            `• [정보 활용] 찾은 책과 읽기 자료(「${readingText.title}」)를 읽으며 궁금증에 맞는 중요한 내용을 찾도록 돕는다.`,
            isLowGrade
              ? `• 【${sDev2.name}】 활동으로 기억에 남는 장면이나 새로 알게 된 사실을 그림과 짧은 문장으로 정리하게 한다.`
              : `• 【${sDev2.name}】 전략으로 핵심 내용을 정리하고, ${grade >= 5 ? '자료가 믿을 만한지 근거와 출처를 따져 보게' : '사실과 의견을 구분해 보게'} 한다.`,
            `• 발문: "${sDev2.prompts[0] || (isLowGrade ? '책에서 가장 기억에 남거나 새로 알게 된 내용은 무엇인가요?' : '이 자료에서 꼭 필요한 핵심 사실은 무엇이며 믿을 만한가요?')}"`,
          ],
          studentActivity: [
            isLowGrade
              ? `• 읽은 내용 가운데 가장 중요하거나 재미있는 부분을 찾아 친구에게 이야기한다.`
              : `• 읽기 자료에서 핵심 정보를 뽑고 사실 문장과 의견 문장을 구분해 본다.`,
            `• ${sDev2.act}`,
          ],
          materials: [`읽기 자료「${readingText.title}」`, wsLabel(sDev2), `색연필·형광펜`],
          assessment: isLowGrade ? `읽기 내용 이해 및 표현 관찰` : `핵심 정보 추출·구분 및 정리 완성도`,
        },
        {
          phase: '정리 (5~6단계)',
          subPhase: isLowGrade ? '생각 나누기 · 책 정리와 마무리' : '통합·표현 · 출처 표기와 자기점검',
          time: '8분',
          strategy: sWrap,
          teacherActivity: [
            isLowGrade
              ? `• [정리·약속] 알게 된 내용을 친구들과 나누고, 책 제목과 지은이를 말하며 읽은 책을 제자리에 꽂는 약속을 확인한다.`
              : `• [출처·저작권] 정리한 내용을 자신의 말로 표현하고, 저작권을 지키기 위해 참고한 자료의 출처(${grade >= 5 ? '지은이, 책 제목, 출판사, 연도' : '책 제목, 지은이'})를 바르게 적도록 지도한다.`,
            `• [자기점검] 【${sWrap.name}】 활동을 마무리하며 오늘 도서관 수업에서 잘한 점과 더 궁금한 점을 스스로 돌아보게 한다.`,
          ],
          studentActivity: [
            isLowGrade
              ? `• 내가 본 책의 제목과 지은이를 말하고, 읽은 책을 바르게 정리한다.`
              : `• 도서관에서 참고한 실제 자료의 출처를 형식에 맞추어 바르게 적는다.`,
            `• ${sWrap.act}`,
          ],
          materials: [isLowGrade ? `도서관 마무리 체크표` : `출처 표기 안내표`, wsLabel(sWrap)],
          assessment: isLowGrade ? `책 정리 태도 및 배움 나눔 관찰` : `출처 표기 실천 및 자기점검 확인`,
        },
      ];
    }

    /* ---------------- 루브릭(3단계 평가 기준표) 학년군 눈높이 자동 생성 ---------------- */
    const rubric = [
      {
        criterion: track === 'C' ? '도서관 자료 찾기 (과정·기능)' : `핵심 개념 이해 (${concept1} · ${concept2})`,
        high: track === 'C'
          ? (isLowGrade
            ? `도서관 코너와 책 표지·제목을 스스로 살펴 '${topic}'에 알맞은 책을 잘 찾는다.`
            : `KDC 분류와 검색어를 스스로 활용하여 '${topic}'에 알맞은 자료를 정확하게 찾는다.`)
          : `'${topic}'의 사례를 바탕으로 '${concept1}'과(와) '${concept2}'의 관계를 자신의 말로 분명하게 설명한다.`,
        mid: track === 'C'
          ? (isLowGrade
            ? `선생님이나 친구의 도움을 받아 '${topic}' 관련 책을 찾는다.`
            : `안내를 받아 KDC 분류 번호나 검색어로 '${topic}' 관련 자료를 찾는다.`)
          : `'${topic}'의 주요 특징과 '${concept1}'·'${concept2}'의 관계를 사례를 들어 말한다.`,
        low: track === 'C'
          ? `도서관에서 원하는 책을 찾는 방법에 추가 안내가 필요하다.`
          : `'${topic}'의 낱말이나 사실은 찾았으나 개념을 연결하는 데 도움이 필요하다.`,
      },
      {
        criterion: `수업 전략 수행 (${rubricStratNames})`,
        high: `선택한 활동의 순서를 잘 이해하고 자료에서 중요한 근거를 찾아 깔끔하게 정리한다.`,
        mid: `활동지의 안내에 따라 자료에서 주요 내용을 찾아 정리한다.`,
        low: `교사나 모둠 친구의 도움을 받아 활동지의 기본 칸을 채운다.`,
      },
      {
        criterion: track === 'B'
          ? '생활 적용 및 배움 돌아보기 (가치·태도)'
          : (isLowGrade ? '도서관 이용 약속 및 나눔 (가치·태도)' : '출처 표기 및 협력적 태도 (가치·태도)'),
        high: track === 'B'
          ? `배운 원리를 우리 생활 속 새로운 상황에 적용해 보고 오늘 배운 점을 구체적으로 돌아본다.`
          : (isLowGrade
            ? `도서관 이용 약속을 잘 지키고, 읽은 책의 제목과 느낀 점을 친구들과 즐겁게 나눈다.`
            : `참고한 자료의 출처를 바르게 적고, 모둠 친구들과 적극적으로 소통하며 활동을 마무리한다.`),
        mid: track === 'B'
          ? `배운 내용과 관련된 생활 사례를 찾고 오늘 알게 된 점을 한 문장으로 적는다.`
          : (isLowGrade
            ? `도서관 약속을 지키며 오늘 읽은 책에서 기억에 남는 내용을 말한다.`
            : `안내에 따라 책 제목과 지은이를 적고 모둠 활동에 참여한다.`),
        low: track === 'B'
          ? `오늘 수업에서 기억에 남는 점을 짧게 표현한다.`
          : (isLowGrade
            ? `선생님의 안내에 따라 책을 제자리에 정리하고 활동에 참여한다.`
            : `출처를 적어야 하는 까닭을 알고 예시를 따라 적는다.`),
      },
    ];

    const basePlan = {
      createdAt: today(),
      isAiGenerated: false,
      track,
      trackTitle,
      trackBadge,
      modelName,
      grade,
      gradeBand: band,
      subjectName: track === 'C' ? '도서관과 정보생활' : (subj ? subj.name : ''),
      subjectShort: track === 'C' ? '도서관과 정보생활' : (subj ? subj.short : ''),
      areaName: track === 'C' ? (libArea ? libArea.name : '') : (area ? area.name : ''),
      unitTitle: state.unitTitle || `${topic} 탐구 프로젝트`,
      topic,
      duration: '40분 (1차시 기준 · 블록수업 확장 가능)',
      place: track === 'B' ? `${grade}학년 교실` : '학교도서관 (또는 교실-도서관 연계)',
      teachers: track === 'A' ? '담임(교과)교사 · 사서교사 협력(Co-teaching)' : (track === 'B' ? '담임(교과)교사' : '사서교사'),
      competencies: global.Util.normalizeCompetencies(
        track === 'C'
          ? (kb.library ? kb.library.competencies : [])
          : (subj ? subj.competencies : [])
      ),
      subjectStandard: subjStd || null,
      libraryStandard: libStd || null,
      libraryArea: libArea || null,
      contentElements: {
        knowledge: kList,
        skills: sList,
        attitudes: aList,
      },
      conceptualFrame: {
        macroConcepts: [concept1, concept2],
        factualQ: state.factualQ || frame.factualQ,
        conceptualQ: question,
        debatableQ: state.debatableQ || frame.debatableQ,
        generalization,
        coreIdeaFromOntology: frame.coreIdeaFromOntology,
      },
      kdcRecommendations: kdcList,
      selectedLibraryBooks: lessonBooks,
      libraryCatalogResult: libCatalogResult,
      worksheetOptions: state.worksheetOptions || { mode: 'student', fontSize: grade <= 2 ? 'large' : 'normal', boxHeight: 'normal' },
      reviewMeta: {
        planStatus: readingText.needsTeacherText ? '교사 작성 필요' : (readingText.isCustom ? '교사 수정' : '검토 전 초안'),
        planSource: '교수·학습 과정안 초안 (교사 검토·수정 후 활용)',
        planReviewedAt: null,
        subjectStdReviewed: !!(subjStd && subjStd.reviewed === true),
        subjectStdStatus: (subjStd && subjStd.reviewed === true) ? '원문 확인' : '검토 전 초안',
        subjectStdSource: (subjStd && subjStd.source) || 'data/standards-2022.js (교육부 고시 원문 대조 전)',
        subjectStdReviewedAt: (subjStd && subjStd.reviewedAt) || null,
        libraryStdReviewed: !!(libStd && libStd.reviewed === true),
        libraryStdStatus: (libStd && libStd.reviewed === true) ? '원문 확인' : '검토 전 초안',
        libraryStdSource: (libStd && libStd.source) || '도서관과 정보생활 교육과정 TTL (원문 대조 전)',
        libraryStdReviewedAt: (libStd && libStd.reviewedAt) || null,
        readingStatus: readingText.reviewStatus || (readingText.needsTeacherText ? '교사 작성 필요' : '검토 전 초안'),
        readingSources: readingText.sources || [],
        readingReviewedAt: readingText.reviewedAt || null,
      },
      strategies: strats,
      objectives,
      timeline,
      rubric,
      readingTextTitle: readingText.title,
    };

    if (state.aiLessonPlan) {
      const ai = state.aiLessonPlan;
      basePlan.isAiGenerated = true;
      if (Array.isArray(ai.objectives) && ai.objectives.length) basePlan.objectives = ai.objectives;
      if (ai.factualQ) basePlan.conceptualFrame.factualQ = ai.factualQ;
      if (ai.conceptualQ) basePlan.conceptualFrame.conceptualQ = ai.conceptualQ;
      if (ai.debatableQ) basePlan.conceptualFrame.debatableQ = ai.debatableQ;
      if (ai.generalization) basePlan.conceptualFrame.generalization = ai.generalization;
      if (Array.isArray(ai.timeline) && ai.timeline.length) {
        basePlan.timeline = basePlan.timeline.map((row, idx) => {
          const aiRow = ai.timeline[idx] || {};
          return {
            ...row,
            subjectTeacher: Array.isArray(aiRow.subjectTeacher) && aiRow.subjectTeacher.length ? aiRow.subjectTeacher : row.subjectTeacher,
            librarianTeacher: Array.isArray(aiRow.librarianTeacher) && aiRow.librarianTeacher.length ? aiRow.librarianTeacher : row.librarianTeacher,
            teacherActivity: Array.isArray(aiRow.teacherActivity) && aiRow.teacherActivity.length ? aiRow.teacherActivity : row.teacherActivity,
            studentActivity: Array.isArray(aiRow.studentActivity) && aiRow.studentActivity.length ? aiRow.studentActivity : row.studentActivity,
            checkpoints: aiRow.checkpoints || row.checkpoints,
          };
        });
      }
      if (Array.isArray(ai.rubric) && ai.rubric.length) {
        basePlan.rubric = ai.rubric;
      }
    }

    if (global.CooperationEngine && typeof global.CooperationEngine.punctualizeLessonPlan === 'function') {
      return global.CooperationEngine.punctualizeLessonPlan(state, kb, basePlan, readingText);
    }

    return basePlan;
  }

  global.Generators = {
    TEXT_GENRES,
    GRADE_TEXT_SPECS,
    computeReadingTextStats,
    generateReadingText: (...args) => global.Util.deepFixJosa(generateReadingText(...args)),
    generateLessonPlan: (...args) => global.Util.deepFixJosa(generateLessonPlan(...args)),
    resolveStrategies,
  };
})(window);
