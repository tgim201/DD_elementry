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
    { id: 'argument', name: '비문학 · 주장과 근거', shortName: '비문학(주장·근거)', desc: '주제에 대한 글쓴이의 주장과 뒷받침 근거·통계를 담은 설득하는 글' },
    { id: 'fiction', name: '문학 · 생활 동화/이야기', shortName: '문학(이야기)', desc: '교실이나 일상 속 인물이 겪는 사건을 통해 핵심 개념을 깨닫는 이야기' },
    { id: 'news', name: '뉴스기사 · 인터뷰', shortName: '뉴스기사·인터뷰', desc: '생생한 현장 소식과 전문가 인터뷰가 담긴 기사문' },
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
    let title = '';
    let paragraphs = [];
    let factSentences = [];
    let opinionSentences = [];

    if (grade === 1) {
      if (genre === 'fiction') {
        title = `짝꿍과 함께 찾은 '${topic}'`;
        paragraphs = [
          `❶ 교실에서 민수와 지우가 '${topic}' 그림책을 봅니다. 책 속에는 '${k1}'과(와) '${k2}' 그림이 가득합니다.`,
          `❷ 선생님이 환하게 웃으며 말씀하십니다. "${josa(topic, '은')} 서로 사이좋게 '${concept1}'을(를) 이루는 거란다."`,
          `❸ 우리도 날마다 '${concept2}'을(를) 소중히 지켜야 합니다. 친구와 함께 즐겁게 실천해 봅시다.`,
        ];
      } else if (genre === 'news') {
        title = `[뉴스기사] 우리 학교에서 만난 '${topic}'`;
        paragraphs = [
          `❶ 【어린이 기자단】 오늘 1학년 교실에서는 '${topic}'을(를) 찾아보는 즐거운 활동이 열렸습니다.`,
          `❷ 학생들은 '${k1}'과(와) '${k2}'의 모습을 살펴보며 '${concept1}'의 뜻을 쉽게 익혔습니다.`,
          `❸ 인터뷰에 참여한 친구는 "앞으로 '${concept2}'을(를) 잘 지키고 싶어요"라고 말했습니다.`,
        ];
      } else {
        title = `우리 주변의 '${topic}' 살펴보기`;
        paragraphs = [
          `❶ 학교와 집에서 '${topic}'을(를) 찾아볼까요? 우리 주변에는 '${k1}'과(와) '${k2}'의 모습이 참 많습니다.`,
          `❷ ${josa(topic, '은')} 서로 도우며 '${concept1}'을(를) 만듭니다. 하나가 바뀌면 다른 것도 함께 달라집니다.`,
          `❸ 덕분에 우리의 '${concept2}'이(가) 더욱 즐겁고 안전해집니다. 우리 모두 '${topic}'을(를) 아끼고 사랑해야 합니다.`,
        ];
      }
      factSentences = [
        `우리 주변에는 '${k1}'과(와) '${k2}'의 모습이 있습니다.`,
        `${josa(topic, '은')} 서로 도우며 '${concept1}'을(를) 만듭니다.`,
      ];
      opinionSentences = [
        `우리도 날마다 '${concept2}'을(를) 소중히 지켜야 합니다.`,
        `우리 모두 '${topic}'을(를) 아끼고 사랑해야 합니다.`,
      ];
    } else if (grade === 2) {
      if (genre === 'fiction') {
        title = `도란도란 교실에서 찾은 '${topic}' 보물`;
        paragraphs = [
          `❶ 아침 햇살이 비치는 2학년 교실에서 민수와 지우는 '${topic}'에 대해 이야기를 나누었습니다. "선생님, ${josa(topic, '이')} 왜 우리에게 중요해요?" 선생님은 그림책 한 권을 펼쳐 보여 주셨습니다.`,
          `❷ 그림책 속에는 '${k1}'과(와) '${k2}'의 모습이 알기 쉽게 그려져 있었습니다. 작은 부분들이 서로 이어져 '${concept1}'을(를) 이루고 있다는 것도 알게 되었습니다.`,
          `❸ 지우는 손뼉을 치며 말했습니다. "${josa(concept1, '을')} 잘 지키면 우리 모두에게 좋은 '${concept2}'이(가) 생기는군요!" 우리도 오늘부터 생활 속에서 ${josa(topic, '을')} 즐겁게 실천해야 한다고 생각합니다.`,
        ];
      } else if (genre === 'news') {
        title = `[뉴스기사] 2학년 친구들이 취재한 '${topic}' 소식`;
        paragraphs = [
          `❶ 【어린이 기자단】 이번 주 2학년 교실과 도서관에서는 '${topic}'을(를) 주제로 생생한 탐구 활동이 열렸습니다. 학생들은 주변에서 '${k1}'과(와) '${k2}'의 모습을 직접 찾아 기록했습니다.`,
          `❷ 취재 결과, ${josa(topic, '은')} 여러 요소가 이어져 '${concept1}'을(를) 이루고 있다는 사실을 확인했습니다.`,
          `❸ 인터뷰에서 한 학생은 "우리 모두 '${concept2}'을(를) 소중히 지키기 위해 작은 약속부터 실천해야 해요"라고 전했습니다.`,
        ];
      } else {
        title = `궁금해요! 우리 생활 속 '${topic}'`;
        paragraphs = [
          `❶ 여러분은 학교나 마을에서 '${topic}'을(를) 본 적이 있나요? 주변을 자세히 살펴보면 ${josa(k1, '와')} ${josa(k2, '이')} 함께 어우러진 모습을 쉽게 찾을 수 있습니다.`,
          `❷ ${josa(topic, '은')} 여러 가지 모습이 서로 이어져 '${concept1}'을(를) 이루는 특징이 있습니다. 예를 들어 ${josa(k1, '이')} 달라지면 연결된 ${josa(k2, '도')} 따라서 변하게 됩니다.`,
          `❸ 이처럼 ${josa(concept1, '와')} ${josa(concept2, '은')} 우리 생활을 안전하고 행복하게 만들어 줍니다. 그러므로 우리는 날마다 주변의 ${josa(topic, '에')} 관심을 가지고 소중히 여기는 마음을 가져야 합니다.`,
        ];
      }
      factSentences = [
        `${josa(topic, '은')} 여러 가지 모습이 서로 이어져 '${concept1}'을(를) 이루는 특징이 있습니다.`,
        `주변을 살펴보면 ${josa(k1, '와')} ${josa(k2, '이')} 함께 어우러진 모습을 찾을 수 있습니다.`,
      ];
      opinionSentences = [
        `우리는 날마다 주변의 ${josa(topic, '에')} 관심을 가지고 소중히 여기는 마음을 가져야 합니다.`,
        `오늘부터 생활 속에서 ${josa(topic, '을')} 즐겁게 실천해야 한다고 생각합니다.`,
      ];
    } else if (grade === 3) {
      if (genre === 'fiction') {
        title = `호기심 탐정단과 '${topic}' 수첩`;
        paragraphs = [
          `❶ 3학년 하윤이는 ${subjName} 시간에 '${topic}'이라는 말을 듣고 궁금증이 생겼습니다. "왜 '${k1}'과(와) '${k2}'이(가) 함께 나오는 걸까?" 하윤이는 짝꿍과 함께 해답을 찾아보기로 했습니다.`,
          `❷ 두 친구는 도서관(KDC ${mainKdc.code} ${mainKdc.name})에서 관련 자료를 찾아 읽었습니다. 책에는 ${josa(k1, '와')} ${josa(k2, '이')} 서로 영향을 주고받으며 '${concept1}'을(를) 이룬다는 사실이 사진과 함께 설명되어 있었습니다.`,
          `❸ 하윤이는 중요한 문장에 밑줄을 그으며 수첩에 정리했습니다. 작은 규칙과 원리가 모여 우리 생활 속의 '${concept2}'을(를) 만든다는 점을 깨닫자 고개가 절로 끄덕여졌습니다.`,
          `❹ 교실로 돌아온 하윤이는 친구들에게 알게 된 점을 발표했습니다. "${josa(topic, '을')} 바르게 알고 지키는 일은 우리 반 모두가 함께 실천해야 할 소중한 약속이라고 생각합니다."`,
        ];
      } else if (genre === 'news') {
        title = `[뉴스기사] "${topic}, 알고 보면 우리 생활의 핵심!"`;
        paragraphs = [
          `❶ 【현장 취재=어린이 기자단】 이번 주 3학년 교실에서는 '${topic}'을(를) 주제로 흥미로운 조사 활동이 진행되었다. 학생들은 '${k1}'과(와) '${k2}'의 사례를 직접 찾아 나섰다.`,
          `❷ 취재해 보니, ${josa(topic, '은')} 여러 요소가 서로 도우며 '${concept1}'을(를) 이루는 특징이 있었다. 한쪽이 바뀌면 연결된 다른 부분도 달라진다는 사실이 확인되었다.`,
          `❸ 인터뷰에 응한 전문가는 "'${concept1}'의 원리를 이해하면 우리 주변의 '${concept2}'을(를) 훨씬 잘 설명할 수 있습니다"라고 조언했다.`,
          `❹ 학생들은 앞으로도 믿을 만한 자료를 찾아 읽으며 '${topic}'을(를) 생활 속에서 꾸준히 실천하겠다고 다짐했다.`,
        ];
      } else if (genre === 'compare') {
        title = `비교하며 알아보는 '${k1}'과(와) '${k2}'`;
        paragraphs = [
          `❶ ${subjName} '${areaName}' 단원에서 배우는 중심 주제는 '${topic}'입니다. ${josa(topic, '을')} 잘 이해하려면 '${k1}'과(와) '${k2}'의 같은 점과 다른 점을 비교해 보는 것이 좋습니다.`,
          `❷ 먼저 두 가지의 같은 점을 알아봅시다. ${josa(k1, '와')} ${josa(k2, '은')} 모두 우리 생활에서 '${concept1}'이라는 원리로 이어져 있습니다. 또한 주변 상황에 따라 '${concept2}'의 모습이 달라진다는 점도 닮았습니다.`,
          `❸ 반면에 다른 점도 분명합니다. '${k1}'은(는) 기본 개념과 특징을 알아보는 데 중요하고, '${k2}'은(는) 실제 생활 속에서 직접 실천하고 활용하는 데 더 자주 쓰입니다.`,
          `❹ 이처럼 같은 점과 다른 점을 나누어 살펴보면 ${josa(topic, '을')} 훨씬 정확하게 이해할 수 있습니다. 앞으로도 여러 대상을 비교하며 스스로 생각하는 습관을 길러야 합니다.`,
        ];
      } else if (genre === 'cause') {
        title = `왜 그런 일이 일어날까? '${topic}'의 원인과 결과`;
        paragraphs = [
          `❶ 우리 주변에서는 '${topic}'과(와) 관련된 다양한 변화가 일어납니다. 어떤 일이 생길 때는 반드시 바탕이 되는 원인과 그에 따라 나타나는 결과가 이어져 있습니다.`,
          `❷ 가장 중요한 원인은 '${k1}'의 변화에서 시작됩니다. ${josa(k1, '이')} 달라지면 연결된 '${k2}'에도 영향을 미치며 '${concept1}'의 모습이 바뀝니다.`,
          `❸ 그 결과 우리 생활 속에서는 '${concept2}'이라는 새로운 변화가 나타납니다. 작은 원인이 모여 큰 결과를 만들어 내는 것입니다.`,
          `❹ 원인과 결과를 차근차근 살펴보면 문제를 슬기롭게 해결할 수 있습니다. 우리는 '${topic}'의 원인을 바르게 살피는 태도를 길러야 합니다.`,
        ];
      } else if (genre === 'argument') {
        title = `[주장하는 글] '${topic}'을(를) 바르게 알고 실천합시다`;
        paragraphs = [
          `❶ 우리 생활 속에서 '${topic}'의 중요성이 점점 커지고 있습니다. 저는 우리 모두가 '${topic}'을(를) 바르게 이해하고 생활 속에서 실천해야 한다고 생각합니다.`,
          `❷ 첫째, ${josa(topic, '은')} '${k1}'과(와) '${k2}'을(를) 건강하게 이어 주는 핵심 원리이기 때문입니다. 기본 원리인 '${concept1}'이(가) 잘 지켜질 때 불편함과 갈등이 줄어듭니다.`,
          `❸ 둘째, 오늘의 작은 실천이 더 나은 '${concept2}'을(를) 만들기 때문입니다. 여러 책과 자료에서도 작은 실천이 큰 변화를 만든 사례를 확인할 수 있습니다.`,
          `❹ 그러므로 우리는 정확한 사실을 바탕으로 '${topic}'을(를) 바르게 실천하는 어린이가 되어야 합니다.`,
        ];
      } else {
        title = `차근차근 알아보는 '${topic}' 이야기`;
        paragraphs = [
          `❶ 우리 주변에는 서로 보이지 않는 고리로 연결된 것들이 많습니다. ${subjName} '${areaName}' 단원에서 공부하는 '${topic}'도 그중 하나입니다. ${josa(topic, '은')} '${k1}'과(와) '${k2}'이(가) 함께 어우러져 나타나는 중요한 현상입니다.`,
          `❷ ${josa(topic, '의')} 첫 번째 특징은 '${concept1}'입니다. 여러 요소가 따로 떨어진 것처럼 보여도 실제로는 서로 도우며 영향을 주고받습니다. 그래서 ${josa(k1, '이')} 변하면 ${josa(k2, '의')} 모습도 함께 달라집니다.`,
          `❸ 두 번째 특징은 이 과정이 '${concept2}'(으)로 이어진다는 점입니다. 여러 자료를 살펴보면 생활 속 작은 실천들이 모여 긍정적인 '${concept2}'을(를) 만들어 낸 사실을 확인할 수 있습니다.`,
          `❹ 이처럼 ${josa(topic, '의')} 원리를 알면 우리 주변의 모습을 더 깊이 이해할 수 있습니다. 배운 내용을 바탕으로 일상생활에서 '${topic}'을(를) 바르게 실천하는 태도를 가져야 한다고 생각합니다.`,
        ];
      }
      factSentences = [
        `${josa(topic, '은')} '${k1}'과(와) '${k2}'이(가) 서로 영향을 주고받으며 나타나는 현상입니다.`,
        `${josa(k1, '이')} 변하면 그와 연결된 ${josa(k2, '의')} 모습도 함께 달라집니다.`,
      ];
      opinionSentences = [
        `일상생활에서 '${topic}'을(를) 바르게 실천하는 태도를 가져야 한다고 생각합니다.`,
        `${josa(topic, '을')} 바르게 알고 지키는 일은 우리 모두가 함께 실천해야 할 소중한 약속입니다.`,
      ];
    } else if (grade === 4) {
      if (genre === 'fiction') {
        title = `도서관 탐정단과 '${topic}'의 비밀 노트`;
        paragraphs = [
          `❶ 4학년 하윤이와 도윤이는 ${subjName} 시간에 '${topic}'이라는 주제를 만나고 고개를 갸웃거렸습니다. "평소 자주 듣던 말인데, 왜 '${k1}'과(와) '${k2}'이(가) 서로 연결되는 걸까?" 두 친구는 스스로 답을 찾아보기 위해 쉬는 시간에 학교도서관으로 향했습니다.`,
          `❷ 사서 선생님은 한국십진분류표(KDC) ${mainKdc.code}번대(${mainKdc.name}) 서가를 안내해 주셨습니다. 서가에서 찾은 지식 도서에는 '${topic}'의 다양한 실제 사례가 자세히 적혀 있었습니다. 특히 ${josa(k1, '와')} ${josa(k2, '이')} 서로 긴밀하게 영향을 주고받으며 '${concept1}'을(를) 만들어 낸다는 객관적 사실이 사진과 도표로 분명하게 설명되어 있었습니다.`,
          `❸ 두 친구는 책에서 읽은 내용 가운데 실제로 확인할 수 있는 '사실'과 글쓴이의 생각인 '의견'을 나누어 탐구 노트에 적었습니다. 만약 한쪽의 규칙이나 균형이 무너지면 우리 삶의 '${concept2}'에도 큰 변화가 생긴다는 점을 알게 되자, 평소 무심코 지나쳤던 주변 환경이 새롭게 보이기 시작했습니다.`,
          `❹ 교실로 돌아온 하윤이는 모둠 친구들에게 참고한 자료의 출처를 정확히 밝히며 조사한 내용을 발표했습니다. "${josa(topic, '을')} 바르게 이해하고 지키는 일은 우리 반과 마을 공동체 모두가 가장 먼저 실천해야 할 소중한 약속이라고 생각합니다."`,
        ];
      } else if (genre === 'compare') {
        title = `비교하며 알아보는 '${k1}'과(와) '${k2}' — ${topic}의 두 얼굴`;
        paragraphs = [
          `❶ 우리가 ${subjName}의 '${areaName}' 단원을 공부할 때 꼭 만나게 되는 중심 주제가 바로 '${topic}'입니다. ${josa(topic, '을')} 한쪽으로 치우치지 않고 깊이 이해하려면, 그 안에 담긴 핵심 요소인 '${k1}'과(와) '${k2}'의 공통점과 차이점을 나란히 비교해 보는 과정이 필요합니다.`,
          `❷ 먼저 두 가지의 공통점을 살펴봅시다. ${josa(k1, '와')} ${josa(k2, '은')} 모두 우리 삶 속에서 '${concept1}'이라는 공통된 원리로 작동합니다. 또한 사람들의 선택이나 주변 환경 조건에 따라 '${concept2}'의 모습이 다양하게 달라진다는 점에서도 서로 닮아 있습니다.`,
          `❸ 반면에 뚜렷한 차이점도 존재합니다. '${k1}'은(는) 대상의 기본적인 구조와 작동 원리를 정확히 파악하는 데 초점을 두지만, '${k2}'은(는) 실제 생활 속 문제 상황에 적용하고 해결책을 찾는 과정에서 더 중요하게 다루어집니다. 도서관(KDC ${mainKdc.code} ${mainKdc.name})에서 여러 자료를 찾아 비교해 보면 이러한 차이를 객관적인 사실로 확인할 수 있습니다.`,
          `❹ 이처럼 공통점과 차이점을 함께 분석하면 ${josa(topic, '의')} 전체 구조를 균형 있게 바라볼 수 있습니다. 앞으로 새로운 주제를 만날 때에도 두 대상을 체계적으로 비교하며 스스로 판단하는 탐구 습관을 기르는 것이 바람직합니다.`,
        ];
      } else if (genre === 'cause') {
        title = `왜 그런 일이 일어날까? '${topic}'의 원인과 결과`;
        paragraphs = [
          `❶ 우리 생활 주변에서는 '${topic}'과(와) 관련된 다양한 변화가 끊임없이 일어납니다. 어떤 현상이 일어날 때는 우연히 생기는 법이 없으며, 반드시 그 바탕이 되는 '원인'과 그에 따라 나타나는 '결과'가 사슬처럼 이어져 있습니다.`,
          `❷ 가장 중요한 원인은 '${k1}'의 변화에서 시작됩니다. ${josa(k1, '의')} 조건이 달라지면 그와 연결된 '${k2}'에 직접적인 영향을 미치며, 이는 곧바로 '${concept1}'의 변화로 이어집니다. 실제로 여러 관찰 기록과 조사 자료에서도 이러한 인과관계가 일관되게 확인됩니다.`,
          `❸ 그 결과 우리 주변에는 '${concept2}'이라는 새로운 현상이 나타나게 됩니다. 작은 원인이 처음에는 눈에 잘 띄지 않더라도, 시간이 흐르면서 연결 고리를 따라 우리 생활 전체의 모습을 크게 바꾸어 놓는 것입니다.`,
          `❹ 원인을 정확히 알면 문제의 결과도 슬기롭게 예방하거나 더 나은 방향으로 바꿀 수 있습니다. 따라서 우리는 겉으로 드러난 현상만 보지 말고, '${topic}' 속에 숨어 있는 원인과 결과를 끝까지 탐구하는 태도를 가져야 합니다.`,
        ];
      } else if (genre === 'argument') {
        title = `[주장하는 글] '${topic}'을(를) 바르게 알고 함께 실천합시다`;
        paragraphs = [
          `❶ 오늘날 우리 학교와 지역 사회에서 '${topic}'의 중요성이 날마다 커지고 있습니다. 하지만 아직도 많은 사람들이 그 의미를 정확히 알지 못해 어려움을 겪거나 갈등을 빚기도 합니다. 저는 우리 모두가 '${topic}'의 원리를 바르게 이해하고 생활 속에서 적극적으로 실천해야 한다고 주장합니다.`,
          `❷ 첫째, ${josa(topic, '은')} '${k1}'과(와) '${k2}'을(를) 건강하게 이어 주는 핵심 고리이기 때문입니다. 관련 연구와 도서관 자료(KDC ${mainKdc.code} ${mainKdc.name})에 따르면, 기본 원리인 '${concept1}'이(가) 잘 지켜질 때 문제가 줄어들고 안전하고 조화로운 공동체 환경이 만들어집니다.`,
          `❸ 둘째, 오늘의 작은 실천이 내일의 긍정적인 '${concept2}'을(를) 만들기 때문입니다. 만약 우리가 당장 편하다는 이유로 기본 규칙과 원리를 외면한다면, 결국 그 불편함과 피해는 우리 모두에게 되돌아오게 됩니다.`,
          `❹ 아는 것에서 그치지 않고 행동으로 옮길 때 진짜 배움이 완성됩니다. 사실에 기반한 정확한 근거를 바탕으로 '${topic}'을(를) 바르게 실천하는 성숙한 어린이 시민이 됩시다.`,
        ];
      } else if (genre === 'news') {
        title = `[뉴스기사 · 인터뷰] "${topic}, 알고 보면 우리 생활의 핵심 열쇠!"`;
        paragraphs = [
          `❶ 【학교도서관=어린이 기자단】 이번 주 4학년 교실과 학교도서관에서는 '${topic}'을(를) 주제로 한 열띤 탐구 수업이 펼쳐졌다. 학생들은 ${subjName} '${areaName}' 단원과 연계하여 평소 궁금했던 질문을 스스로 만들고 다양한 자료를 통해 해답을 찾아 나섰다.`,
          `❷ 취재 결과, ${josa(topic, '은')} '${k1}' 및 '${k2}'과(와) 밀접하게 연결되어 작동한다는 사실이 확인되었다. 특히 여러 사례를 비교 조사한 학생들은 "겉모습은 서로 달라 보여도 그 안에는 '${concept1}'이라는 공통된 원리가 숨어 있었다"고 입을 모았다.`,
          `❸ 관련 분야 전문가는 인터뷰에서 "${josa(concept1, '이')} 어떻게 작동하는지 이해하면 우리 주변의 '${concept2}' 현상을 스스로 설명하고 문제도 합리적으로 해결할 수 있습니다"라고 강조했다. 또한 자료를 읽을 때는 반드시 사실과 의견을 구분하고 출처를 확인해야 한다고 조언했다.`,
          `❹ 탐구에 참여한 학생들은 앞으로도 다양한 도서와 신뢰할 수 있는 자료를 활용해 '${topic}'을(를) 생활 속에서 꾸준히 실천하겠다는 다짐을 밝혔다. 작은 호기심에서 시작된 교실 속 탐구가 어떤 긍정적인 변화를 만들어 낼지 기대된다.`,
        ];
      } else {
        title = `핵심 개념으로 읽는 '${topic}' 이야기`;
        paragraphs = [
          `❶ 우리가 살아가는 세상에는 서로 보이지 않는 끈으로 연결된 것들이 많습니다. ${subjName} '${areaName}' 단원에서 배우는 '${topic}'도 바로 그러한 예입니다. ${josa(topic, '이란')} '${k1}'과(와) '${k2}' 등 여러 요소가 어우러져 나타나는 중요한 현상이자 원리입니다.`,
          `❷ ${josa(topic, '의')} 첫 번째 특징은 '${concept1}'입니다. 각각의 요소가 따로 떨어져 있는 것처럼 보여도 실제로는 서로 긴밀하게 영향을 주고받습니다. 예를 들어 ${josa(k1, '의')} 조건이 달라지면 그와 연결된 ${josa(k2, '의')} 모습도 함께 달라집니다.`,
          `❸ 두 번째 특징은 이러한 과정이 '${concept2}'(으)로 이어진다는 점입니다. 학교도서관(KDC ${mainKdc.code} ${mainKdc.name})의 지식 도서들을 살펴보면, 다양한 시대와 장소에서 ${josa(concept1, '이')} 어떻게 '${concept2}'을(를) 만들어 냈는지 풍부한 사실 자료로 확인할 수 있습니다.`,
          `❹ 결국 ${josa(topic, '을')} 배운다는 것은 단순한 낱말을 외우는 것이 아니라, 세상을 움직이는 원리를 깨닫는 일입니다. 우리는 정확한 정보를 바탕으로 '${topic}'을(를) 깊이 이해하고 일상생활에서 지혜롭게 활용해야 한다고 생각합니다.`,
        ];
      }
      factSentences = [
        `${josa(topic, '은')} '${k1}'과(와) '${k2}' 등 여러 요소가 서로 영향을 주고받으며 나타나는 현상입니다.`,
        `한국십진분류표(KDC) ${mainKdc.code}번대(${mainKdc.name}) 자료에서 '${topic}'의 실제 사례와 원리를 확인할 수 있습니다.`,
      ];
      opinionSentences = [
        `우리는 정확한 정보를 바탕으로 '${topic}'을(를) 깊이 이해하고 일상생활에서 지혜롭게 활용해야 한다고 생각합니다.`,
        `${josa(topic, '을')} 바르게 실천하는 태도는 우리 공동체 모두에게 가장 중요한 약속입니다.`,
      ];
    } else if (grade === 5) {
      if (genre === 'fiction') {
        title = `[문학 · 이야기] '${topic}'에서 찾아낸 우리 반의 약속`;
        paragraphs = [
          `❶ 5학년 교실의 서준이와 다은이는 ${subjName} '${areaName}' 프로젝트 주제로 '${topic}'을(를) 맡게 되었다. 처음에는 자료가 너무 방대해 보였지만, 두 친구는 '${concept1}'과(와) '${concept2}'이라는 두 가지 질문을 중심에 놓고 이야기를 풀어가기로 했다.`,
          `❷ 학교도서관(KDC ${mainKdc.code} ${mainKdc.name}) 서가를 함께 뒤지며 찾아낸 사례 속에서 서준이는 깜짝 놀랄 사실을 발견했다. 따로 떨어져 보이던 '${k1}'과(와) '${k2}'이(가) 실제로는 한쪽이 변할 때마다 다른 쪽도 반응하는 긴밀한 연결 고리로 이어져 있었던 것이다.`,
          `❸ 다은이는 노트에 사례들을 정리하며 말했다. "봐, '${concept1}'의 균형이 잘 지켜질 때는 '${concept2}'도 안정적이지만, 한쪽이 무너지면 예상치 못한 문제가 생겨!" 두 친구는 책과 신문 기사에서 객관적 사실과 글쓴이의 의견을 구분해 정리했다.`,
          `❹ 발표 날, 모둠 친구들은 출처를 분명히 밝히며 "${frame.generalization}"라는 결론을 공유했다. 반 친구들은 우리 주변의 '${k3}' 문제에도 같은 원리가 적용된다며 고개를 끄덕였다.`,
          `❺ 수업을 마치고 집으로 돌아가는 길, 서준이는 오늘 배운 '${topic}'의 원리를 우리 생활 속에서 직접 실천해 보아야겠다고 굳게 마음먹었다.`,
        ];
      } else if (genre === 'news') {
        title = `[뉴스기사 · 인터뷰] "${topic}, 핵심은 '${concept1}'과 '${concept2}'의 연결!"`;
        paragraphs = [
          `❶ 【현장 취재=어린이 탐구 기자단】 최근 5학년 교실과 학교도서관에서 '${topic}'을(를) 주제로 한 심층 프로젝트가 주목받고 있다. 학생들은 ${subjName} '${areaName}' 단원과 연계해 여러 자료를 직접 비교·검증했다.`,
          `❷ 취재 결과, '${topic}'을(를) 이루는 핵심 요소인 '${k1}'과(와) '${k2}'은(는) 서로 영향을 주고받으며 전체적인 '${concept1}'의 흐름을 만든다는 사실이 확인되었다.`,
          `❸ 현장 전문가는 본지와의 인터뷰에서 "표면적인 현상만 볼 것이 아니라 '${concept1}'과(와) '${concept2}'의 관계를 파악해야 '${k3}' 같은 실생활 문제도 합리적으로 해결할 수 있습니다"라고 밝혔다.`,
          `❹ 또한 전문가는 자료를 조사할 때 출처와 발표 시기를 확인하고, 확인할 수 있는 사실과 개인의 의견을 구분하는 비판적 읽기 습관이 필수적이라고 강조했다.`,
          `❺ 프로젝트에 참여한 학생들은 "${frame.generalization}"라는 탐구 결론을 학급 게시판에 전시하며 일상 속 실천을 이어 가고 있다.`,
        ];
      } else if (genre === 'argument') {
        title = `[주장하는 글] 함께 살아가는 사회를 위한 '${topic}'의 원리와 실천`;
        paragraphs = [
          `❶ 오늘날 우리 주변에서는 '${topic}'과(와) 관련된 다양한 문제와 선택의 순간이 늘어나고 있다. 저는 우리 모두가 '${concept1}'과(와) '${concept2}'의 원리를 정확히 이해하고, '${topic}'을(를) 생활 속에서 책임감 있게 실천해야 한다고 주장한다.`,
          `❷ 첫째, '${k1}'과(와) '${k2}'은(는) 서로 영향을 주고받는 밀접한 관계이기 때문이다. 여러 조사 자료에 따르면 '${k1}'의 조건이 흔들리면 '${k2}'과(와) '${concept1}'의 균형도 함께 무너져 예상치 못한 피해가 발생한다.`,
          `❸ 둘째, 우리의 선택이 공동체의 '${k3}'과(와) 미래의 '${concept2}'을(를) 결정하기 때문이다. 당장의 편리함만 좇아 원칙을 외면할 때 생기는 불편함은 결국 우리 모두에게 되돌아온다.`,
          `❹ 물론 사람마다 입장이 다를 수 있으므로, 우리는 학교도서관(KDC ${mainKdc.code} ${mainKdc.name})의 주제 도서와 공공 자료에서 사실 근거를 교차 확인하고 출처를 분명히 밝혀야 한다.`,
          `❺ "${frame.generalization}"라는 원리를 기억하며, 오늘부터 교실과 마을에서 '${topic}'을(를) 바르게 실천하는 어린이 시민이 되자.`,
        ];
      } else if (genre === 'compare') {
        title = `[비교와 대조] '${k1}'과(와) '${k2}'을(를) 견주어 알아보는 ${topic}`;
        paragraphs = [
          `❶ ${subjName} '${areaName}' 단원의 중심 주제인 '${topic}'을(를) 깊이 이해하려면, 서로 다른 두 요소인 '${k1}'과(와) '${k2}'의 공통점과 차이점을 나란히 비교해 보는 것이 효과적이다.`,
          `❷ 먼저 두 요소의 공통점을 살펴보자. '${k1}'과(와) '${k2}'은(는) 모두 '${concept1}'이라는 공통 원리 안에서 움직이며, 변화가 일어날 때 우리 생활의 '${concept2}'에 직접적인 영향을 미친다.`,
          `❸ 반면 뚜렷한 차이점도 나타난다. '${k1}'은(는) 현상의 출발점과 기본 조건을 규정하는 역할이 크고, '${k2}'은(는) 그 조건에 반응하여 실제 모습이나 '${k3}'의 변화를 드러내는 역할을 맡는다.`,
          `❹ 학교도서관(KDC ${mainKdc.code} ${mainKdc.name})에서 여러 자료를 찾아 비교해 보면, 기준을 세워 공통점과 차이점을 표로 정리할 때 사실과 의견도 훨씬 분명하게 구별된다.`,
          `❺ 이처럼 비교·대조의 눈으로 자료를 읽으면 "${frame.generalization}"라는 핵심 원리에 도달할 수 있으며, 새로운 문제 앞에서도 균형 잡힌 판단을 내릴 수 있다.`,
        ];
      } else if (genre === 'cause') {
        title = `[원인과 결과] '${topic}'은(는) 왜 일어나고 어떤 변화를 만들까?`;
        paragraphs = [
          `❶ 우리가 만나는 '${topic}' 현상은 우연히 나타나지 않는다. ${subjName} '${areaName}' 단원에서 살펴보듯, 모든 현상 뒤에는 분명한 원인과 그에 따라 연쇄적으로 이어지는 결과가 숨어 있다.`,
          `❷ 변화의 첫 번째 원인은 '${k1}'의 조건 변화에서 비롯된다. '${k1}'이(가) 달라지면 곧바로 연결된 '${k2}'에 자극이 전달되고, 이로 인해 '${concept1}'의 흐름이 크게 바뀐다.`,
          `❸ 그 결과 우리 생활과 공동체의 '${k3}' 영역에서는 긍정적이거나 부정적인 '${concept2}' 현상이 나타난다. 실제 통계와 관찰 기록에서도 이러한 인과관계가 반복적으로 확인된다.`,
          `❹ 따라서 문제를 해결하려면 겉으로 드러난 결과만 탓할 것이 아니라, 여러 자료(KDC ${mainKdc.code} ${mainKdc.name})를 대조하여 근본 원인이 무엇인지 사실 근거로 검증해야 한다.`,
          `❺ 원인과 결과의 사슬을 바르게 파악할 때 "${frame.generalization}"라는 원리를 바탕으로 더 나은 대안을 설계할 수 있다.`,
        ];
      } else {
        title = `[비문학 · 설명문] '${concept1}'과(와) '${concept2}'(으)로 살펴보는 ${topic}`;
        paragraphs = [
          `❶ 우리 주변의 사회와 자연은 여러 요소가 서로 연결되어 끊임없이 변화하고 있습니다. ${subjName} '${areaName}' 단원에서 공부하는 '${topic}'도 낱말 뜻만 외워서는 깊이 이해하기 어렵습니다. 겉으로 보이는 모습 뒤에 숨어 있는 '${concept1}'과(와) '${concept2}'이라는 두 가지 핵심 개념으로 살펴볼 때 전체 원리가 또렷하게 보입니다.`,
          `❷ 먼저 '${topic}'을(를) 이루는 중요한 요소인 '${k1}'과(와) '${k2}'의 관계를 알아봅시다. 두 요소는 따로 떨어져 있는 것처럼 보이지만, 실제로는 한쪽이 바뀌면 다른 쪽도 함께 영향을 받는 긴밀한 관계에 있습니다. 여러 조사 기록과 관찰 자료를 살펴보면 '${k1}'의 조건이 달라질 때 '${k2}'의 모습도 이어서 바뀌며 새로운 '${concept1}'의 흐름이 나타난다는 사실을 확인할 수 있습니다.`,
          `❸ 이러한 변화는 우리 생활과 공동체의 '${k3}'에도 큰 영향을 미칩니다. 기본 원리인 '${concept1}'이(가) 잘 지켜질 때는 전체가 고르게 '${concept2}'을(를) 이루지만, 어느 한쪽이 지나치게 기울거나 끊어지면 예상하지 못한 문제나 갈등이 생기기 쉽습니다. 이는 교실 속 작은 약속부터 자연과 사회의 큰 문제까지 널리 적용되는 원리입니다.`,
          `❹ 따라서 '${topic}'과(와) 관련된 내용을 제대로 알아보려면 ${state.track === 'B' ? '교과서와 여러 조사·통계 자료' : `학교도서관(KDC ${mainKdc.code} ${mainKdc.name})의 주제 도서와 믿을 만한 통계 자료`}를 함께 비교해 보아야 합니다. 특히 글 속에 담긴 확인할 수 있는 '사실'과 글쓴이의 생각인 '의견'을 정확히 구분하고, 자료의 출처가 분명한지 스스로 점검하는 태도가 중요합니다.`,
          `❺ 이처럼 여러 자료를 비교하고 정리하면 "${frame.generalization}"라는 핵심 원리에 도달할 수 있습니다. 오늘 배운 내용을 머릿속에만 두지 않고, 우리 학교와 지역의 실제 문제를 해결하는 데 스스로 실천해 보는 태도가 필요하다고 생각합니다.`,
        ];
      }
      factSentences = [
        `'${k1}'과(와) '${k2}'은(는) 한쪽이 바뀌면 다른 쪽도 함께 영향을 받는 밀접한 관계에 있습니다.`,
        `여러 조사 기록과 통계 자료를 비교해 보면 '${concept1}'에 따라 '${concept2}'의 모습이 달라진다는 사실을 확인할 수 있습니다.`,
      ];
      opinionSentences = [
        `자료를 읽을 때는 사실과 의견을 구분하고 출처가 믿을 만한지 스스로 점검하는 태도가 중요합니다.`,
        `오늘 배운 원리를 우리 학교와 지역의 실제 문제를 해결하는 데 스스로 실천해 보는 태도가 필요하다고 생각합니다.`,
      ];
    } else {
      if (genre === 'fiction') {
        title = `[문학 · 이야기] '${topic}' 탐구 발표회 날에 생긴 일`;
        paragraphs = [
          `❶ 졸업반이 된 6학년 유진이와 민호는 ${subjName} '${areaName}' 단원 탐구 과제로 '${topic}'을(를) 선택했다. 처음에는 서로 의견이 엇갈렸지만, 두 친구는 '${concept1}'과(와) '${concept2}'이라는 기준을 세워 다양한 자료를 찾아보기로 약속했다.`,
          `❷ 학교도서관(KDC ${mainKdc.code} ${mainKdc.name})에서 관련 책과 기사, 통계 자료를 나란히 펼쳐 놓자 놀라운 연결이 보이기 시작했다. '${k1}'의 작은 변화가 '${k2}'을(를) 거쳐 전체 '${concept1}'의 흐름을 바꾼다는 사실이 여러 사례에서 공통으로 드러났기 때문이다.`,
          `❸ 유진이는 서로 다른 시대의 사례를 비교하다가 '${k3}'의 중요성을 깨달았다. "민호야, 똑같은 상황에서도 사람들이 어떤 기준을 세워 선택하느냐에 따라 '${concept2}'의 결과가 완전히 달라져!"`,
          `❹ 두 친구는 인터넷에서 찾은 자료 가운데 출처가 불분명한 주장은 걸러 내고, 공공 기관 자료와 책에서 확인한 정확한 사실만 근거로 남겼다.`,
          `❺ 발표 시간, 유진이와 민호는 "${frame.generalization}"라는 핵심 원리를 자신 있게 설명했다. 친구들은 두 사람의 근거 있는 발표에 큰 박수를 보냈다.`,
          `❻ 발표를 마친 두 친구는 교실에서 배운 '${topic}'의 가치를 일상 속 작은 선택에서도 실천하겠다고 다짐하며 웃었다.`,
        ];
      } else if (genre === 'news') {
        title = `[뉴스기사 · 인터뷰] "${topic}" 심층 기획 — 현장에서 답을 찾다`;
        paragraphs = [
          `❶ 【특집 취재=어린이 기자단】 최근 우리 사회와 학교 현장에서 '${topic}'에 대한 관심이 어느 때보다 높다. 6학년 탐구팀은 ${subjName} '${areaName}' 단원과 연계하여 다양한 자료를 교차 검증하는 기획 취재를 진행했다.`,
          `❷ 조사 결과, '${topic}'은(는) 단편적인 사건이 아니라 '${k1}'과(와) '${k2}'이(가) 맞물려 작동하는 복합적 현상으로 확인되었다. 특히 '${k1}'의 조건 변화는 곧바로 '${concept1}'의 구조에 영향을 미치는 것으로 나타났다.`,
          `❸ 지역 사례와 통계 자료를 함께 분석한 결과, '${k3}' 요소를 함께 고려한 공동체는 바람직한 '${concept2}'을(를) 유지한 반면, 그렇지 못한 경우 갈등과 불편이 커졌다.`,
          `❹ 본지와 인터뷰한 분야 전문가는 "정보가 넘쳐나는 시대일수록 누가 언제 어떤 근거로 만든 자료인지 따져 보고, 사실과 의견을 엄격히 구분하는 태도가 핵심 역량"이라고 강조했다.`,
          `❺ 취재에 참여한 학생들은 여러 출처의 근거를 종합해 "${frame.generalization}"라는 결론을 도출하고 학급 신문에 실었다.`,
          `❻ 이번 취재는 교실 속 배움이 우리 마을과 사회의 문제를 합리적으로 해결하는 시민 역량으로 이어질 수 있음을 보여 주는 뜻깊은 사례로 평가된다.`,
        ];
      } else if (genre === 'argument') {
        title = `[비문학 · 주장과 근거] '${topic}'을(를) 바르게 이해하고 책임 있게 실천합시다`;
        paragraphs = [
          `❶ 빠르게 변하는 오늘날의 사회에서 '${topic}'은(는) 우리 모두의 삶과 직결된 중요한 과제이다. 저는 우리가 '${concept1}'과(와) '${concept2}'의 원리를 객관적 근거로 이해하고, 책임감 있는 실천에 나서야 한다고 주장한다.`,
          `❷ 첫째, '${k1}'과(와) '${k2}'은(는) 서로 영향을 주고받으며 전체 '${concept1}'을(를) 떠받치고 있기 때문이다. 국내외 조사 기록을 살펴보면 한쪽의 원칙이 무너질 때 연쇄적인 문제가 뒤따른다는 사실이 분명히 드러난다.`,
          `❸ 둘째, '${k3}'을(를) 고려한 합리적 선택이 지속가능한 '${concept2}'을(를) 보장하기 때문이다. 단기적 편리함만 앞세운 결정은 결국 더 큰 사회적 비용과 갈등을 초래한다.`,
          `❹ 물론 다양한 이해관계와 반론도 존재한다. 그렇기 때문에 우리는 학교도서관(KDC ${mainKdc.code} ${mainKdc.name})의 검증된 도서와 공신력 있는 통계를 교차 확인하며, 출처가 불분명한 정보에 휘둘리지 않아야 한다.`,
          `❺ 여러 근거를 종합해 볼 때 "${frame.generalization}"라는 원리는 오늘날 우리가 지켜야 할 분명한 기준이 된다.`,
          `❻ 아는 것을 행동으로 옮기는 용기가 공동체를 바꾼다. 우리 모두가 '${topic}'의 가치를 일상에서 실천하는 성숙한 어린이 시민으로 성장해야 한다.`,
        ];
      } else if (genre === 'compare') {
        title = `[비문학 · 비교와 대조] '${k1}'·'${k2}'·'${k3}' 비교로 알아보는 ${topic}`;
        paragraphs = [
          `❶ ${subjName} '${areaName}' 단원의 핵심 주제인 '${topic}'은(는) 한 가지 측면만 보아서는 전체 그림을 파악하기 어렵다. 핵심 요소인 '${k1}', '${k2}', 그리고 '${k3}'을(를) 기준에 따라 비교·대조할 때 숨어 있던 원리가 선명하게 드러난다.`,
          `❷ 먼저 세 요소의 공통점을 살펴보자. 이들은 모두 '${concept1}'이라는 큰 틀 안에서 서로 연결되어 움직이며, 변화가 발생할 때 공동체의 '${concept2}' 수준에 직접적인 영향을 미친다.`,
          `❸ 반면 역할과 작동 방식에서는 뚜렷한 차이가 나타난다. '${k1}'은(는) 현상을 이끄는 기본 조건으로 작용하고, '${k2}'은(는) 상호작용의 과정을 매개하며, '${k3}'은(는) 실제 생활 현장에서 드러나는 결과와 선택 기준을 보여 준다.`,
          `❹ 서로 다른 시대와 지역의 자료(KDC ${mainKdc.code} ${mainKdc.name})를 표로 나란히 비교해 보면, 같은 조건에서도 어떤 기준을 우선했는지에 따라 결과가 크게 갈렸음을 객관적 사실로 확인할 수 있다.`,
          `❺ 이처럼 공통점과 차이점을 체계적으로 정리하고 자료의 출처를 검증하면 "${frame.generalization}"라는 일반화 원리에 도달할 수 있다.`,
          `❻ 앞으로 복잡한 주제를 만날 때도 여러 관점과 자료를 공정하게 비교하며 스스로 판단하는 비판적 탐구 습관을 길러야 한다고 생각한다.`,
        ];
      } else if (genre === 'cause') {
        title = `[비문학 · 원인과 결과] '${topic}'의 인과 사슬과 해결 방향`;
        paragraphs = [
          `❶ 우리 사회와 자연에서 나타나는 '${topic}' 현상은 결코 우연히 발생하지 않는다. ${subjName} '${areaName}' 단원에서 탐구하듯, 모든 현상에는 복합적인 원인과 그에 따라 이어지는 연쇄적 결과가 얽혀 있다.`,
          `❷ 가장 근본적인 원인은 '${k1}'의 변화에서 시작된다. '${k1}'의 균형이나 조건이 바뀌면 밀접하게 연결된 '${k2}'이(가) 즉시 영향을 받아 전체 '${concept1}'의 흐름이 달라진다.`,
          `❸ 이어서 이러한 변화는 우리 생활의 '${k3}' 영역으로 확산되어 뚜렷한 '${concept2}'의 결과로 나타난다. 여러 조사 자료와 통계에서도 동일한 인과관계가 반복적으로 입증된다.`,
          `❹ 따라서 문제를 근본적으로 해결하려면 드러난 결과만 임시로 덮기보다, 학교도서관(KDC ${mainKdc.code} ${mainKdc.name})의 다양한 자료와 객관적 근거를 교차 검토해 핵심 원인을 정확히 짚어 내야 한다.`,
          `❺ 원인과 결과의 연결 고리를 구조적으로 이해할 때 "${frame.generalization}"라는 원리가 명확해지며, 앞으로 다가올 변화도 합리적으로 예측할 수 있다.`,
          `❻ 우리는 일상 속 작은 선택이 어떤 결과로 이어질지 끝까지 살피며 '${topic}'의 문제를 지혜롭게 해결하는 태도를 가져야 한다.`,
        ];
      } else {
        title = `[비문학 · 설명문] '${concept1}'과(와) '${concept2}'의 눈으로 바라본 ${topic}`;
        paragraphs = [
          `❶ 오늘날 우리가 살아가는 세상은 여러 분야가 서로 얽혀 빠르게 변하고 있습니다. 그래서 주변에서 일어나는 일들은 한 가지 이유나 단편적인 정보만으로는 온전히 설명하기 어렵습니다. ${subjName} '${areaName}' 단원의 중심 주제인 '${topic}' 역시 겉으로 드러난 현상만 보는 데 그치지 않고, 핵심 개념인 '${concept1}'과(와) '${concept2}'의 연결 관계를 함께 살펴보아야 바르게 이해할 수 있습니다.`,
          `❷ 먼저 '${topic}'을(를) 이루는 핵심 요소인 '${k1}'과(와) '${k2}'이(가) 어떻게 이어져 있는지 살펴봅시다. 두 요소는 각각 따로 움직이는 것이 아니라 서로 영향을 주고받으며 전체를 함께 이루어 갑니다. 여러 조사 자료와 실제 기록을 비교해 보면, '${k1}'의 조건이 바뀔 때 '${k2}'의 모습과 역할도 함께 달라지면서 전체적인 '${concept1}'의 흐름이 결정된다는 사실을 분명히 알 수 있습니다.`,
          `❸ 여기에 '${k3}'까지 더해지면 우리 생활에 나타나는 변화는 더욱 커집니다. 서로 다른 시대나 지역의 사례를 나란히 비교해 보면, 비슷한 '${k1}'의 변화를 겪더라도 사람들이 어떤 기준을 세우고 선택하느냐에 따라 바람직한 '${concept2}'(으)로 이어지기도 하고, 반대로 불편함이나 갈등이 커지기도 합니다. 즉, 좋은 결과를 만들려면 여러 요소가 고르게 조화를 이루도록 살피는 노력이 꼭 필요합니다.`,
          `❹ 한편 '${topic}'에 대해서는 사람마다 서로 다른 의견과 입장이 나뉘기도 합니다. 당장 빠르고 편한 방법만 앞세우면 중요한 '${concept1}'의 원칙을 놓쳐 나중에 더 큰 문제가 생길 수 있습니다. 그래서 우리는 ${state.track === 'B' ? '서로 다른 관점이 담긴 여러 자료와 객관적 근거' : `학교도서관(KDC ${mainKdc.code} ${mainKdc.name})의 주제 도서와 공공 기관의 신뢰할 만한 자료`}를 함께 찾아 비교하고, 누가 언제 왜 만들었는지 꼼꼼히 확인하며 읽어야 합니다.`,
          `❺ 이렇게 여러 사례의 사실을 모으고 근거를 따져 정리해 보면 "${frame.generalization}"라는 핵심 원리를 스스로 찾아낼 수 있습니다. 이 원리는 오늘 배운 단원뿐 아니라 앞으로 새로운 문제 상황을 만났을 때도 판단의 기준이 되어 줍니다.`,
          `❻ 진짜 배움은 교실에서 찾은 원리를 우리 생활 속에 직접 적용해 볼 때 완성됩니다. 우리 모두가 '${topic}'에 담긴 '${concept1}'과(와) '${concept2}'의 가치를 깊이 이해하고, 학급과 지역사회의 문제를 함께 해결하는 책임감 있는 어린이 시민으로 자라나야 한다고 생각합니다.`,
        ];
      }
      factSentences = [
        `'${k1}'과(와) '${k2}'은(는) 서로 영향을 주고받으며 전체를 함께 이루어 가는 관계에 있습니다.`,
        `서로 다른 시대와 지역의 사례를 비교해 보면 어떤 기준을 선택하느냐에 따라 '${concept2}'의 결과가 달라진다는 사실을 알 수 있습니다.`,
      ];
      opinionSentences = [
        `자료를 읽을 때는 사실과 의견을 구분하고 누가 언제 왜 만들었는지 꼼꼼히 확인하며 읽어야 합니다.`,
        `우리 모두가 배운 원리를 바탕으로 학급과 지역사회의 문제를 함께 해결하는 책임감 있는 어린이 시민으로 자라나야 한다고 생각합니다.`,
      ];
    }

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

    if (global.ReadingCorpus && typeof global.ReadingCorpus.buildDomainReadingPassage === 'function') {
      const domainPassage = global.ReadingCorpus.buildDomainReadingPassage(kb, state, genre);
      if (domainPassage && Array.isArray(domainPassage.paragraphs) && domainPassage.paragraphs.length) {
        finalTitle = domainPassage.title || finalTitle;
        finalParagraphs = domainPassage.paragraphs;
        if (Array.isArray(domainPassage.vocab) && domainPassage.vocab.length) finalVocab = domainPassage.vocab;
        if (Array.isArray(domainPassage.factSentences) && domainPassage.factSentences.length) finalFacts = domainPassage.factSentences;
        if (Array.isArray(domainPassage.opinionSentences) && domainPassage.opinionSentences.length) finalOpinions = domainPassage.opinionSentences;
        if (domainPassage.questions && domainPassage.questions.factual) finalQuestions = domainPassage.questions;
      }
    }

    const genreObj = TEXT_GENRES.find(g => g.id === genre) || TEXT_GENRES[0];
    return {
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
    const area = subj && state.areaId ? subj.areas.find(a => a.id === state.areaId) : (subj ? subj.areas[0] : null);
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

    if (state.customText && state.customText.trim().length > 20) {
      const rawParas = state.customText.trim().split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
      const sents = sentences(state.customText);
      const customKw = keywords(state.customText, 6, [topic, concept1, concept2, k1, k2]);
      const facts = sents.filter(s => /(이다|있다|된다|나타난다|이루어진다|포함한다|사용한다|나뉜다|밝혀졌다)/.test(s)).slice(0, 2);
      const opinions = sents.filter(s => /(해야 한다|중요하다|생각한다|바람직하다|필요하다|좋다|아름답다|소중하다)/.test(s)).slice(0, 2);
      const finalParas = rawParas.length ? rawParas : [state.customText.trim()];
      const genreLabel = genreList.map(id => (TEXT_GENRES.find(g => g.id === id) || TEXT_GENRES[0]).name).join(' + ');
      return {
        isCustom: true,
        grade,
        title: state.customTextTitle || `[탐구 읽기 자료] ${topic}`,
        subtitle: `${grade}학년 · ${subjName} (${areaName}) 맞춤 읽기 자료`,
        genre: primaryGenre,
        genres: genreList,
        genreName: genreLabel,
        gradeBand: band,
        paragraphs: finalParas,
        passages: [{ label: '직접 입력 자료', genre: primaryGenre, genreName: genreLabel, title: state.customTextTitle || topic, paragraphs: finalParas }],
        stats: computeReadingTextStats(finalParas, grade),
        vocab: buildVocabList(customKw, topic, concept1, concept2, grade),
        factSentences: facts.length ? facts : [sents[0] || `${josa(topic, '은')} 여러 요소가 연결되어 나타나는 현상이다.`, sents[1] || `${josa(k1, '은')} 구체적인 사례를 통해 관찰할 수 있다.`],
        opinionSentences: opinions.length ? opinions : [`우리는 ${josa(topic, '을')} 더욱 소중하게 여기고 바르게 실천해야 한다.`, `${josa(concept1, '을')} 지키는 일은 우리 모두에게 가장 중요한 과제라고 생각한다.`],
        source: {
          kdcCode: mainKdc.code,
          kdcName: mainKdc.name,
          kdcSub: mainKdc.sub || '',
          searchQuery: topic,
        },
        questions: {
          factual: `글에서 설명하는 '${topic}'의 핵심 특징이나 주요 내용은 무엇인가요?`,
          inferential: `글의 내용을 바탕으로 볼 때, '${concept1}'과(와) '${concept2}'은(는) 어떤 관계가 있나요?`,
          critical: `글쓴이의 생각에 동의하나요? 오늘 읽은 내용을 우리 생활에 어떻게 적용할 수 있을지 써 보세요.`,
        },
        keywords: customKw.length ? customKw : [topic, concept1, concept2, k1],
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
    const combinedGenreName = builtPassages.map(p => p.genreName).join(' + ');
    const finalTitle = builtPassages.length >= 2
      ? `[비교 읽기 자료 ${builtPassages.length}종] ${topic}`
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
    const area = subj && state.areaId ? subj.areas.find(a => a.id === state.areaId) : (subj ? subj.areas[0] : null);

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
    const sIntro = strats[0];
    const sDev1 = strats[0];
    const sDev2 = stratCount >= 2 ? strats[1] : strats[0];
    const sWrap = stratCount >= 3 ? strats[2] : (stratCount === 2 ? strats[1] : strats[0]);

    const wsLabel = strat => {
      const idx = Math.max(0, strats.findIndex(x => x && strat && x.id === strat.id));
      const numCircle = ['①', '②', '③'][idx] || `${idx + 1}`;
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
            `• 【${sDev1.name}】 활동으로 읽기 자료와 도서관 책에서 중요한 내용을 찾아 기록하도록 안내한다.`,
            `• 발문: "${sDev1.prompts[0] || '자료에서 가장 중요한 내용은 어디에 있나요?'}"`,
          ],
          studentActivity: [
            isLowGrade
              ? `• 읽기 자료(「${readingText.title}」)와 그림책을 함께 살펴보며 중요한 말이나 장면을 찾는다.`
              : `• 수업용 읽기 자료(「${readingText.title}」)와 도서관 주제 도서를 읽으며 핵심 사실에 표시한다.`,
            `• ${sDev1.act}`,
          ],
          materials: [`수업용 읽기 자료`, isLowGrade ? `주제 그림책·어린이 책 꾸러미` : `KDC ${kdcList[0].code} 주제 도서 꾸러미`, wsLabel(sDev1)],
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
            materials: [wsLabel(st), p.no === 3 ? `읽기 자료「${readingText.title}」` : `개념 카드·생각 기록판`],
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
              `• 【${sDev1.name}】 활동으로 글 속의 구체적인 사례와 사실 근거를 찾도록 안내한다.`,
              `• 발문: "${sDev1.prompts[0] || readingText.questions.factual}"`,
            ],
            studentActivity: [
              `• 읽기 자료를 천천히 읽으며 '${kList.slice(0, 2).join(', ')}' 관련 중요한 사실에 표시한다.`,
              `• ${sDev1.act}`,
            ],
            materials: [`수업용 읽기 자료「${readingText.title}」`, wsLabel(sDev1)],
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
            ? [`그림책·주제 책 서가`, `수업용 읽기 자료`, wsLabel(sDev1)]
            : [`KDC 주제 분류표 안내판`, `KDC ${kdcList[0].code}번대 서가 도서`, `수업용 읽기 자료`, wsLabel(sDev1)],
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
      competencies: track === 'C'
        ? kb.library.competencies
        : (subj ? subj.competencies.map(c => c.name) : []),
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
    generateReadingText,
    generateLessonPlan,
    resolveStrategies,
  };
})(window);
