/* =====================================================================
 *  온톨로지 기반 지능형 추천 엔진 (recommender.js)
 *  - Track A(협력) / Track B(교과단독) / Track C(사서단독) 맞춤 추천
 *  - 도서관과 정보생활 성취기준 매핑 (guide.md 3.2절 SPARQL 규칙 반영)
 *  - 한국십진분류법(KDC) 10류 및 세부 분류 자동 추천
 *  - 수행동사·학년군·트랙·장르 가중치 기반 다중 전략 추천
 *  - 핵심 개념·탐구 질문(사실/개념/논쟁)·일반화 문장 자동 제안
 * ===================================================================== */
(function (global) {
  'use strict';
  const { josa, uniq } = global.Util;
  const { gradeBandOf } = global.Ontology;

  /* ---------------- KDC 한국십진분류표 추천 사전 ---------------- */
  const KDC_TABLE = [
    { code: '000', name: '총류', sub: '010 도서관·책 / 030 백과사전 / 070 신문·언론', keywords: ['도서관', '정보', '백과사전', '미디어', '매체', '뉴스', '신문', '저작권', '컴퓨터', '코딩', '디지털', '인공지능', '데이터', '검색', '분류번호'] },
    { code: '100', name: '철학', sub: '110 형이상학 / 180 심리학 / 190 윤리학·도덕', keywords: ['도덕', '윤리', '자아', '정직', '배려', '존중', '생명존중', '행복', '마음', '감정', '우정', '양심', '예절', '성찰', '자신'] },
    { code: '200', name: '종교', sub: '210 비교종교 / 220 불교 / 230 기독교', keywords: ['종교', '신화', '전통문화', '명상', '초월'] },
    { code: '300', name: '사회과학', sub: '320 경제 / 330 사회 / 340 정치 / 360 법 / 370 교육 / 380 풍속·민속', keywords: ['사회', '민주주의', '인권', '법', '경제', '시장', '소비', '무역', '고장', '지역', '마을', '공동체', '환경문제', '지속가능', '지구촌', '다문화', '평화', '갈등', '교통', '직업', '진로'] },
    { code: '400', name: '자연과학', sub: '410 수학 / 420 물리 / 430 화학 / 450 지구과학 / 470 생명과학 / 480 식물 / 490 동물', keywords: ['과학', '수학', '수', '도형', '측정', '규칙', '그래프', '운동', '에너지', '힘', '빛', '소리', '열', '전기', '물질', '기체', '액체', '용해', '생명', '식물', '동물', '생태계', '먹이사슬', '지구', '우주', '날씨', '기후', '화석', '태양계', '계절'] },
    { code: '500', name: '기술과학', sub: '510 의학·건강 / 520 농업 / 530 공학 / 550 기계 / 590 가정학·의식주', keywords: ['실과', '건강', '안전', '영양', '음식', '요리', '의복', '주거', '발명', '메이킹', '로봇', '기술', '수송', '재활용', '자원', '농업', '식량'] },
    { code: '600', name: '예술', sub: '600 예술 / 650 회화·미술 / 670 음악 / 690 체육·오락·스포츠', keywords: ['미술', '음악', '체육', '예술', '그림', '조형', '색채', '디자인', '감상', '노래', '악기', '리듬', '가락', '국악', '운동', '스포츠', '게임', '표현', '무용', '체력'] },
    { code: '700', name: '언어', sub: '710 한국어 / 740 영어 / 700 언어일반', keywords: ['국어', '영어', '언어', '한글', '문법', '낱말', '어휘', '속담', '관용어', '대화', '발표', '토론', '외국어'] },
    { code: '800', name: '문학', sub: '810 한국문학 / 840 영미문학 / 동시·동화·소설·극·수필', keywords: ['문학', '이야기', '동화', '동시', '시', '소설', '희곡', '수필', '그림책', '인물', '배경', '사건', '상상'] },
    { code: '900', name: '역사', sub: '900 역사 / 911 한국사 / 980 지리 / 990 위인·전기', keywords: ['역사', '문화유산', '옛날', '고조선', '삼국', '고려', '조선', '독립운동', '인물', '위인', '지리', '지도', '국토', '세계 여러 나라'] },
  ];

  // 교과별 기본 KDC 매핑
  const SUBJECT_DEFAULT_KDC = {
    korean: ['800', '700'],
    math: ['400'],
    social: ['300', '900'],
    science: ['400', '500'],
    moral: ['100', '300'],
    practical: ['500', '000'],
    pe: ['600', '500'],
    music: ['600'],
    art: ['600'],
    english: ['700', '800'],
    integrated: ['300', '400', '800'],
  };

  /** 주제·교과·영역 기반 KDC 분류 추천 */
  function recommendKDC(subjectKey, areaName, topicText) {
    const query = `${areaName || ''} ${topicText || ''}`;
    const scored = KDC_TABLE.map(item => {
      let score = 0;
      if ((SUBJECT_DEFAULT_KDC[subjectKey] || []).includes(item.code)) score += 3;
      item.keywords.forEach(kw => {
        if (query.includes(kw)) score += 4;
      });
      return { ...item, score };
    }).sort((a, b) => b.score - a.score);
    return scored.slice(0, 3);
  }

  /* ---------------- 2022 개정 초등 11개 교과 영역별 성취기준 데이터베이스 및 추천 엔진 ---------------- */
  /* 성취기준은 data/standards-2022.js 의 원문 목록에서만 가져온다. 코드·문장을 조합하거나 생성하지 않는다. */
  function topicTerms(str) {
    return String(str || '')
      .split(/[\s,·⋅.()/'"?!:~\-]+/)
      .map(w => w.replace(/(에서|으로|하기|하는|한|의|을|를|은|는|이|가|와|과|에|로|도)$/, ''))
      .filter(w => w.length >= 2 && !/^(우리|방법|이해|탐구|활동|알기|여러|가지|다양)$/.test(w));
  }

  /**
   * 선택한 학년군·교과·영역의 2022 개정 교과 성취기준 목록.
   * 주제·지식요소와 겹치는 낱말이 있을 때만 가장 많이 겹치는 항목 1개를 추천으로 표시한다.
   * 겹치는 낱말이 하나도 없으면 isRecommended를 모두 false로 둔다.
   */
  function recommendSubjectStandards(kb, grade, subject, area, topic, knowledge, skills) {
    if (!subject) return [];
    const band = gradeBandOf(+grade || 4);
    const curArea = area || (subject.areas && subject.areas[0]);
    if (!curArea) return [];

    const rows = (global.STANDARDS_2022 || []).filter(r =>
      r[3] === subject.key && r[4] === curArea.id && r[2] === band);
    const tTerms = topicTerms(topic);
    const kTerms = topicTerms((knowledge || []).join(' '));

    const built = rows.map((r, idx) => {
      const [code, text] = r;
      const linkedK = (curArea.knowledge || []).filter(k => topicTerms(k).some(w => text.includes(w))).slice(0, 2);
      const linkedS = [(curArea.skills || [])[idx % ((curArea.skills || []).length || 1)]].filter(Boolean);
      let topicScore = 0;
      let knowledgeScore = 0;
      tTerms.forEach(w => { if (text.includes(w)) topicScore += 30; });
      kTerms.forEach(w => { if (text.includes(w)) knowledgeScore += 10; });
      // 주제가 입력된 경우에는 주제 겹침을 우선하고, 주제가 비어 있을 때만 지식요소 겹침을 점수로 본다.
      const score = tTerms.length ? (topicScore > 0 ? topicScore + knowledgeScore : 0) : knowledgeScore;
      return {
        id: `SubjStd_${subject.key}_${code}`,
        code: `[${code}]`,
        rawCode: code,
        text,
        desc: `${curArea.name} 영역 · ${band}학년군 성취기준`,
        band,
        areaId: curArea.id,
        areaName: curArea.name,
        subjectKey: subject.key,
        subjectName: subject.name,
        linkedKnowledge: linkedK,
        linkedSkills: linkedS,
        score,
        isRecommended: false,
        reviewed: false,
        source: 'data/standards-2022.js (2022 개정 교육과정 성취기준 · 제출 전 원문 대조 필요)',
        reviewedAt: null,
      };
    });

    if (built.length) {
      let best = 0;
      built.forEach((it, i) => { if (it.score > built[best].score) best = i; });
      if (built[best].score > 0) {
        built[best].isRecommended = true;
      }
    }
    return built;
  }

  /**
   * 2단계 성취기준 전체 영역 검색 (data/standards-2022.js 전용 조회)
   * 낱말이나 코드(예: 자석, 4과09)로 현재 교과·학년군의 모든 영역을 검색한다.
   */
  function searchSubjectStandards(kb, grade, subject, query) {
    if (!subject) return [];
    const rawQ = String(query || '').trim();
    if (!rawQ) return [];
    const band = gradeBandOf(+grade || 4);
    const normQ = rawQ.toLowerCase().replace(/[\[\]\s]+/g, '');
    const tokens = rawQ.toLowerCase().split(/\s+/).filter(Boolean);
    const areaMap = {};
    (subject.areas || []).forEach(a => { areaMap[a.id] = a.name; });

    const rows = (global.STANDARDS_2022 || []).filter(r => r[3] === subject.key && r[2] === band);
    const results = [];
    rows.forEach(r => {
      const [code, text, , subjKey, areaId] = r;
      const areaName = areaMap[areaId] || areaId;
      const codeLower = String(code).toLowerCase();
      const hay = `${codeLower} [${codeLower}] ${String(text).toLowerCase()} ${String(areaName).toLowerCase()}`;
      const codeHit = codeLower.includes(normQ);
      const exactHit = hay.includes(rawQ.toLowerCase());
      const allTokensHit = tokens.length > 0 && tokens.every(t => hay.includes(t.replace(/[\[\]]/g, '')));
      if (codeHit || exactHit || allTokensHit) {
        results.push({
          id: `SubjStd_${subjKey}_${code}`,
          code: `[${code}]`,
          rawCode: code,
          text,
          band,
          areaId,
          areaName,
          subjectKey: subjKey,
          subjectName: subject.name,
          score: codeHit ? 100 : (exactHit ? 50 : 20),
          reviewed: false,
          source: 'data/standards-2022.js (2022 개정 교육과정 성취기준 · 제출 전 원문 대조 필요)',
          reviewedAt: null,
        });
      }
    });
    return results.sort((a, b) => b.score - a.score || a.rawCode.localeCompare(b.rawCode));
  }

  /**
   * 입력한 수업 주제가 현재 선택한 영역보다 다른 영역의 성취기준과 더 많이 겹칠 때
   * 영역 전환을 제안한다(자동 변경하지 않음).
   */
  function suggestBetterAreaForTopic(kb, grade, subject, currentAreaId, topic) {
    if (!subject || !Array.isArray(subject.areas) || subject.areas.length < 2) return null;
    const rawTopic = String(topic || '').trim();
    if (rawTopic.length < 2) return null;
    const band = gradeBandOf(+grade || 4);
    const terms = topicTerms(rawTopic);
    if (!terms.length) return null;

    const rows = (global.STANDARDS_2022 || []).filter(r => r[3] === subject.key && r[2] === band);
    const scoresByArea = {};
    subject.areas.forEach(a => {
      scoresByArea[a.id] = { area: a, score: 0, matchedTerms: [], topStd: null, topStdScore: 0 };
    });

    rows.forEach(r => {
      const [code, text, , , areaId] = r;
      const bucket = scoresByArea[areaId];
      if (!bucket) return;
      let sScore = 0;
      terms.forEach(t => {
        if (text.includes(t)) {
          sScore += 10;
          if (!bucket.matchedTerms.includes(t)) bucket.matchedTerms.push(t);
        }
      });
      if (sScore > 0) {
        bucket.score += sScore;
        if (sScore > bucket.topStdScore) {
          bucket.topStdScore = sScore;
          bucket.topStd = { code: `[${code}]`, text };
        }
      }
    });

    // 영역명 자체와도 겹치는지 보조 가점(성취기준 매칭이 있을 때만 또는 동점 해소용)
    subject.areas.forEach(a => {
      const bucket = scoresByArea[a.id];
      terms.forEach(t => {
        if (a.name.includes(t)) {
          bucket.score += 4;
          if (!bucket.matchedTerms.includes(t)) bucket.matchedTerms.push(t);
        }
      });
    });

    const curBucket = scoresByArea[currentAreaId] || { score: 0 };
    let best = null;
    Object.values(scoresByArea).forEach(b => {
      if (b.area.id === currentAreaId) return;
      if (b.score > 0 && b.score > curBucket.score) {
        if (!best || b.score > best.score) best = b;
      }
    });

    if (!best) return null;
    return {
      areaId: best.area.id,
      areaName: best.area.name,
      score: best.score,
      currentScore: curBucket.score,
      matchedTerms: best.matchedTerms,
      topStdCode: best.topStd ? best.topStd.code : '',
      topStdText: best.topStd ? best.topStd.text : '',
    };
  }

  /* ---------------- 도서관과 정보생활 성취기준 추천 ---------------- */
  const LIB_AREA_WEIGHTS = {
    // 교과 수행동사/키워드 → 도서관 성취기준 영역 가중치
    InfoAwareness: ['탐색', '질문', '호기심', '계획', '인식', '생각', '설계', '궁금'],
    InfoSeeking: ['조사', '수집', '검색', '찾기', '비교', '선택', '평가', '신뢰', '매체', '자료'],
    InfoAnalysis: ['분석', '조직', '정리', '분류', '요약', '표현', '제작', '쓰기', '발표', '출처', '저작권'],
    ReadingCulture: ['읽기', '감상', '문학', '이야기', '소통', '성찰', '나누기', '공감', '태도'],
  };

  /**
   * 학년군 + 교과 맥락에 맞는 도서관과 정보생활 성취기준 추천
   * guide.md 3.2절의 학년군 필터링 및 협력수업 키워드 가중치 규칙 구현
   */
  function recommendLibraryStandards(kb, grade, subject, area, topic, skills) {
    const band = gradeBandOf(grade || 4);
    const candidates = (kb.library.standards || []).filter(s => s.band === band);
    const contextStr = [
      subject ? subject.name : '',
      area ? area.name : '',
      topic || '',
      ...(skills || []),
      ...(area ? area.skills : []),
    ].join(' ');

    const scored = candidates.map(std => {
      let score = 10;
      // 영역 키워드 매칭
      Object.entries(LIB_AREA_WEIGHTS).forEach(([areaKey, words]) => {
        if (std.areaId.includes(areaKey)) {
          words.forEach(w => { if (contextStr.includes(w)) score += 4; });
        }
      });
      // 성취기준 본문 키워드 직접 매칭
      ['질문', '검색', '분류', '사실', '의견', '출처', '저작권', '비교', '그래픽', '산출물', '성찰', '그림책', '이야기책'].forEach(w => {
        if (contextStr.includes(w) && (std.text.includes(w) || std.desc.includes(w))) score += 5;
      });
      return { ...std, score, isRecommended: false };
    });

    if (scored.length) {
      let bestIdx = 0;
      let bestScore = -1;
      scored.forEach((item, i) => {
        if (item.score > bestScore) {
          bestScore = item.score;
          bestIdx = i;
        }
      });
      scored[bestIdx].isRecommended = true;
      return scored;
    }

    return (kb.library.standards || []).map((s, i) => ({ ...s, isRecommended: i === 0 }));
  }

  /* ---------------- 핵심 개념·탐구 질문·일반화 문장 자동 추천 (초등 눈높이 · 단원 영역별 정밀 매핑) ---------------- */
  const MACRO_CONCEPTS = {
    korean: ['소통', '중심 생각', '근거', '공감', '표현', '관점'],
    math: ['규칙', '관계', '도형', '측정', '자료', '문제 해결'],
    social: ['우리 고장', '생활 모습', '민주주의', '선택', '역사', '함께 살기'],
    science: ['변화', '원인과 결과', '상호작용', '균형', '에너지', '규칙성'],
    moral: ['정직', '배려', '존중', '책임', '공정', '생명 소중함'],
    practical: ['생활 자원', '안전', '발명', '환경 보호', '협력', '디지털 예절'],
    pe: ['건강', '도전', '협동', '규칙', '안전', '표현'],
    music: ['리듬', '어울림', '표현', '감상', '전통', '나눔'],
    art: ['관찰', '표현', '색과 모양', '디자인', '감상', '소통'],
    english: ['인사와 소통', '표현', '생활 낱말', '세계 문화', '존중'],
    integrated: ['우리 학교', '약속', '마을과 이웃', '계절 변화', '자연 사랑', '함께 살기'],
    library: ['책과 도서관', '분류', '정보 찾기', '사실과 의견', '출처와 저작권', '독서'],
  };

  // 11개 교과 45개 전 영역별 맞춤 핵심 개념 렌즈 (각 영역 첫 2개가 기본 추천 쌍)
  const AREA_CONCEPTS = {
    // 1. 국어
    ListeningSpeaking: ['공감', '소통', '경청', '배려', '토의', '설득'],
    Reading: ['중심 생각', '근거', '글의 짜임', '사실과 의견', '추론', '읽기'],
    Writing: ['목적과 독자', '표현', '고쳐쓰기', '출처', '생각 정리', '소통'],
    GrammarLiteracy: ['낱말의 짜임', '바른 표현', '한글의 원리', '언어 예절', '맞춤법'],
    Literature: ['인물의 마음', '이야기 흐름', '상상', '공감', '표현의 아름다움'],
    Media: ['사실과 의견', '정보 판별', '매체 소통', '저작권', '안전한 소통'],
    // 2. 수학
    NumberOperations: ['수의 크기', '계산 원리', '어림하기', '규칙', '문제 해결'],
    GeometryMeasurement: ['도형의 성질', '측정', '공간 감각', '기준', '비교'],
    PatternsRelationships: ['규칙', '대응 관계', '비와 비율', '변화', '예측'],
    DataPossibility: ['자료 정리', '그래프', '평균', '가능성', '근거'],
    // 3. 통합교과 (1~2학년)
    SchoolAndI: ['학교생활', '약속과 안전', '나의 소중함', '친구 배려', '놀이'],
    PeopleAndVillage: ['우리 마을', '이웃과 직업', '공공예절', '도움', '함께 살기'],
    NatureAndSeasons: ['계절 변화', '동식물', '자연 관찰', '생명 사랑', '생활 모습'],
    WorldAndFuture: ['세계 여러 나라', '문화 존중', '미래 상상', '평화', '다양성'],
    // 4. 사회
    LocalPlaceLife: ['우리 고장', '생활 모습', '자연환경', '문화유산', '지역 공동체'],
    SocietyChangeDemocracy: ['민주주의', '참여와 약속', '권리와 책임', '다양성', '대화'],
    EconomyLifeGlobal: ['합리적 선택', '함께 살기', '경제활동', '환경 보호', '세계 협력'],
    HistoryHeritage: ['역사의 흐름', '문화유산', '인물과 선택', '전통', '변화와 계승'],
    // 5. 과학
    MovementEnergy: ['힘과 운동', '에너지', '빛과 소리', '전기', '생활 활용'],
    MatterMatterChange: ['물질의 성질', '상태 변화', '혼합물 분리', '안전', '관찰'],
    LifeEcosystem: ['생태계', '균형', '상호작용', '먹이 그물', '생명 보전'],
    EarthSpace: ['지구와 우주', '자연 변화', '날씨', '규칙성', '안전'],
    ScienceSociety: ['과학과 생활', '지속가능성', '안전', '기술과 사회', '책임'],
    // 6. 도덕
    SelfRelation: ['정직과 성실', '자기 관리', '생명 존중', '감정 조절', '약속'],
    OthersRelation: ['공감과 배려', '우정', '평화적 해결', '예절', '존중'],
    SocietyRelation: ['공정과 규칙', '인권 존중', '다양성', '공동체', '나눔'],
    NatureUniverseRelation: ['자연과 공존', '환경 책임', '평화', '감사', '생명'],
    // 7. 영어
    ReceptiveSkills: ['듣기와 읽기', '단서 찾기', '중심 내용', '소통', '표현'],
    ProductiveSkills: ['말하기와 쓰기', '자기 표현', '상황과 예절', '소통', '도전'],
    SocioCulturalAspects: ['세계 문화', '다양성 존중', '생활 비교', '예절', '소통'],
    // 8. 체육
    HealthMovement: ['건강 습관', '체력 기르기', '바른 자세', '몸과 마음', '실천'],
    ChallengeMovement: ['목표 도전', '끈기', '동작 원리', '자신감', '협력'],
    CompetitionMovement: ['협동', '공정한 규칙', '전략', '배려', '팀워크'],
    ExpressionMovement: ['신체 표현', '리듬', '창의성', '호흡', '감상'],
    SafetyMovement: ['안전 수칙', '위험 예방', '침착한 대처', '생명 보호', '책임'],
    // 9. 음악
    MusicExpression: ['노래와 연주', '어울림', '리듬', '감정 표현', '협동'],
    MusicCreation: ['소리 탐색', '리듬 만들기', '상상', '창작', '공유'],
    MusicAppreciation: ['음악 감상', '국악의 멋', '다양한 문화', '느낌 표현', '형식'],
    MusicEverydayLife: ['생활 속 음악', '관람 예절', '저작권', '나눔', '즐거움'],
    // 10. 미술
    AestheticExperience: ['자세히 관찰', '생활 디자인', '시각 소통', '아름다움', '발견'],
    ArtisticExpression: ['조형 원리', '창의적 표현', '재료 탐색', '새활용', '상상'],
    ArtAppreciation: ['작품 감상', '전통과 현대', '작가의 생각', '전시와 소통', '존중'],
    // 11. 실과 (5~6학년)
    HumanDevelopmentLiving: ['건강한 성장', '가족 배려', '균형 식단', '생활 자립', '소통'],
    LifeResourcesLivingEnvironment: ['자원 관리', '친환경 소비', '정리 정돈', '생활 안전', '실천'],
    TechnologyWorldMaking: ['창의적 발명', '문제 해결', '생명 돌봄', '재료와 도구', '환경'],
    SustainableTechConvergence: ['로봇과 융합', '친환경 기술', '생활 문제 해결', '설계와 제작', '지속가능성'],
    DigitalInformationTechnology: ['문제 해결 순서', '코딩', '인공지능', '정보 윤리', '안전'],
  };

  // 도서관과 정보생활 4대 영역 × 학년군 맞춤 핵심 개념 렌즈
  const LIB_AREA_CONCEPTS = {
    Area_InfoAwareness: {
      '1-2': ['책과 도서관', '궁금한 질문', '약속', '호기심', '책 고르기'],
      '3-4': ['궁금한 질문', '정보 필요', '탐구 계획', '도서관 활용', '호기심'],
      '5-6': ['탐구 질문', '정보 요구', '탐색 계획', '정보원 선택', '문제 해결'],
    },
    Area_InfoSeeking: {
      '1-2': ['책 찾기', '그림책 서가', '차례와 그림', '도서관 이용', '질서'],
      '3-4': ['분류 체계(KDC)', '책 찾기', '검색어', '청구기호', '정보 탐색'],
      '5-6': ['정보 탐색', '신뢰성 판별', '분류 체계(KDC)', '검색 전략', '자료 비교'],
    },
    Area_InfoAnalysis: {
      '1-2': ['중요한 내용', '생각 정리', '표현하기', '책 소개', '약속'],
      '3-4': ['사실과 의견', '정보 정리', '출처 적기', '요약', '표현'],
      '5-6': ['비판적 분석', '출처와 저작권', '정보 종합', '근거', '창의적 표현'],
    },
    Area_ReadingCulture: {
      '1-2': ['책 읽는 즐거움', '느낌 나누기', '상상', '도서관 예절', '독서 습관'],
      '3-4': ['즐거운 독서', '생각 나누기', '공감', '독서 기록', '소통'],
      '5-6': ['독서 문화', '관점 나누기', '성찰', '평생 독서', '소통'],
    },
  };

  // 주제·성취기준 키워드 기반 핵심 개념 세밀 보정 규칙 (교과 범위 제한으로 오매칭 방지)
  const TOPIC_CONCEPT_RULES = [
    { subjects: ['science'], re: /태양계|행성|자전|공전|달의\s*모양|우주/, pair: ['태양계와 운동', '규칙성'] },
    { subjects: ['science'], re: /화산|지진|지층|화석/, pair: ['지구의 변화', '증거와 안전'] },
    { subjects: ['science', 'integrated'], re: /날씨|기온|습도|구름|바람/, pair: ['날씨 변화', '우리 생활'] },
    { subjects: ['science'], re: /생태계|먹이\s*그물|먹이\s*사슬|생물\s*다양성/, pair: ['생태계', '상호작용과 균형'] },
    { subjects: ['science', 'integrated'], re: /식물|동물|한살이|곤충/, pair: ['생물의 특징', '환경 적응'] },
    { subjects: ['science'], re: /용해|용액|산성|염기성|혼합물|연소|소화|기체|상태\s*변화/, pair: ['물질의 성질', '변화 원리'] },
    { subjects: ['science'], re: /힘|무게|속력|지레|도르래|빛|소리|전기|열/, pair: ['힘과 에너지', '생활 활용'] },
    { subjects: ['social'], re: /문화\s*유산|문화재|고장의\s*옛이야기/, pair: ['우리 고장', '문화유산 보존'] },
    { subjects: ['social'], re: /고장|지도|지형|인문\s*환경|지역\s*문제/, pair: ['우리 고장', '환경과 생활'] },
    { subjects: ['social', 'moral'], re: /민주\s*주의|선거|투표|국회|정부|법원|인권/, pair: ['민주주의', '권리와 참여'] },
    { subjects: ['social', 'practical'], re: /경제|소비|시장|가격|희소성|무역/, pair: ['합리적 선택', '경제생활'] },
    { subjects: ['social', 'moral', 'science'], re: /기후\s*변화|환경\s*문제|지구촌|국제\s*협력|지속\s*가능/, pair: ['지구촌 문제', '함께하는 실천'] },
    { subjects: ['social'], re: /고조선|삼국|고려|조선|독립\s*운동|역사|사료/, pair: ['역사의 흐름', '인물과 문화'] },
    { subjects: ['korean', 'library'], re: /사실과\s*의견|주장|근거|설득|비판/, pair: ['사실과 의견', '타당한 근거'] },
    { subjects: ['korean', 'library', 'practical'], re: /가짜\s*뉴스|신뢰성|믿을\s*만한|매체|광고|뉴스/, pair: ['정보 신뢰성', '비판적 읽기'] },
    { subjects: ['korean', 'library', 'practical', 'music'], re: /저작권|출처|인용|초상권|개인\s*정보/, pair: ['저작권 존중', '바른 출처 표기'] },
    { subjects: ['library'], re: /KDC|십진\s*분류|청구\s*기호|서가|책등\s*번호/, pair: ['분류 체계', '자료 찾기'] },
    { subjects: ['korean'], re: /한글|훈민정음|맞춤법|낱말|어휘/, pair: ['낱말의 원리', '바른 국어생활'] },
    { subjects: ['korean', 'library'], re: /동화|동시|문학|이야기|인물의\s*마음|시점/, pair: ['인물의 마음', '이야기 감상'] },
    { subjects: ['math'], re: /분수|소수|자연수|덧셈|뺄셈|곱셈|나눗셈|혼합\s*계산/, pair: ['수의 의미', '계산 원리'] },
    { subjects: ['math'], re: /도형|넓이|부피|각도|길이|무게|측정/, pair: ['도형과 측정', '생활 적용'] },
    { subjects: ['math'], re: /규칙|대응|비와\s*비율|백분율|비례/, pair: ['규칙성', '두 양의 관계'] },
    { subjects: ['math'], re: /그래프|표|평균|가능성|통계/, pair: ['자료 해석', '합리적 판단'] },
    { subjects: ['integrated'], re: /사계절|봄|여름|가을|겨울/, pair: ['계절 변화', '동식물과 생활'] },
    { subjects: ['integrated'], re: /마을|이웃|직업|공공\s*시설/, pair: ['우리 마을', '이웃과 약속'] },
    { subjects: ['integrated'], re: /학교|교실|등하교|친구/, pair: ['학교생활', '규칙과 배려'] },
    { subjects: ['practical'], re: /코딩|알고리즘|인공\s*지능|소프트웨어/, pair: ['문제 해결 순서', '디지털 활용'] },
  ];

  function suggestConceptualFrame(kb, state) {
    const grade = +state.grade || 4;
    const band = gradeBandOf(grade);
    const track = state.track || 'A';
    const activeSubjKey = track === 'C' ? 'library' : (state.subjectKey || 'korean');
    const subj = state.subjectKey ? kb.subjectByKey[state.subjectKey] : null;
    const area = subj && state.areaId ? subj.areas.find(a => a.id === state.areaId) : (subj ? subj.areas[0] : null);
    const libStd = (kb.library.standards || []).find(s => s.code === state.libStdCode) || (kb.library.standards || [])[0];
    const topic = state.topic || (state.knowledge && state.knowledge[0]) || (area ? area.knowledge[0] : '') || (libStd ? libStd.areaName : '정보 탐색');

    // 1) 단원 영역 또는 도서관 영역 기준 기본 핵심 개념 풀 선택
    let basePool = [];
    if (track === 'C') {
      const libAreaId = libStd ? libStd.areaId : 'Area_InfoSeeking';
      const byBand = LIB_AREA_CONCEPTS[libAreaId];
      basePool = (byBand && byBand[band]) ? [...byBand[band]] : [...MACRO_CONCEPTS.library];
    } else {
      const areaPool = (area && AREA_CONCEPTS[area.id]) ? AREA_CONCEPTS[area.id] : [];
      const subjPool = MACRO_CONCEPTS[state.subjectKey || 'korean'] || MACRO_CONCEPTS.korean;
      basePool = uniq([...areaPool, ...subjPool]);
    }

    // 2) 주제·선택 지식요소·성취기준 텍스트에서 교과에 맞는 세밀 개념 보정
    const matchText = [
      topic,
      ...(state.knowledge || []),
      libStd && track === 'C' ? libStd.text : '',
    ].join(' ');
    let matchedPair = null;
    for (const rule of TOPIC_CONCEPT_RULES) {
      if (rule.subjects && !rule.subjects.includes(activeSubjKey)) continue;
      if (rule.re.test(matchText)) {
        matchedPair = rule.pair;
        break;
      }
    }

    const candidates = uniq([...(matchedPair || []), ...basePool]).slice(0, 8);
    const autoConcept1 = candidates[0] || '관계';
    const autoConcept2 = candidates[1] || '변화';
    const concept1 = state.concept1 || autoConcept1;
    const concept2 = state.concept2 || autoConcept2;

    const coreIdeaFromOntology = track === 'C'
      ? (kb.library.areas.find(a => libStd && a.id === libStd.areaId) || kb.library.areas[0] || {}).coreIdea
      : (area && area.coreIdeas[0] ? area.coreIdeas[0].text : '');

    // 3) 초등 학년군(1~2 / 3~4 / 5~6) 눈높이에 맞춘 탐구 질문 및 핵심 이해 문장 생성
    let factualQ = '';
    let conceptualQ = '';
    let debatableQ = '';
    let fallbackGen = '';

    if (grade <= 2) {
      factualQ = `'${topic}'에서 볼 수 있는 모습이나 특징에는 무엇이 있나요?`;
      conceptualQ = `'${concept1}'과(와) '${concept2}'은(는) 서로 어떻게 이어져 있을까요?`;
      debatableQ = `우리 주변에서 '${topic}'을(를) 잘 지키거나 활용하려면 무엇을 실천하면 좋을까요?`;
      fallbackGen = `'${concept1}'을(를) 잘 알면 우리 생활 속 '${concept2}'도 더 즐겁고 안전하게 지킬 수 있다.`;
    } else if (grade <= 4) {
      factualQ = `'${topic}'의 주요 특징과 우리 주변 사례에는 무엇이 있나요?`;
      conceptualQ = `'${concept1}'과(와) '${concept2}'은(는) 서로 어떤 영향을 주고받나요?`;
      debatableQ = `모두를 위해 '${topic}'을(를) 바르게 활용하려면 어떤 선택과 실천이 가장 중요할까요?`;
      fallbackGen = `'${concept1}'의 원리를 바르게 이해할 때 우리 삶 속 '${concept2}'을(를) 지혜롭게 이끌어 낼 수 있다.`;
    } else {
      factualQ = `'${topic}'을(를) 이루는 핵심 요소와 실제 사례는 무엇인가요?`;
      conceptualQ = `'${concept1}'의 변화는 '${concept2}'에 어떤 원리로 영향을 미치나요?`;
      debatableQ = `'${topic}'과(와) 관련된 문제를 해결할 때 우리가 가장 중요하게 지켜야 할 기준은 무엇일까요?`;
      fallbackGen = `'${concept1}'과(와) '${concept2}'의 관계를 근거 있게 이해하고 적용할 때 더 나은 해결 방안을 찾을 수 있다.`;
    }

    const generalization = coreIdeaFromOntology || fallbackGen;

    return {
      topic,
      concept1,
      concept2,
      conceptCandidates: candidates,
      factualQ,
      conceptualQ,
      debatableQ,
      generalization,
      coreIdeaFromOntology,
    };
  }

  /* ---------------- 단계별/목적별 수업 전략 추천 ---------------- */
  function bandMatches(stratBands, grade) {
    const b = gradeBandOf(grade || 4);
    return !stratBands || stratBands.includes(b);
  }

  // 교과별 핵심 추천 전략 매핑 (초등 현장 적합 전략)
  const SUBJECT_STRATEGY_AFFINITY = {
    korean: ['underline', 'summary', 'magnetsummary', 'wheel', 'storymap', 'storystar', 'plotorg', 'charmap', 'factopinion', 'trustcheck', 'textstructure', 'lead_vocab', 'spw', 'raft', 'fourcorners', 'qar', 'retell', 'handdraw', 'consonant'],
    math: ['mathkey', 'fourbox', 'conceptattain', 'frayer', 'venn', 'comparetable', 'common_pattern', 'errorfind', 'analogy', 'generalization', 'conceptsort'],
    social: ['kdc', 'timeline', 'casestudy', 'venn', 'comparetable', 'common_pattern', 'factopinion', 'trustcheck', 'pmi', 'scale', 'fourcorners', 'grasps', 'action', '5w1h', 'web', 'data_card'],
    science: ['textfeatures', 'chain', 'conceptattain', 'frayer', 'comparetable', 'venn', 'sq3r', 'question_classify', 'questionweb', 'elabq', 'web', 'generalization', 'errorfind', 'observation_log', 'data_card'],
    moral: ['emotion', 'scale', 'pmi', 'charquote', 'charact', 'action', 'tokentalk', 'fourcorners', 'storymap', 'tps', 'aha', 'csq'],
    practical: ['infobasket', 'data_card', 'fourbox', 'grasps', 'pmi', 'action', 'projectboard', 'sketch', 'trustcheck', 'citation'],
    integrated: ['stw', 'mystery_box', 'gallery_walk', 'ychart', 'photo', 'imagine', 'conceptsort', 'observation_log', 'speech', 'emotion', 'storymap', 'minibook', 'handdraw', 'consonant', 'retell', 'charact', 'action', 'readinglog'],
    english: ['vocabpredict', 'lead_vocab', 'wordtree', 'clue', 'speech', 'retell', 'storymap', 'venn', 'onecard', 'preview', 'handdraw'],
    pe: ['fourbox', 'action', 'pmi', 'selfcheck', 'observation_log', 'chain', 'tps'],
    music: ['csi', 'ychart', 'emotion', 'venn', 'imagine', 'minibook', 'gallery_walk', 'aha'],
    art: ['stw', 'gallery_walk', 'csi', 'photo', 'sketch', 'ychart', 'venn', 'onecard', 'minibook'],
    library: ['kdc', 'keyword', 'infobasket', 'data_card', 'trustcheck', 'factopinion', 'sourcetrace', 'citation', 'selfcheck', 'readinglog', 'textfeatures', 'preview', 'kwl', 'sq3r', 'underline'],
  };

  // 단원 영역별 특화 전략 매핑 (초등 현장 적합 전략)
  const AREA_STRATEGY_AFFINITY = {
    ListeningSpeaking: ['tps', 'tokentalk', 'fourcorners', 'worldcafe', 'aha', 'speech', 'opinionwall'],
    Reading: ['underline', 'summary', 'magnetsummary', 'wheel', 'textstructure', 'qar', 'sq3r', 'preview', 'handdraw'],
    Writing: ['raft', 'csq', 'summary', 'citation', 'action', 'generalization'],
    GrammarLiteracy: ['wordtree', 'affix', 'lead_vocab', 'conceptsort', 'frayer', 'clue', 'consonant'],
    Literature: ['storymap', 'storystar', 'plotorg', 'charmap', 'emotion', 'charquote', 'charact', 'retell', 'raft'],
    Media: ['trustcheck', 'factopinion', 'sourcetrace', 'citation', 'errorfind', 'data_card'],
    NumberOperations: ['mathkey', 'fourbox', 'errorfind', 'conceptattain', 'conceptsort'],
    GeometryMeasurement: ['frayer', 'venn', 'comparetable', 'conceptsort', 'observation_log'],
    PatternsRelationships: ['conceptattain', 'common_pattern', 'generalization', 'analogy', 'chain'],
    DataPossibility: ['comparetable', 'common_pattern', 'factopinion', 'mathkey', 'survey'],
    SchoolAndI: ['stw', 'mystery_box', 'ychart', 'speech', 'emotion', 'handdraw'],
    PeopleAndVillage: ['photo', 'gallery_walk', 'conceptsort', 'minibook', 'retell'],
    NatureAndSeasons: ['stw', 'observation_log', 'ychart', 'imagine', 'handdraw'],
    WorldAndFuture: ['venn', 'whatif', 'imagine', 'minibook', 'action'],
    LocalPlaceLife: ['kdc', '5w1h', 'venn', 'minibook', 'interview', 'data_card'],
    SocietyChangeDemocracy: ['fourcorners', 'pmi', 'scale', 'factopinion', 'casestudy', 'csq'],
    EconomyLifeGlobal: ['pmi', 'chain', 'grasps', 'action', 'trustcheck', 'casestudy'],
    HistoryHeritage: ['timeline', 'charquote', 'raft', 'kdc', 'data_card', 'casestudy'],
    MovementEnergy: ['chain', 'textfeatures', 'comparetable', 'fourbox', 'observation_log'],
    MatterMatterChange: ['conceptattain', 'comparetable', 'venn', 'chain', 'observation_log'],
    LifeEcosystem: ['textfeatures', 'web', 'chain', 'action', 'kdc', 'observation_log'],
    EarthSpace: ['textfeatures', 'venn', 'data_card', 'question_classify', 'sq3r', 'semanticstruct'],
    SelfRelation: ['emotion', 'kwl', 'selfcheck', 'tps', 'aha'],
    OthersRelation: ['emotion', 'charquote', 'charact', 'tokentalk', 'scale', 'tps'],
    SocietyRelation: ['scale', 'pmi', 'fourcorners', 'action', 'csq'],
    NatureUniverseRelation: ['csi', 'chain', 'action', 'observation_log', 'stw'],
  };

  // 도서관 탐구활동(8종) 연계 전략 매핑
  const INFO_ACT_STRATEGY_AFFINITY = {
    info_search: ['kdc', 'keyword', 'infobasket', 'data_card', 'textfeatures', 'preview'],
    critical_reading: ['factopinion', 'trustcheck', 'sourcetrace', 'errorfind', 'truefalse'],
    concept_mapping: ['web', 'venn', 'comparetable', 'frayer', 'chain', 'common_pattern', 'conceptsort'],
    question_inquiry: ['question_classify', '5w1h', 'questionweb', 'elabq', 'qar', 'kwl'],
    collaborative_reading: ['casestudy', 'tps', 'worldcafe', 'fourcorners', 'tokentalk', 'gallery_walk'],
    creative_production: ['minibook', 'action', 'raft', 'sketch', 'onecard', 'grasps', 'projectboard'],
    ethical_citation: ['citation', 'sourcetrace', 'data_card', 'selfcheck'],
    scaffolding_reading: ['underline', 'summary', 'lead_vocab', 'preview', 'ychart', 'stw', 'handdraw'],
  };

  function isStep4InfoOrReadingStrategy(strat) {
    if (!strat) return false;
    return strat.sourceTtl === 'instruction_strategy' || strat.sourceTtl === 'readstrategy';
  }

  /**
   * 현재 수업 설정(2단계 학년·교과·영역·성취기준·과정기능)에 대해
   * StrategyCatalog 의 전략에 추천 점수, 학년 적합 여부, 맞춤형 추천 사유를 부여
   * options.onlyStep4Ttls = true 시 instruction_strategy.ttl + readstrategy.ttl(67종)만 대상
   */
  function scoreStrategies(kb, state, options) {
    const onlyStep4 = !!(options && options.onlyStep4Ttls);
    const grade = +state.grade || 4;
    const band = gradeBandOf(grade);
    const track = state.track || 'A';
    const subjKey = track === 'C' ? 'library' : (state.subjectKey || 'korean');
    const subj = state.subjectKey ? kb.subjectByKey[state.subjectKey] : null;
    const area = subj && state.areaId ? (subj.areas.find(a => a.id === state.areaId) || subj.areas[0]) : null;
    const subjLabel = track === 'C' ? '도서관과 정보생활' : (subj ? subj.short : '교과');
    const areaLabel = area ? area.name : '';

    const selectedVerbs = uniq([
      ...(state.skills || []),
      ...(area && area.skills ? area.skills.slice(0, 2) : []),
    ]);

    // 수행동사 DB(inquiryData)에서 추천된 전략명 수집
    const dbRecMap = new Map();
    selectedVerbs.forEach(v => {
      const root = v.replace(/.*?\s+/, '');
      const rec = kb.verbs[v] || kb.verbs[root];
      if (rec && rec.recommendedStrategies) {
        rec.recommendedStrategies.forEach(n => {
          if (!dbRecMap.has(n)) dbRecMap.set(n, v);
        });
      }
    });

    const subjAffinity = SUBJECT_STRATEGY_AFFINITY[subjKey] || [];
    const areaAffinity = (area && AREA_STRATEGY_AFFINITY[area.id]) ? AREA_STRATEGY_AFFINITY[area.id] : [];
    const infoActs = Array.isArray(state.infoActivities) ? state.infoActivities : [];

    const libStd = (kb.library.standards || []).find(s => s.code === state.libStdCode);
    const stdTextContext = [
      state.topic || '',
      ...(state.knowledge || []),
      libStd ? libStd.text : '',
    ].join(' ');

    const sourceList = onlyStep4
      ? global.StrategyCatalog.list.filter(isStep4InfoOrReadingStrategy)
      : global.StrategyCatalog.list;

    return sourceList.map(strat => {
      let score = 45;
      const reasons = [];
      const suitable = bandMatches(strat.bands, grade);

      // 1) 학년군 적합도 (부적합 전략은 대폭 감점 및 선택 불가 표시)
      if (suitable) {
        score += 20;
        if (grade <= 2 && strat.bands.includes('1-2') && strat.depth !== 'deep') {
          score += 10;
        }
        // 해당 학년군에 딱 특화된 전략에 소폭 보너스 (예: 1~2학년 전용/저·중, 5~6학년 전용)
        if (strat.bands.length < 3) score += 4;
      } else {
        score -= 120;
      }

      // 2) 2단계 선택 단원 영역(Area) 직접 매칭
      const areaIdx = areaAffinity.indexOf(strat.id);
      if (areaIdx !== -1) {
        score += (26 - areaIdx * 2);
        reasons.push(`${grade}학년 ${subjLabel} [${areaLabel}] 영역 맞춤`);
      }

      // 3) 2단계 선택 교과(Subject) 특성 매칭
      const subjIdx = subjAffinity.indexOf(strat.id);
      if (subjIdx !== -1) {
        score += Math.max(10, 22 - subjIdx);
        if (!reasons.length) {
          reasons.push(`${grade}학년 ${subjLabel} 교과 핵심 전략`);
        }
      }

      // 4) 2단계 선택 과정·기능(Skills) 수행동사 직접 매칭
      for (const [rn, verbLabel] of dbRecMap.entries()) {
        if (global.StrategyCatalog.findByName(rn) === strat) {
          score += 24;
          reasons.unshift(`과정·기능 「${verbLabel}」 직결 전략`);
          break;
        }
      }

      // 5) 2단계 도서관 탐구활동(8종) 연계 매칭
      infoActs.forEach(actId => {
        const listForAct = INFO_ACT_STRATEGY_AFFINITY[actId] || [];
        if (listForAct.includes(strat.id)) {
          score += 14;
          if (reasons.length < 2) reasons.push('선택한 도서관 탐구활동 연계');
        }
      });

      // 6) 트랙 적합도
      if (track === 'C' && strat.cat === '정보활용') {
        score += 24;
        if (!reasons.length) reasons.push('도서관과 정보생활 핵심 전략');
      } else if (track === 'A' && (strat.cat === '정보활용' || strat.cat === '독서전략' || strat.cat === '개념학습' || strat.cat === '조사활동')) {
        score += 14;
      } else if (track === 'B' && (strat.cat === '사고루틴' || strat.cat === '개념학습' || strat.cat === '그래픽조직자' || strat.cat === '수업전략')) {
        score += 14;
      }

      // 7) 텍스트 장르(복수 선택 포함) 및 주제 키워드 매칭
      const activeGenres = (Array.isArray(state.genres) && state.genres.length)
        ? state.genres
        : [state.genre || 'expository'];
      if (activeGenres.includes('fiction') && ['storymap', 'storystar', 'plotorg', 'charmap', 'emotion', 'retell', 'charact', 'charquote'].includes(strat.id)) {
        score += 20;
        reasons.push('문학·이야기 텍스트 맞춤');
      }
      if (activeGenres.includes('argument') && ['factopinion', 'trustcheck', 'pmi', 'scale', 'fourcorners', 'csq'].includes(strat.id)) {
        score += 20;
        reasons.push('주장·토론 텍스트 맞춤');
      }
      if (activeGenres.includes('compare') && ['venn', 'comparetable', 'common_pattern', 'frayer'].includes(strat.id)) {
        score += 18;
        reasons.push('비교·대조 텍스트 맞춤');
      }
      if (activeGenres.includes('cause') && ['chain', 'web', 'fourbox'].includes(strat.id)) {
        score += 18;
        reasons.push('원인·결과 탐구 맞춤');
      }
      if (activeGenres.includes('news') && ['factopinion', 'trustcheck', '5w1h', 'headline', 'sourcetrace'].includes(strat.id)) {
        score += 16;
        reasons.push('뉴스기사·인터뷰 맞춤');
      }

      if (/비교|공통점|차이/.test(stdTextContext) && ['venn', 'comparetable', 'common_pattern'].includes(strat.id)) score += 12;
      if (/신뢰|사실|의견|매체|뉴스|판별|믿을/.test(stdTextContext) && ['factopinion', 'trustcheck', 'sourcetrace'].includes(strat.id)) score += 14;
      if (/출처|저작권|인용/.test(stdTextContext) && ['citation', 'sourcetrace', 'data_card'].includes(strat.id)) score += 16;
      if (/역사|시대|변천|과정|순서/.test(stdTextContext) && ['timeline', 'chain'].includes(strat.id)) score += 14;

      if (!reasons.length) {
        reasons.push(`${band}학년군 · ${strat.cat} 추천`);
      }
      return {
        ...strat,
        score,
        isGradeSuitable: suitable,
        reason: suitable ? reasons[0] : `${grade}학년 부적합 (${strat.levelLabel} 전용)`,
        reasons: uniq(reasons),
        isStep2Matched: suitable && score >= 78,
      };
    }).sort((a, b) => b.score - a.score);
  }

  /**
   * 2단계에서 선택한 학년·교과·단원·성취기준을 바탕으로
   * 한 차시(40분) 호흡에 맞춘 최적 전략 세트 자동 추천 (1~3종) — 반드시 학년 적합 전략만 반환!
   */
  /* 특정 교과 전용 전략은 해당 교과에서만 자동 추천 (교사가 직접 고르는 것은 허용) */
  function subjectFits(s, state) {
    if (s.id === 'textfeatures') return state.track === 'C' || state.subjectKey === 'science';
    if (s.id === 'mathkey') return state.track !== 'C' && state.subjectKey === 'math';
    return true;
  }

  function recommendStrategySet(kb, state, mode) {
    const g = +state.grade || 4;
    const scored = scoreStrategies(kb, state, { onlyStep4Ttls: true }).filter(s => subjectFits(s, state));
    const pool = scored.filter(s => s.isGradeSuitable);
    const safePool = pool.length ? pool : scored;

    const pick = (filterFn, fallbackId) => {
      const found = safePool.find(filterFn);
      if (found) return found;
      const fb = global.StrategyCatalog.byId[fallbackId];
      if (fb && isStep4InfoOrReadingStrategy(fb) && bandMatches(fb.bands, g)) return fb;
      return safePool[0];
    };

    if (mode === 'single_deep' || state.strategyCountMode === 'single_deep') {
      const fallbackDeep = g <= 2 ? 'minibook' : (g >= 5 ? 'sq3r' : 'fourcorners');
      const topDeep = pick(s => s.depth === 'deep', fallbackDeep);
      return [topDeep.id];
    }

    if (g <= 2) {
      const s1 = pick(s => s.sourceTtl === 'readstrategy' && s.depth !== 'deep', 'preview');
      const s2 = pick(s => s.sourceTtl === 'instruction_strategy' && s.id !== s1.id && s.depth !== 'deep', 'ychart');
      return uniq([s1.id, s2.id]);
    }

    if (mode === 'compact_2') {
      const first = pick(s => s.sourceTtl === 'readstrategy', 'underline');
      const second = pick(s => s.sourceTtl === 'instruction_strategy' && s.id !== first.id, 'web');
      return uniq([first.id, second.id]);
    }

    if (mode === 'reading_lib') {
      const infoS = pick(s => s.sourceTtl === 'instruction_strategy', g <= 2 ? 'kwl' : 'infobasket');
      const readS = pick(s => s.sourceTtl === 'readstrategy' && s.id !== infoS.id, g <= 2 ? 'retell' : 'summary');
      return uniq([infoS.id, readS.id]);
    }

    const first = pick(s => s.sourceTtl === 'instruction_strategy', 'kwl');
    const second = pick(s => s.sourceTtl === 'readstrategy' && s.id !== first.id, 'underline');
    return uniq([first.id, second.id]);
  }

  /**
   * 4단계 [정보활용·독서 전략 선택]에 표시할
   * 맞춤형 전략 코스(4종) 및 상위 개별 추천 전략 TOP 6 생성
   * - strictly instruction_strategy.ttl (27종) + readstrategy.ttl (40종) 에서만 추출!
   */
  function buildStep2TailoredRecommendations(kb, state) {
    const g = +state.grade || 4;
    const band = gradeBandOf(g);
    const subj = state.subjectKey ? kb.subjectByKey[state.subjectKey] : null;
    const area = subj && state.areaId ? (subj.areas.find(a => a.id === state.areaId) || subj.areas[0]) : null;
    const libStd = (kb.library.standards || []).find(s => s.code === state.libStdCode) || (kb.library.standards || [])[0];
    const recSubjStds = (state.track !== 'C' && subj)
      ? recommendSubjectStandards(kb, g, subj, area, state.topic, state.knowledge, state.skills)
      : [];
    const subjStd = recSubjStds.find(s => s.code === state.subjStdCode) || recSubjStds[0] || null;

    const subjectLabel = state.track === 'C' ? '2022 도서관과 정보생활' : (subj ? subj.name : '교과');
    const subjectShort = state.track === 'C' ? '도서관과 정보생활' : (subj ? subj.short : '교과');
    const areaLabel = state.track === 'C' ? (libStd ? libStd.areaName : '정보활용') : (area ? area.name : '');
    const skillsLabel = (state.skills && state.skills.length) ? state.skills.join(' · ') : (area && area.skills ? area.skills.slice(0, 2).join(' · ') : '탐색·구조화');

    const safePool = scoreStrategies(kb, state, { onlyStep4Ttls: true }).filter(s => s.isGradeSuitable && subjectFits(s, state));
    const pickFrom = (fn, fbId) => {
      const hit = safePool.find(fn);
      if (hit) return hit;
      const fb = global.StrategyCatalog.byId[fbId];
      if (fb && isStep4InfoOrReadingStrategy(fb) && bandMatches(fb.bands, g)) return fb;
      return safePool[0];
    };

    const sInfo1 = pickFrom(s => s.sourceTtl === 'instruction_strategy', g <= 2 ? 'kwl' : 'infobasket');
    const sRead1 = pickFrom(s => s.sourceTtl === 'readstrategy' && s.id !== sInfo1.id, g <= 2 ? 'preview' : 'underline');
    const sRead2 = pickFrom(s => s.sourceTtl === 'readstrategy' && s.id !== sRead1.id, g <= 2 ? 'retell' : 'summary');
    const sInfo2 = pickFrom(s => s.sourceTtl === 'instruction_strategy' && s.id !== sInfo1.id, g <= 2 ? 'ychart' : 'web');
    const sDeep = pickFrom(s => s.depth === 'deep', g <= 2 ? 'minibook' : (g >= 5 ? 'sq3r' : 'fourcorners'));

    const standardIds = uniq([sInfo1.id, sRead1.id]);
    const readingFocusIds = uniq([sRead1.id, sRead2.id]);
    const singleDeepIds = [sDeep.id];
    const infoFocusIds = uniq([sInfo1.id, sInfo2.id]);

    const packages = [
      {
        id: 'step2_auto_standard',
        badge: '',
        name: `${g}학년 ${subjectShort} · 정보·독서 균형 구성`,
        desc: `정보활용·수업전략 1종과 독서전략 1종을 연결해 『${areaLabel}』 수업을 균형 있게 구성합니다.`,
        ids: standardIds,
      },
      {
        id: 'step2_compact_2',
        badge: '',
        name: `${g}학년 ${subjectShort} · 독서전략 집중 구성`,
        desc: `독서전략(readstrategy.ttl) 2종으로 읽기 텍스트의 핵심 내용을 깊이 파악합니다.`,
        ids: readingFocusIds,
      },
      {
        id: 'step2_single_deep',
        isSingleDeep: true,
        badge: '',
        name: `${g}학년 ${subjectShort} · 심화 1종 집중 구성`,
        desc: `${g}학년에 적합한 심화 전략 1개만 적용하여 한 차시 전체를 깊이 있게 운영합니다.`,
        ids: singleDeepIds,
      },
      {
        id: 'step2_reading_lib',
        badge: '',
        name: `${g}학년 ${subjectShort} · 정보활용·수업전략 집중`,
        desc: `정보활용·수업전략(instruction_strategy.ttl) 2종으로 자료 탐색과 정리에 집중합니다.`,
        ids: infoFocusIds,
      },
    ];

    return {
      contextSummary: {
        grade: g,
        band,
        track: state.track || 'A',
        subjectLabel,
        subjectShort,
        areaLabel,
        subjStdCode: subjStd ? subjStd.code : '',
        subjStdText: subjStd ? subjStd.text : '',
        libStdCode: libStd ? libStd.code : '',
        libStdText: libStd ? libStd.text : '',
        skillsLabel,
        topic: state.topic || '',
      },
      packages,
      topStrategies: safePool.slice(0, 9),
    };
  }

  /** 원클릭 전략 프리셋 (4단계 전용: 오직 instruction_strategy.ttl + readstrategy.ttl 전략만 사용!) */
  const STRATEGY_PRESETS = [
    { id: 'info_read_balance', badge: '2종 · 3~6학년', name: '정보 탐색 × 비문학 요약 (2종)', desc: '정보 장바구니 → 자석 요약하기', ids: ['infobasket', 'magnetsummary'] },
    { id: 'source_verify', badge: '2종 · 3~6학년', name: '출처 추적 × 사실·오류 점검 (2종)', desc: '출처 추적 → 오류 찾기', ids: ['sourcetrace', 'errorfind'] },
    { id: 'reading_deep', badge: '2종 · 3~6학년', name: '비문학 핵심 독해 (2종)', desc: '밑줄 긋기 → 중심생각 수레바퀴', ids: ['underline', 'wheel'] },
    { id: 'compare_inquiry', badge: '2종 · 전학년', name: '비교·대조 및 탐구 정리 (2종)', desc: '벤다이어그램 → KWLS', ids: ['venn', 'kwl'] },
    { id: 'concept_struct', badge: '2종 · 3~6학년', name: '개념 정리 × 생각 그물망 (2종)', desc: '프레이어 모델 → 생각 그물망', ids: ['frayer', 'web'] },
    { id: 'story_empathy', badge: '2종 · 1~4학년', name: '문학·이야기책 공감 표현 (2종)', desc: '이야기 지도 그리기 → 다시 이야기하기', ids: ['storymap', 'retell'] },
    { id: 'low_grade_play', badge: '2종 · 1~2학년', name: '저학년(1~2학년) 눈높이 읽기 (2종)', desc: '미리보기 → Y차트 확장', ids: ['preview', 'ychart'] },
    { id: 'deep_single_sq3r', badge: '심화 1종 · 5~6학년', isSingleDeep: true, name: '[1종 심화] SQ3R 5단계 정독', desc: '5~6학년 고학년 대상 훑어보기→질문→읽기→되새기기→복습 5단계로 비문학을 깊이 있게 읽습니다.', ids: ['sq3r'] },
    { id: 'deep_single_raft', badge: '심화 1종 · 5~6학년', isSingleDeep: true, name: '[1종 심화] RAFT 역할 글쓰기', desc: '5~6학년 고학년 대상 역할·독자·형식·주제를 정해 탐구 결과를 창의적인 글로 완성합니다.', ids: ['raft'] },
    { id: 'deep_single_minibook', badge: '심화 1종 · 전학년', isSingleDeep: true, name: '[1종 심화] 미니북 제작', desc: '전학년 대상 조사하고 읽은 내용을 나만의 8쪽 미니북으로 정리·표현합니다.', ids: ['minibook'] },
  ];

  global.Recommender = {
    KDC_TABLE,
    STRATEGY_PRESETS,
    recommendKDC,
    recommendSubjectStandards,
    searchSubjectStandards,
    suggestBetterAreaForTopic,
    recommendLibraryStandards,
    suggestConceptualFrame,
    scoreStrategies,
    recommendStrategySet,
    buildStep2TailoredRecommendations,
  };
})(window);
