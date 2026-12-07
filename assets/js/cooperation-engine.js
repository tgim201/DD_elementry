/* =====================================================================
 *  초등 도서관협력수업 통합 설계 엔진 (cooperation-engine.js)
 *  - [블랙박스(Black Box) 아키텍처]:
 *    내부 데이터 모델과 검증 파이프라인은 학술 이론을 정밀하게 구현하되,
 *    화면에 표시되는 모든 UI 텍스트와 생성 문서에는 현장 교사 친화적 표면 용어만 사용합니다.
 *  - 핵심 제공 함수:
 *    1) bindEntitiesForCurriculum(kb, state)
 *    2) validateTranslationStep(targetStep, state, kb)
 *    3) validateRoleParity(state)
 *    4) detectStigmaRisk(state)
 *    5) punctualizeLessonPlan(formData, kb, basePlan, readingText)
 * ===================================================================== */
(function (global) {
  'use strict';

  /* ---------------- 1. 협력수준 5단계 (표면 용어 캡슐화) ---------------- */
  const COOPERATION_LEVELS = {
    level1_library_use: {
      id: 'level1_library_use',
      step: 1,
      label: '1단계 · 도서관 시설·공간 활용 수업',
      description: '담임(교과)교사가 도서관 공간과 기본 장서를 활용하여 진행하는 수업',
      isBalancedCoTeaching: false,
    },
    level2_material_prep: {
      id: 'level2_material_prep',
      step: 2,
      label: '2단계 · 단원 맞춤 자료준비 협력',
      description: '사서교사가 단원 관련 도서 목록과 서가 꾸러미를 사전에 준비·지원하는 수업',
      isBalancedCoTeaching: false,
    },
    level3_instruction_support: {
      id: 'level3_instruction_support',
      step: 3,
      label: '3단계 · 정보탐색·독서전략 부분 협력',
      description: '수업 중 자료 탐색이나 독서 전략 지도 구간을 사서교사가 맡아 함께 지원하는 수업',
      isBalancedCoTeaching: true,
    },
    level4_co_teaching: {
      id: 'level4_co_teaching',
      step: 4,
      label: '4단계 · 정보활용×교과 공동수업 (권장 표준)',
      description: '교과 성취기준과 도서관 성취기준을 결합하여 사전협의·수업·평가를 대등하게 함께 이끄는 수업',
      isBalancedCoTeaching: true,
    },
    level5_transdisciplinary: {
      id: 'level5_transdisciplinary',
      step: 5,
      label: '5단계 · 학교자율시간·범교과 통합 프로젝트',
      description: '학교자율시간·창의적 체험활동 및 여러 교과를 도서관 탐구 프로젝트로 통합 운영하는 수업',
      isBalancedCoTeaching: true,
    },
  };

  /* ---------------- 2. 도서관 정보활동 8대 유형 ---------------- */
  const INFO_ACTIVITIES_8 = {
    info_presentation: {
      id: 'info_presentation',
      icon: '🖼️',
      label: '정보제시·안내',
      shortDesc: '단원 도입 그림책·짧은 영상·주제 도서 꾸러미 안내',
      description: '단원 도입에 필요한 배경지식과 그림책·사진 자료·서가 안내도를 보여 주며 탐구 호기심을 깨우는 활동',
      preferredSubjects: ['integrated', 'korean', 'moral', 'music', 'art'],
      linkedSkills: ['관찰하기', '살펴보기', '이해하기', '경청하기', '감상하기'],
      defaultPicrat: 'PA',
      recommendedTools: ['그림책·주제 도서 꾸러미', '도서관 서가 위치 안내도'],
    },
    info_search: {
      id: 'info_search',
      icon: '🔎',
      label: '정보탐색·조사',
      shortDesc: 'KDC 주제 분류표와 책의 차례·찾아보기로 주제 책 직접 탐색',
      description: '한국십진분류표(KDC 000~900)와 책의 차례·찾아보기, 핵심 낱말을 활용해 탐구 질문에 맞는 자료를 찾아내는 활동',
      preferredSubjects: ['social', 'science', 'korean', 'practical', 'integrated'],
      linkedSkills: ['조사하기', '찾기', '탐색하기', '수집하기', '선별하기'],
      defaultPicrat: 'IA',
      recommendedTools: ['KDC 주제 분류표 안내판', '모둠 자료 모으기 활동판'],
    },
    info_analysis: {
      id: 'info_analysis',
      icon: '⚖️',
      label: '정보분석·자료해석',
      shortDesc: '사실·의견 구분, 믿을 만한 자료 확인 및 비교·대조 해석',
      description: '찾은 자료에서 확인할 수 있는 사실과 글쓴이의 의견을 구분하고, 누가 언제 어떤 근거로 썼는지 살펴보며 비교·분석하는 활동',
      preferredSubjects: ['social', 'science', 'math', 'korean', 'moral'],
      linkedSkills: ['비교하기', '분석하기', '구분하기', '분류하기', '추론하기', '해석하기', '비판하기'],
      defaultPicrat: 'IA',
      recommendedTools: ['벤다이어그램·비교표 활동지', '사실·의견 및 출처 확인표'],
    },
    info_synthesis: {
      id: 'info_synthesis',
      icon: '🧩',
      label: '정보종합·표현제작',
      shortDesc: '여러 책의 핵심 내용을 묶어 생각 그물망·미니북·포스터로 표현',
      description: '여러 자료에서 찾은 내용을 모아 생각 그물망, 미니북, 포스터 등 자신의 말로 정리하고 출처를 적는 활동',
      preferredSubjects: ['korean', 'social', 'art', 'music', 'english', 'practical'],
      linkedSkills: ['종합하기', '조직하기', '표현하기', '제작하기', '쓰기', '요약하기'],
      defaultPicrat: 'CT',
      recommendedTools: ['미니북·포스터 제작 도구', '출처 적기 체크표'],
    },
    info_simulation: {
      id: 'info_simulation',
      icon: '🎭',
      label: '정보탐구·모의활동',
      shortDesc: '역사 인물 인터뷰·경제 선택·역할극 등 자료 기반 모의 시연',
      description: '역사적 사건, 경제적 선택, 의사소통 상황을 역할극이나 모의 활동으로 꾸며 조사한 근거로 표현하는 활동',
      preferredSubjects: ['social', 'moral', 'english', 'pe', 'integrated'],
      linkedSkills: ['시연하기', '역할극하기', '소통하기', '공감하기', '적용하기'],
      defaultPicrat: 'IT',
      recommendedTools: ['역할별 자료 카드 세트', '모둠 의견 모으기 칠판'],
    },
    info_experiment: {
      id: 'info_experiment',
      icon: '🔬',
      label: '정보탐구·실험관찰',
      shortDesc: '실험·관찰 결과와 도서관 과학 도감·어린이 백과 비교 확인',
      description: '자연 현상이나 수학·과학 원리에 대한 관찰 결과를 도서관의 과학 도감·어린이 백과와 대조하여 확인하는 활동',
      preferredSubjects: ['science', 'math', 'practical', 'integrated'],
      linkedSkills: ['실험하기', '관찰하기', '측정하기', '검증하기', '설계하기'],
      defaultPicrat: 'CA',
      recommendedTools: ['관찰 기록장과 과학 도감', '개념 정리 활동판'],
    },
    info_project: {
      id: 'info_project',
      icon: '🚀',
      label: '정보탐구·프로젝트',
      shortDesc: '우리 학교·마을 실생활 문제 해결을 위한 모둠 탐구 프로젝트',
      description: '우리 학교와 마을의 문제를 해결하기 위해 질문 만들기부터 도서관 책 조사, 포스터 제작, 실천 캠페인까지 진행하는 활동',
      preferredSubjects: ['social', 'science', 'practical', 'integrated', 'art'],
      linkedSkills: ['계획하기', '설계하기', '문제 해결하기', '실천하기', '제안하기'],
      defaultPicrat: 'CT',
      recommendedTools: ['모둠 프로젝트 진행 보드', '학급 전시·발표 게시판'],
    },
    info_debate: {
      id: 'info_debate',
      icon: '💬',
      label: '정보탐구·토론',
      shortDesc: '도서관 책과 자료에서 찬반 근거를 찾아 출처를 밝히며 토의·토론',
      description: '의견이 나뉘는 질문에 대해 도서관 책과 자료에서 근거를 찾고 서로의 생각을 존중하며 토의·토론하는 활동',
      preferredSubjects: ['korean', 'social', 'moral', 'science'],
      linkedSkills: ['토론하기', '토의하기', '주장하기', '근거 들기', '판단하기', '조정하기'],
      defaultPicrat: 'IT',
      recommendedTools: ['찬반 근거·출처 정리판', '학급 의견 벽(붙임쪽지)'],
    },
  };

  /* ---------------- 3. 교사 간 협력수업 형태 6대 유형 (1수업 2교사제) ---------------- */
  const CO_TEACHING_APPROACHES = {
    team_coteaching: {
      id: 'team_coteaching',
      icon: '🤝',
      label: '팀티칭·코티칭 수업 (권장 표준)',
      summary: '교과교사와 사서교사가 한 공간에서 대화를 주고받듯 교과 개념 탐구와 도서관 정보활용 전략을 대등하게 함께 진행합니다.',
      subjectTeacherRole: '교과 핵심 개념 질문, 생활 사례 제시 및 핵심 원리 정리 주도',
      librarianTeacherRole: 'KDC 서가 탐색 안내, 사실·의견 구분 돕기 및 출처 적기 지도 주도',
      defaultBalance: { subject: 50, librarian: 50 },
      preventsStigma: true,
    },
    parallel_station: {
      id: 'parallel_station',
      icon: '🔄',
      label: '병렬·스테이션 수업 (위축 예방·모둠 순회 최적)',
      summary: '학급을 2개 조(스테이션 A·B)로 나누어 [교과 개념 탐구 코너]와 [도서관 책 탐색·읽기 코너]를 교차 운영합니다.',
      subjectTeacherRole: '스테이션 A에서 읽기 자료 분석 및 생각 그물망·비교표 정리 집중 지도',
      librarianTeacherRole: '스테이션 B에서 주제 서가 탐색, 눈높이별 책 고르기 및 출처 적기 밀착 지도',
      defaultBalance: { subject: 50, librarian: 50 },
      preventsStigma: true,
    },
    strategy_supplement: {
      id: 'strategy_supplement',
      icon: '🧭',
      label: '독서·학습전략 보충지도',
      summary: '교과 탐구 흐름 속에서 학생들의 글 읽기와 활동지 정리를 두 교사가 모둠을 순회하며 촘촘하게 지원합니다.',
      subjectTeacherRole: '단원 성취기준 핵심 활동 진행 및 교과 개념 이해 돕기',
      librarianTeacherRole: '핵심 낱말 카드, 읽기 전략(KWLS·밑줄 긋기) 및 단계별 요약 도움말 제공',
      defaultBalance: { subject: 50, librarian: 50 },
      preventsStigma: true,
    },
    alternative_teaching: {
      id: 'alternative_teaching',
      icon: '🎨',
      label: '교수·학습 대안수업 (수준별 도서 선택형)',
      summary: '학생들이 자신의 흥미와 읽기 수준에 맞는 책(지식 도서 vs 그림책·어린이 백과)을 골라 맞춤형으로 탐구합니다.',
      subjectTeacherRole: '지식 도서·교과 읽기 자료 선택 모둠의 개념 관계 정리 지도',
      librarianTeacherRole: '그림책·사진 자료·쉬운 설명글 선택 모둠의 핵심 내용 파악 및 표현 지도',
      defaultBalance: { subject: 55, librarian: 45 },
      preventsStigma: true,
    },
    lead_assist: {
      id: 'lead_assist',
      icon: '🙋',
      label: '주도-보조 수업',
      summary: '한 교사가 전체 수업 흐름을 이끌고, 다른 교사가 모둠을 순회하며 자료 탐색과 개별 질문을 돕습니다.',
      subjectTeacherRole: '전체 차시 수업 진행 및 핵심 질문·토의 총괄',
      librarianTeacherRole: '모둠별 주제 도서 배부, 검색어 조언 및 활동지 작성 순회 지원',
      defaultBalance: { subject: 65, librarian: 35 },
      preventsStigma: true,
    },
    lead_observe: {
      id: 'lead_observe',
      icon: '📋',
      label: '주도-관찰 수업 (과정중심평가 집중)',
      summary: '한 교사가 수업을 진행하는 동안 다른 교사가 평가 루브릭에 따라 학생들의 탐구·정보활용 과정을 정밀 관찰·기록합니다.',
      subjectTeacherRole: '핵심 탐구 과제 제시 및 모둠 토의 진행',
      librarianTeacherRole: '학생별 정보 탐색 태도, 사실·의견 판별 및 출처 표기 과정 관찰·피드백 기록',
      defaultBalance: { subject: 60, librarian: 40 },
      preventsStigma: true,
    },
  };

  /* ---------------- 4. 시간표 운영 5대 모델 (1차시 / 2차시 분리 협력형 포함) ---------------- */
  const SCHEDULE_MODELS = {
    fixed_40: {
      id: 'fixed_40',
      label: '고정형 시간표 (40분 · 1차시)',
      durationText: '40분 (1차시 표준 협력수업)',
      phaseMinutes: [8, 12, 12, 8],
      isSplitTwoSession: false,
      description: '정규 40분 차시 안에서 도입(8분)-전개1(12분)-전개2(12분)-정리(8분)로 알차게 운영하는 표준 시간표',
    },
    split_2session: {
      id: 'split_2session',
      label: '2차시 분리 협력형 (교과교사 1차시 40분 + 사서교사 1차시 40분)',
      durationText: '총 80분 (1차시 교과교사 40분 + 2차시 사서교사 40분)',
      phaseMinutes: [8, 24, 8, 8, 24, 8],
      isSplitTwoSession: true,
      description: '1차시 분량 부담을 줄여 1차시는 교과교사가 개념 탐구(40분)를, 2차시는 사서교사가 도서관 자료 탐색·정리(40분)를 맡아 차시당 활동 1개씩 여유 있게 운영하는 2차시 협력 모형',
    },
    block_80: {
      id: 'block_80',
      label: '블록형 시간표 (80분 · 2차시 연속 묶음)',
      durationText: '80분 (1~2차시 연속 블록타임)',
      phaseMinutes: [15, 25, 25, 15],
      isSplitTwoSession: false,
      description: '서가 직접 탐색과 심층 읽기, 모둠 산출물 제작·발표까지 충분한 시간을 확보하는 80분 연속 블록 수업',
    },
    flexible: {
      id: 'flexible',
      label: '탄력형 시간표 (교실 사전활동 + 도서관 본시 연동)',
      durationText: '40분 본시 + 사전·사후 탄력 연동',
      phaseMinutes: [7, 13, 13, 7],
      isSplitTwoSession: false,
      description: '교실에서 사전 질문 만들기를 마친 뒤 도서관으로 이동하여 자료 탐색과 개념 구조화에 집중하는 탄력 운영',
    },
    autonomous_creative: {
      id: 'autonomous_creative',
      label: '학교자율시간 · 창의적 체험활동 연계',
      durationText: '학교자율시간·창체 연계 프로젝트 (40~80분)',
      phaseMinutes: [10, 15, 15, 10],
      isSplitTwoSession: false,
      description: '2022 개정 교육과정 학교자율시간 또는 창의적 체험활동과 교과·도서관 수업을 통합한 주제 탐구 운영',
    },
  };

  /* ---------------- 5. 디지털·도서관 도구 활용 매트릭스 (현장 친화적 표현) ---------------- */
  const PICRAT_MATRIX = {
    PR: {
      code: 'PR',
      studentDimLabel: '자료 보기',
      teacherDimLabel: '화면 안내',
      surfaceLabel: '디지털 자료 화면 제시 (함께 보며 이해하기)',
      toolExamples: ['전자책(e-Book) 화면 공유', '수업 안내 슬라이드'],
      pedagogicalEffect: '그림책이나 읽기 자료를 큰 화면으로 함께 보며 학급 전체의 집중을 돕습니다.',
    },
    PA: {
      code: 'PA',
      studentDimLabel: '자료 보기',
      teacherDimLabel: '시청각 확장',
      surfaceLabel: '북트레일러·서가 위치 시각 안내',
      toolExamples: ['북트레일러 영상', '도서관 서가 위치 안내 그림', '어린이 백과'],
      pedagogicalEffect: '사진과 영상을 함께 보여 주어 단원 주제에 대한 호기심을 쉽게 깨웁니다.',
    },
    PT: {
      code: 'PT',
      studentDimLabel: '자료 보기',
      teacherDimLabel: '현장 연결',
      surfaceLabel: '작가·전문가 영상 및 온라인 현장 체험',
      toolExamples: ['작가·전문가 인터뷰 영상', '온라인 박물관·생태관 둘러보기'],
      pedagogicalEffect: '교실과 도서관에서 직접 가기 어려운 현장의 모습을 생생하게 살펴봅니다.',
    },
    IR: {
      code: 'IR',
      studentDimLabel: '직접 탐색',
      teacherDimLabel: '자료 찾기',
      surfaceLabel: '책 차례·찾아보기 및 어린이 사전 활용',
      toolExamples: ['어린이 백과사전·국어사전', '도서관 KDC 서가 안내판'],
      pedagogicalEffect: '학생이 핵심 낱말로 책의 차례·찾아보기와 사전에서 필요한 정보를 스스로 찾아냅니다.',
    },
    IA: {
      code: 'IA',
      studentDimLabel: '모둠 소통',
      teacherDimLabel: '공유 확장',
      surfaceLabel: '모둠 공유 활동판 및 자료 비교 활동',
      toolExamples: ['모둠 붙임쪽지 자료판', '사실·의견 나누기 활동판'],
      pedagogicalEffect: '모둠 친구들이 책에서 찾은 내용을 한눈에 모아 비교하고 함께 확인합니다.',
    },
    IT: {
      code: 'IT',
      studentDimLabel: '모둠 소통',
      teacherDimLabel: '함께 토의',
      surfaceLabel: '학급 의견 나누기 및 모둠 토의 보드',
      toolExamples: ['찬반 근거 공유 보드', '학급 의견 벽(붙임쪽지)'],
      pedagogicalEffect: '책과 자료에서 찾은 근거를 바탕으로 학급 친구들과 활발하게 의견을 나눕니다.',
    },
    CR: {
      code: 'CR',
      studentDimLabel: '표현 제작',
      teacherDimLabel: '기록 작성',
      surfaceLabel: '활동지·독서 기록장 작성',
      toolExamples: ['독서 기록장', '한 줄 요약 카드'],
      pedagogicalEffect: '읽고 알게 된 내용과 책 출처를 깔끔하게 정리하고 스스로 고쳐 씁니다.',
    },
    CA: {
      code: 'CA',
      studentDimLabel: '표현 제작',
      teacherDimLabel: '시각 정리',
      surfaceLabel: '생각 그물망·비교표 함께 만들기',
      toolExamples: ['모둠 생각 그물망 활동판', '벤다이어그램·프레이어 모델 활동지'],
      pedagogicalEffect: '찾은 사실들을 그림과 선으로 연결해 핵심 개념의 관계를 한눈에 정리합니다.',
    },
    CT: {
      code: 'CT',
      studentDimLabel: '표현 제작',
      teacherDimLabel: '공동 창작',
      surfaceLabel: '학급 공동 미니북·캠페인 포스터 제작',
      toolExamples: ['A4 8쪽 미니북 만들기', '출처를 담은 학급 포스터·전시물'],
      pedagogicalEffect: '학생들이 조사한 내용을 자기 말로 꾸며 친구들과 나누는 배움의 주체가 됩니다.',
    },
  };

  /* ---------------- 6. 사서교사 협력 역할 범위 옵션 ---------------- */
  const LIBRARIAN_ROLE_MODES = [
    {
      id: 'co_instruction_inquiry',
      label: '🌟 자료 탐색 및 비판적 읽기 공동 지도 (권장 · 5:5 대등 협력)',
      desc: 'KDC 서가 탐색, 사실·의견 구분, 믿을 만한 자료 확인 및 출처 적기까지 교과교사와 대등하게 수업을 함께 이끕니다.',
      badge: '4~5단계 공동수업',
      isBalanced: true,
    },
    {
      id: 'reading_feedback_coach',
      label: '📖 독서 전략 코칭 및 출처·저작권 피드백 집중 지원 (권장)',
      desc: '학생들의 눈높이 도서 매칭, 읽기 전략(KWLS·요약) 도움말 제공 및 출처 작성 피드백을 주도합니다.',
      badge: '3~4단계 협력수업',
      isBalanced: true,
    },
    {
      id: 'material_prep_only',
      label: '📚 단원 관련 도서 목록 준비 및 대출·비치 보조만 수행 (단순 자료준비)',
      desc: '수업 전 주제 도서 꾸러미 비치 및 대출만 지원합니다. (※ 선택 시 수업 완성도를 높이는 역할 추천 안내가 제공됩니다)',
      badge: '2단계 자료준비',
      isBalanced: false,
    },
  ];

  /* ---------------- 7. 기초학력·맞춤 지원 운영 방식 옵션 ---------------- */
  const SUPPORT_DELIVERY_MODES = [
    {
      id: 'station_rotation',
      label: '🔄 학급 2개 조 병렬·스테이션 및 모둠 순회 지도 (권장 · 위축 예방)',
      desc: '특정 학생을 따로 부르지 않고 학급 전체가 코너를 순환하며 두 교사에게 자연스럽게 맞춤형 도움을 받습니다.',
      safe: true,
    },
    {
      id: 'universal_scaffold',
      label: '🃏 전체 학생 대상 수준별 읽기 자료(그림책·낱말 카드) 함께 제공 (권장)',
      desc: '모든 모둠에 그림책·쉬운 설명글·핵심 낱말 카드를 함께 제공하여 부담 없이 스스로 이해하도록 돕습니다.',
      safe: true,
    },
    {
      id: 'pull_out',
      label: '⚠️ 특정 학생 별도 분리(개별 차출) 집중 보충지도',
      desc: '기초학력 지원 대상 학생만 별도 테이블로 분리하여 지도합니다. (※ 학생의 심리적 위축 예방을 위한 대안 안내가 작동합니다)',
      safe: false,
    },
  ];

  /* =====================================================================
   *  핵심 로직 1: 교과/단원 기반 도서관 탐구활동·자원 자동 결합 엔진
   *  bindEntitiesForCurriculum(kb, state)
   * ===================================================================== */
  function bindEntitiesForCurriculum(kb, state) {
    const subjKey = state.subjectKey || 'social';
    const subj = (kb && kb.subjectByKey && kb.subjectByKey[subjKey]) || (kb && kb.subjects && kb.subjects[0]) || { key: subjKey, short: '교과', areas: [] };
    const area = (subj.areas || []).find(a => a.id === state.areaId) || (subj.areas && subj.areas[0]) || { id: '', name: '', skills: [], knowledge: [] };
    const skillText = [...(state.skills || []), ...(area.skills || [])].join(' ');
    const topicText = `${state.topic || ''} ${(state.knowledge || []).join(' ')}`;

    const activeGenres = (Array.isArray(state.genres) && state.genres.length) ? state.genres : [state.genre || 'expository'];
    const scoredActivities = Object.values(INFO_ACTIVITIES_8)
      .map(act => {
        let score = 10;
        if (act.preferredSubjects.includes(subjKey)) score += 18;
        act.linkedSkills.forEach(kw => {
          if (skillText.includes(kw) || topicText.includes(kw)) score += 12;
        });
        if (activeGenres.includes('argument') && act.id === 'info_debate') score += 22;
        if (activeGenres.includes('compare') && act.id === 'info_analysis') score += 20;
        if (activeGenres.includes('cause') && (act.id === 'info_analysis' || act.id === 'info_experiment')) score += 18;
        if (activeGenres.includes('fiction') && (act.id === 'info_presentation' || act.id === 'info_synthesis')) score += 16;
        if (activeGenres.length >= 2 && act.id === 'info_analysis') score += 14;
        return { act, score };
      })
      .sort((a, b) => b.score - a.score);

    const primaryAct = (scoredActivities[0] && scoredActivities[0].act) || INFO_ACTIVITIES_8.info_search;
    const secondaryAct = (scoredActivities[1] && scoredActivities[1].act) || INFO_ACTIVITIES_8.info_analysis;

    const kdcList = global.Recommender && global.Recommender.recommendKDC
      ? global.Recommender.recommendKDC(subjKey, area.name, `${state.topic || ''} ${(state.knowledge || []).join(' ')}`)
      : [{ code: '300', name: '사회과학', sub: '300 사회과학 일반' }];

    const picratCode = state.picratCode || primaryAct.defaultPicrat || 'IA';
    const picratSpec = PICRAT_MATRIX[picratCode] || PICRAT_MATRIX.IA;

    const defaultSchedId = state.scheduleModel || (primaryAct.id === 'info_project' ? 'block_80' : 'fixed_40');
    const scheduleSpec = SCHEDULE_MODELS[defaultSchedId] || SCHEDULE_MODELS.fixed_40;

    const defaultApproachId = state.coTeachingApproach || (state.supportSlowLearners ? 'parallel_station' : 'team_coteaching');
    const approachSpec = CO_TEACHING_APPROACHES[defaultApproachId] || CO_TEACHING_APPROACHES.team_coteaching;

    return {
      subjectKey: subjKey,
      areaId: area.id,
      subjectStandardCode: state.subjStdCode || '',
      libraryStandardCode: state.libStdCode || '',
      recommendedInfoActivities: [primaryAct, secondaryAct],
      kdcCollections: kdcList,
      picratRecommendation: picratSpec,
      recommendedSchedule: scheduleSpec,
      recommendedApproach: approachSpec,
      mutualBenefitSummary: {
        forSubjectTeacher: `단원 탐구에 필요한 수준별 주제 도서 준비와 자료 판별·출처 지도를 사서교사와 함께 분담하여, 수업 준비 부담을 덜고 교과 핵심 개념 지도에 집중할 수 있습니다.`,
        forLibrarianTeacher: `『2022 도서관과 정보생활』 성취기준(${state.libStdCode || '정보활용'})을 ${subj.short || '교과'} 실제 단원 맥락과 연결하여 살아 있는 독서·정보 교육을 실현합니다.`,
        forStudents: `교과서 단일 지문을 넘어 학교도서관의 풍부한 도서(KDC ${kdcList[0] ? kdcList[0].code : '000'}번대)를 활용하며 격차 없이 주도적으로 탐구합니다.`,
      },
    };
  }

  /* =====================================================================
   *  핵심 로직 2: 역할 편중 방지 가드 (Role Parity Guard)
   *  validateRoleParity(state)
   * ===================================================================== */
  function validateRoleParity(state) {
    const isCoopTrack = (state.track || 'A') === 'A';
    const roleMode = state.librarianRoleMode || 'co_instruction_inquiry';
    const approachId = state.coTeachingApproach || 'team_coteaching';
    const approach = CO_TEACHING_APPROACHES[approachId] || CO_TEACHING_APPROACHES.team_coteaching;

    if (!isCoopTrack) {
      return {
        isValid: true,
        cooperationLevel: COOPERATION_LEVELS.level1_library_use,
        balanceScore: { subjectTeacherRatio: 100, librarianTeacherRatio: 0, parityIndex: 100 },
        warningMessage: null,
        suggestedRoles: [],
        recommendedRoleMode: 'co_instruction_inquiry',
        recommendedApproachId: 'team_coteaching',
      };
    }

    if (roleMode === 'material_prep_only') {
      return {
        isValid: false,
        cooperationLevel: COOPERATION_LEVELS.level2_material_prep,
        balanceScore: {
          subjectTeacherRatio: 85,
          librarianTeacherRatio: 15,
          parityIndex: 30,
        },
        warningMessage:
          "사서교사의 '정보탐색 전략' 또는 '독서 피드백' 지도가 함께 포함되면 수업 완성도가 높아집니다. 추천 협력 역할을 추가하시겠습니까?",
        suggestedRoles: [
          'KDC 주제 서가 탐색 및 핵심 낱말로 책 찾기 안내',
          '읽기 자료의 사실·의견 구분 및 믿을 만한 자료 확인 돕기',
          '인용 자료의 올바른 출처 적기 및 저작권 약속 지도',
        ],
        recommendedRoleMode: 'co_instruction_inquiry',
        recommendedApproachId: 'team_coteaching',
      };
    }

    let subjRatio = approach.defaultBalance.subject;
    let libRatio = approach.defaultBalance.librarian;
    if (roleMode === 'reading_feedback_coach' && subjRatio === 50) {
      subjRatio = 55;
      libRatio = 45;
    }
    const diff = Math.abs(subjRatio - libRatio);
    const parityIndex = Math.max(0, 100 - diff * 2);

    const coopLevel =
      state.scheduleModel === 'autonomous_creative'
        ? COOPERATION_LEVELS.level5_transdisciplinary
        : roleMode === 'co_instruction_inquiry'
          ? COOPERATION_LEVELS.level4_co_teaching
          : COOPERATION_LEVELS.level3_instruction_support;

    return {
      isValid: true,
      cooperationLevel: coopLevel,
      balanceScore: {
        subjectTeacherRatio: subjRatio,
        librarianTeacherRatio: libRatio,
        parityIndex,
      },
      warningMessage: null,
      suggestedRoles: [
        'KDC 서가 탐색 및 사실·의견 구분 공동 지도',
        '모둠별 읽기 전략 도움말 제공 및 출처 적기 피드백',
      ],
      recommendedRoleMode: roleMode,
      recommendedApproachId: approachId,
    };
  }

  /* =====================================================================
   *  핵심 로직 3: 낙인효과 방지 가드 (Anti-Stigma Guard)
   *  detectStigmaRisk(state)
   * ===================================================================== */
  function detectStigmaRisk(state) {
    const isCoopTrack = (state.track || 'A') === 'A';
    const includeSupport = Boolean(state.supportSlowLearners);
    const deliveryMode = state.supportDeliveryMode || 'station_rotation';

    if (isCoopTrack && includeSupport && deliveryMode === 'pull_out') {
      return {
        hasRisk: true,
        riskLevel: 'high',
        warningMessage:
          "학생의 심리적 위축(낙인감)을 예방하기 위해, 학급을 2개 조로 나누어 지도하는 '병렬·스테이션 수업'이나 모둠 순회 지도를 권장합니다.",
        recommendedApproachId: 'parallel_station',
        recommendedDeliveryMode: 'station_rotation',
        alternativeGuidance:
          '특정 학생을 별도로 분리하지 않고 학급 전체를 2개 코너(교과 탐구 코너 / 도서관 책 탐색 코너)로 나누어 순환 지도하면, 모든 학생이 위축감 없이 맞춤형 읽기 도움을 받을 수 있습니다.',
      };
    }

    return {
      hasRisk: false,
      riskLevel: 'none',
      warningMessage: null,
      recommendedApproachId: state.coTeachingApproach || 'parallel_station',
      recommendedDeliveryMode: deliveryMode === 'pull_out' ? 'station_rotation' : deliveryMode,
      alternativeGuidance: includeSupport
        ? '학급 전체 모둠 순회 지도 및 수준별 읽기 자료(그림책·쉬운 설명글·핵심 낱말 카드) 제공으로 심리적 위축 없는 맞춤형 지원이 적용되었습니다.'
        : '전체 학생 대상 핵심 낱말 사전과 단계별 도움 질문이 기본 제공됩니다.',
    };
  }

  /* =====================================================================
   *  핵심 로직 4: 위저드 5단계 상태 검증 파이프라인
   *  validateTranslationStep(targetStep, state, kb)
   * ===================================================================== */
  function validateTranslationStep(targetStep, state, kb) {
    const step = Math.min(5, Math.max(1, +targetStep || 1));
    const autoResolvedNotes = [];
    const bound = bindEntitiesForCurriculum(kb, state);

    // Step 2+: 도서관 협력 탐구 과제 및 성취기준 기본 바인딩 점검
    if (step >= 2 && state.track === 'A') {
      if (!state.infoActivities || !state.infoActivities.length) {
        state.infoActivities = bound.recommendedInfoActivities.map(a => a.id);
      }
      if (!state.picratCode) {
        state.picratCode = bound.picratRecommendation.code;
      }
    }

    // Step 4+: 협력수업 형태 및 시간표 기본값 보장
    if (step >= 4 && state.track === 'A') {
      if (!state.coTeachingApproach) {
        state.coTeachingApproach = bound.recommendedApproach.id;
      }
      if (!state.scheduleModel) {
        state.scheduleModel = bound.recommendedSchedule.id;
      }
      if (!state.librarianRoleMode) {
        state.librarianRoleMode = 'co_instruction_inquiry';
      }
    }

    const roleParityGuard = validateRoleParity(state);
    const antiStigmaGuard = detectStigmaRisk(state);

    // Step 5(최종 결과)로 이동할 때 역할 편중이나 낙인 위험이 감지되면 인터셉터 모달 요청
    const requiresTeacherConfirmation =
      step === 5 && state.track === 'A' && (!roleParityGuard.isValid || antiStigmaGuard.hasRisk);

    return {
      step,
      passed: !requiresTeacherConfirmation,
      autoResolvedNotes,
      boundResource: bound,
      roleParityGuard,
      antiStigmaGuard,
      requiresTeacherConfirmation,
    };
  }

  /* =====================================================================
   *  핵심 로직 5: 통합 지도안 패키징 엔진
   *  punctualizeLessonPlan(formData, kb, basePlan, readingText)
   * ===================================================================== */
  function punctualizeLessonPlan(formData, kb, basePlan, readingText) {
    if (!basePlan) return basePlan;
    const bound = bindEntitiesForCurriculum(kb, formData);
    const parity = validateRoleParity(formData);
    const stigma = detectStigmaRisk(formData);

    const pickedActIds =
      Array.isArray(formData.infoActivities) && formData.infoActivities.length
        ? formData.infoActivities
        : bound.recommendedInfoActivities.map(a => a.id);
    const infoActivities = pickedActIds
      .map(id => INFO_ACTIVITIES_8[id])
      .filter(Boolean);
    if (!infoActivities.length) {
      infoActivities.push(INFO_ACTIVITIES_8.info_search, INFO_ACTIVITIES_8.info_analysis);
    }

    const approachId = formData.coTeachingApproach || bound.recommendedApproach.id;
    const coTeachingApproach = CO_TEACHING_APPROACHES[approachId] || CO_TEACHING_APPROACHES.team_coteaching;

    const scheduleId = formData.scheduleModel || bound.recommendedSchedule.id;
    const scheduleModel = SCHEDULE_MODELS[scheduleId] || SCHEDULE_MODELS.fixed_40;

    const picratCode = formData.picratCode || bound.picratRecommendation.code;
    const picratIntegration = PICRAT_MATRIX[picratCode] || PICRAT_MATRIX.IA;

    const kdcCodes = (basePlan.kdcRecommendations || []).map(k => `KDC ${k.code}(${k.name})`).join(', ') || 'KDC 주제 서가';
    const actLabels = infoActivities.map(a => a.label).join(' · ');
    const grade = +(basePlan.grade || formData.grade || 4);
    const isLowGrade = grade <= 2;

    const subjectTeacherRoles = [
      `${basePlan.subjectShort || '교과'} 성취기준(${basePlan.subjectStandard ? basePlan.subjectStandard.code : ''}) 핵심 개념(${(basePlan.conceptualFrame ? basePlan.conceptualFrame.macroConcepts : []).join('·')}) 안내 및 질문`,
      coTeachingApproach.subjectTeacherRole,
      isLowGrade
        ? `학생 눈높이 핵심 내용 정리 및 생활 속 실천 다짐 돕기`
        : `핵심 원리 문장 정리 및 생활 적용·과정중심 평가 피드백`,
    ];

    const librarianTeacherRoles =
      formData.librarianRoleMode === 'material_prep_only'
        ? [
            isLowGrade
              ? `단원 주제 그림책·어린이 책 꾸러미 사전 준비 및 대출 지원`
              : `단원 연계 주제 도서 꾸러미(${kdcCodes}) 사전 비치 및 대출 지원`,
          ]
        : isLowGrade
          ? [
              `『2022 도서관과 정보생활』(${basePlan.libraryStandard ? basePlan.libraryStandard.code : ''}) 연계 그림책·어린이 책 탐색 지도`,
              `도서관 코너 안내, 책 표지·그림 살펴보기 및 즐거운 독서 활동 지원`,
              `책 제목·지은이 말해보기와 도서관 이용 약속 마무리 지도`,
            ]
          : [
              `『2022 도서관과 정보생활』(${basePlan.libraryStandard ? basePlan.libraryStandard.code : ''}) 연계 【${actLabels}】 전략 지도`,
              coTeachingApproach.librarianTeacherRole,
              grade >= 5
                ? `믿을 만한 자료인지 확인하기(출처·시기·근거) 및 저작권·출처 적기 지도`
                : `사실과 의견 구분 돕기 및 책 제목·지은이 출처 적기 지도`,
            ];

    const inclusiveSupportPlan = {
      enabled: Boolean(formData.supportSlowLearners),
      deliveryMode: formData.supportDeliveryMode || 'station_rotation',
      modeLabel: formData.supportSlowLearners
        ? (formData.supportDeliveryMode === 'pull_out'
            ? '개별 보충 지원 (※ 병렬·스테이션 모둠 순회 권장)'
            : formData.supportDeliveryMode === 'universal_scaffold'
              ? '전체 모둠 수준별 읽기 자료(그림책·어휘 카드) 함께 제공'
              : '학급 2개 조 병렬·스테이션 및 모둠 순회 맞춤형 지도 (위축 예방)')
        : '전체 학생 대상 핵심 낱말 사전 및 단계별 도움 질문 제공',
      scaffoldingNote: stigma.alternativeGuidance,
    };

    // Track A(협력수업)일 때 선택된 시간표 모델(1차시 40분 / 2차시 분리 협력형 / 80분 블록 등)을 타임라인에 반영
    let updatedTimeline = Array.isArray(basePlan.timeline) ? [...basePlan.timeline] : [];
    if (basePlan.track === 'A' && scheduleModel.isSplitTwoSession && !basePlan.isAiGenerated) {
      // 2차시 분리 협력형: 1차시 교과교사 주도(40분, 활동 1개 집중) + 2차시 사서교사 주도(40분, 활동 1개 집중)
      const strats = basePlan.strategies || [];
      const s1 = strats[0] || (updatedTimeline[1] && updatedTimeline[1].strategy) || { name: '핵심 탐구', prompts: [], act: '핵심 개념을 정리한다.' };
      const n = strats.length;
      // 4개를 고르면 차시마다 2개씩: 1차시(s1, s1b) · 2차시(s2, s2b)
      const s1b = n >= 4 ? strats[1] : s1;
      const s2 = n >= 4 ? strats[2] : (strats[1] || s1);
      const s2b = n >= 4 ? strats[3] : (n === 3 ? strats[2] : s2);
      const wsNo = st => ['①', '②', '③', '④'][Math.max(0, strats.findIndex(x => x.id === st.id))];
      const extraRow = (row, st) => {
        row.strategy = st;
        row.subPhase += ` · 【${st.name}】`;
        row.studentActivity.push(`• 【${st.name}】 ${st.act || '활동지에 내용을 정리한다.'}`);
        row.materials.push(`활동지 ${wsNo(st)} (${st.name})`);
      };
      const primaryAct = infoActivities[0] || INFO_ACTIVITIES_8.info_search;
      const secondaryAct = infoActivities[1] || primaryAct;
      const toolName = picratIntegration.toolExamples[0] || '공유 활동 보드';
      const cf = basePlan.conceptualFrame || { macroConcepts: ['개념1', '개념2'], conceptualQ: '', generalization: '' };
      const c1 = (cf.macroConcepts && cf.macroConcepts[0]) || '핵심 개념';
      const c2 = (cf.macroConcepts && cf.macroConcepts[1]) || '관계';
      const topic = basePlan.topic || '수업 주제';
      const rTitle = (readingText && readingText.title) || '수업용 읽기 자료';

      updatedTimeline = [
        {
          phase: '1차시 · 도입',
          subPhase: '교과교사 주도 · 관계 맺기 및 탐구 질문 확인',
          time: '8분',
          strategy: s1,
          subjectTeacher: [
            `• [1차시 · 교실] '${topic}' 관련 생활 사례나 사진을 제시하며 학생들의 경험을 떠올리게 한다.`,
            `• 오늘의 핵심 개념(${c1}, ${c2})과 탐구 질문("${cf.conceptualQ || ''}")을 칠판에 안내한다.`,
          ],
          librarianTeacher: [
            `• [사전 자료 연계] 교과교사와 사전 협의한 단원 추천 도서 꾸러미(${kdcCodes}) 및 읽기 자료를 미리 준비해 둔다.`,
          ],
          studentActivity: [
            `• 사진과 생활 경험을 떠올리며 오늘 배울 핵심 개념과 탐구 질문을 확인한다.`,
          ],
          materials: [`도입 사진·그림 자료`, `핵심 개념 카드`],
          assessment: `경험 연결 및 탐구 질문 이해 관찰`,
        },
        {
          phase: '1차시 · 전개',
          subPhase: `교과교사 주도 · 읽기 자료 탐구 (${s1.name})`,
          time: '24분',
          strategy: s1,
          subjectTeacher: [
            `• [교과 핵심 활동 1개 집중] 수업용 읽기 자료(「${rTitle}」)를 함께 읽고 어려운 낱말을 짚어 준다.`,
            `• 【${s1.name}】 활동으로 글 속 핵심 사실과 '${c1}'·'${c2}'의 관계를 차근차근 정리하도록 이끈다.`,
            `• 발문: "${(s1.prompts && s1.prompts[0]) || `'${topic}'에서 가장 중요한 사실은 무엇인가요?`}"`,
          ],
          librarianTeacher: [
            `• [2차시 연계 준비] 학생들이 1차시에서 찾은 궁금증을 바탕으로 2차시 도서관 탐색 활동지를 맞춘다.`,
          ],
          studentActivity: [
            `• 읽기 자료(「${rTitle}」)를 천천히 읽으며 핵심 내용에 표시한다.`,
            `• ${s1.act || '활동지 ①에 핵심 내용을 정리한다.'}`,
          ],
          materials: [`수업용 읽기 자료`, `활동지 ${wsNo(s1)} (${s1.name})`],
          assessment: `읽기 자료 핵심 사실 파악 및 개념 정리 관찰`,
        },
        {
          phase: '1차시 · 정리',
          subPhase: '교과교사 주도 · 1차시 정리 및 도서관 질문 정하기',
          time: '8분',
          strategy: s1,
          subjectTeacher: [
            `• 1차시에서 알게 된 교과 핵심 내용을 학생들의 말로 정리한다.`,
            `• 다음 시간(2차시) 도서관에서 책으로 더 알아보고 싶은 질문 1~2가지를 모둠별로 적게 한다.`,
          ],
          librarianTeacher: [
            `• 학생들이 만든 도서관 탐색 질문을 전달받아 2차시 서가 탐색 활동에 반영한다.`,
          ],
          studentActivity: [
            `• 1차시 배움을 한 문장으로 정리하고, 2차시 도서관에서 찾을 질문을 적는다.`,
          ],
          materials: [`도서관 탐색 질문 카드`],
          assessment: `탐구 질문 작성 확인`,
        },
        {
          phase: '2차시 · 도입',
          subPhase: `사서교사 주도 · 도서관 탐구 안내 (${primaryAct.label})`,
          time: '8분',
          strategy: s2,
          subjectTeacher: [
            `• [2차시 · 도서관] 1차시에서 정한 모둠별 탐구 질문을 다시 떠올리며 2차시 목표를 연결해 준다.`,
          ],
          librarianTeacher: [
            `• [2차시 · 도서관 주도] ${basePlan.libraryStandard ? basePlan.libraryStandard.code : ''} 성취기준과 연계하여 오늘 진행할 【${primaryAct.label}】 및 【${s2.name}】 활동을 안내한다.`,
            isLowGrade
              ? `• 도서관 그림책·주제 책 코너 위치와 책 고르는 약속을 쉽고 친근하게 설명한다.`
              : `• ${kdcCodes} 서가 위치와 책의 차례·찾아보기로 필요한 내용을 찾는 방법을 시범 보인다.`,
          ],
          studentActivity: [
            `• 1차시 질문을 확인하고, 도서관에서 어떤 서가와 책을 살펴볼지 계획을 세운다.`,
          ],
          materials: [isLowGrade ? `도서관 코너 안내 그림` : `KDC 주제 분류표 안내판`, `1차시 질문 카드`],
          assessment: `자료 탐색 계획 수립 관찰`,
        },
        {
          phase: '2차시 · 전개',
          subPhase: `사서교사 주도 · 도서관 자료 탐색 및 정리 (${s2.name})`,
          time: '24분',
          strategy: s2,
          subjectTeacher: [
            `• [모둠 순회 협력] 모둠을 순회하며 책에서 찾은 내용이 1차시 교과 핵심 개념(${c1}·${c2})과 잘 연결되는지 돕는다.`,
          ],
          librarianTeacher: [
            `• [도서관 핵심 활동 1개 집중] 【${s2.name}】 활동과 ${toolName}을(를) 활용해 도서관 책에서 찾은 내용을 정리하고 ${isLowGrade ? '책 제목과 지은이를' : '사실·의견 구분 및 출처를'} 바르게 기록하도록 지도한다.`,
            ...((Array.isArray(basePlan.selectedLibraryBooks) && basePlan.selectedLibraryBooks.length)
              ? [`• [우리 학교 소장 교재 활용] 학교도서관 소장 도서 『${basePlan.selectedLibraryBooks[0].title}』${basePlan.selectedLibraryBooks[0].callNo ? ` [청구기호 ${basePlan.selectedLibraryBooks[0].callNo}]` : ''}${basePlan.selectedLibraryBooks.length > 1 ? ` 외 ${basePlan.selectedLibraryBooks.length - 1}권` : ''}을(를) 함께 펼치며 탐구 근거를 찾도록 안내한다.`]
              : []),
            `• 발문: "${(s2.prompts && s2.prompts[0]) || '책에서 찾은 근거와 출처를 활동지에 바르게 정리했나요?'}"`,
            ...(formData.supportSlowLearners && formData.supportDeliveryMode !== 'pull_out'
              ? [`• [맞춤 배려] 모든 모둠에 그림책·시각 자료를 함께 비치하여 읽기 부담을 덜어 준다.`]
              : []),
          ],
          studentActivity: [
            isLowGrade
              ? `• 서가에서 주제 그림책·어린이 책을 찾아 읽고 기억에 남는 내용을 정리한다.`
              : `• 주제 서가에서 찾은 책의 핵심 정보를 비교·정리하고 참고한 책의 출처를 적는다.`,
            `• ${s2.act || '활동지에 탐구 내용을 정리한다.'}`,
          ],
          materials: [
            ...((Array.isArray(basePlan.selectedLibraryBooks) && basePlan.selectedLibraryBooks.length)
              ? basePlan.selectedLibraryBooks.slice(0, 2).map(b => `우리 학교 소장 도서『${b.title}』${b.callNo ? `(${b.callNo})` : ''}`)
              : [isLowGrade ? `주제 그림책 꾸러미` : `${kdcCodes} 주제 도서 꾸러미`]),
            `활동지 ${wsNo(s2)} (${s2.name})`,
            toolName,
          ],
          assessment: isLowGrade ? `주제 책 찾기 및 내용 정리 관찰` : `자료 탐색·정리 완성도 및 출처 표기 확인`,
        },
        {
          phase: '2차시 · 정리',
          subPhase: `공동 마무리 · 핵심 원리 완성 및 독서 확장 (${secondaryAct.label})`,
          time: '8분',
          strategy: s2,
          subjectTeacher: [
            `• [핵심 원리 정리] 1~2차시 발견을 모아 오늘의 핵심 이해 문장("${cf.generalization || ''}")을 학생들의 말로 완성한다.`,
          ],
          librarianTeacher: [
            `• [독서 확장] 모둠 발표를 격려하고, 오늘 주제와 이어지는 후속 추천 서가(${kdcCodes})를 안내한다.`,
          ],
          studentActivity: [
            `• 1~2차시에서 완성한 활동지와 핵심 문장을 친구들과 나누고 더 읽고 싶은 책을 기록한다.`,
          ],
          materials: [`완성 활동지`, `후속 추천 도서 안내판`],
          assessment: `핵심 원리 이해 및 출처·자기점검 평가`,
        },
      ];
      if (s1b.id !== s1.id) extraRow(updatedTimeline[2], s1b);
      if (s2b.id !== s2.id) extraRow(updatedTimeline[5], s2b);
    } else if (basePlan.track === 'A' && updatedTimeline.length === 4 && !basePlan.isAiGenerated) {
      const [m1, m2, m3, m4] = scheduleModel.phaseMinutes;
      const primaryAct = infoActivities[0] || INFO_ACTIVITIES_8.info_search;
      const secondaryAct = infoActivities[1] || primaryAct;
      const toolName = picratIntegration.toolExamples[0] || '공유 활동 보드';

      updatedTimeline = updatedTimeline.map((row, idx) => {
        const cloned = {
          ...row,
          subjectTeacher: [...(row.subjectTeacher || [])],
          librarianTeacher: [...(row.librarianTeacher || [])],
          studentActivity: [...(row.studentActivity || [])],
          materials: [...(row.materials || [])],
        };

        if (idx === 0) {
          cloned.time = `${m1}분`;
          cloned.subPhase = isLowGrade
            ? `관계 맺기 · 궁금한 점 떠올리기 (${primaryAct.label})`
            : `관계 맺기 · 도서관 탐구과제(${primaryAct.label}) 정하기`;
        } else if (idx === 1) {
          cloned.time = `${m2}분`;
          cloned.subPhase = `조사하기 · 【${primaryAct.label}】 및 자료 탐색`;
          if (approachId === 'parallel_station') {
            cloned.subjectTeacher.push(`• [스테이션 A 운영] 1조 모둠과 함께 읽기 자료의 핵심 내용과 사실을 먼저 살펴본다.`);
            cloned.librarianTeacher.push(isLowGrade
              ? `• [스테이션 B 운영] 2조 모둠과 함께 그림책·주제 책 코너에서 어울리는 책을 고르고 살펴본다.`
              : `• [스테이션 B 운영] 2조 모둠과 함께 KDC 서가 탐색 및 수준별 도서에서 핵심 정보를 찾는다.`);
          } else if (approachId === 'strategy_supplement') {
            cloned.librarianTeacher.push(`• [독서전략 보충] 모둠을 순회하며 핵심 낱말 카드와 읽기·요약 도움말을 지원한다.`);
          }
          if (formData.supportSlowLearners && formData.supportDeliveryMode !== 'pull_out') {
            cloned.librarianTeacher.push(`• [맞춤 배려] 모든 모둠에 그림책·시각 자료가 포함된 도서 꾸러미를 자연스럽게 제공하여 읽기 부담을 덜어 준다.`);
          }
        } else if (idx === 2) {
          cloned.time = `${m3}분`;
          cloned.subPhase = `조직하기 · 【${secondaryAct.label}】 및 내용 정리`;
          cloned.librarianTeacher.push(`• [도구 활용] ${toolName}을(를) 활용하여 모둠별로 찾은 내용${isLowGrade ? '과 책 제목을' : '과 출처를'} 한눈에 정리하도록 돕는다.`);
          if (approachId === 'parallel_station') {
            cloned.studentActivity.push(`• 스테이션 A·B를 번갈아 참여하며 모든 모둠이 책 탐색과 내용 정리를 고르게 완성한다.`);
          }
          if (!cloned.materials.includes(toolName)) {
            cloned.materials.push(toolName);
          }
        } else if (idx === 3) {
          cloned.time = `${m4}분`;
          cloned.subPhase = isLowGrade
            ? `마무리 · 생각 나누기와 도서관 약속`
            : `정리 · 출처 확인 및 배움 돌아보기`;
        }
        return cloned;
      });
    }

    const updatedModelName =
      basePlan.track === 'A'
        ? `${coTeachingApproach.label} × 도서관 탐구(${actLabels}) 통합 모형 (${scheduleModel.label})`
        : basePlan.modelName;

    return {
      ...basePlan,
      modelName: updatedModelName,
      duration: basePlan.track === 'A' ? scheduleModel.durationText : basePlan.duration,
      timeline: updatedTimeline,
      cooperationDesignMeta: {
        cooperationLevel: parity.cooperationLevel,
        infoActivities,
        coTeachingApproach,
        scheduleModel,
        picratIntegration,
        mutualBenefitSummary: bound.mutualBenefitSummary,
        roleBalance: {
          subjectTeacherRatio: parity.balanceScore.subjectTeacherRatio,
          librarianTeacherRatio: parity.balanceScore.librarianTeacherRatio,
          parityIndex: parity.balanceScore.parityIndex,
          subjectTeacherRoles,
          librarianTeacherRoles,
        },
        inclusiveSupportPlan,
        quickConsultationChecklist: {
          preLesson3Min: [
            `[성취기준 연계] ${basePlan.subjectShort} ${basePlan.subjectStandard ? basePlan.subjectStandard.code : ''} × 도서관과 정보생활 ${basePlan.libraryStandard ? basePlan.libraryStandard.code : ''} 핵심 탐구 질문 합의`,
            `[역할 분담 확정] '${coTeachingApproach.label}' 방식으로 교과교사(${parity.balanceScore.subjectTeacherRatio}%)·사서교사(${parity.balanceScore.librarianTeacherRatio}%) 진행 구간 확인`,
            `[자료·도구 준비] ${kdcCodes} 도서 꾸러미, 다층 수준별 읽기 자료 및 ${picratIntegration.toolExamples[0] || '활동지'} 점검`,
          ],
          postLesson2Min: [
            `[배움 목표 도달] 학생들의 일반화 문장 도출 수준 및 표준 출처 표기 정확도 함께 확인`,
            `[후속 연계 기록] 모둠 순회 중 발견한 우수 탐구 사례 및 다음 차시 독서·보충 지원 메모`,
          ],
        },
      },
    };
  }

  global.CooperationEngine = {
    COOPERATION_LEVELS,
    INFO_ACTIVITIES_8,
    CO_TEACHING_APPROACHES,
    SCHEDULE_MODELS,
    PICRAT_MATRIX,
    LIBRARIAN_ROLE_MODES,
    SUPPORT_DELIVERY_MODES,
    bindEntitiesForCurriculum,
    validateRoleParity,
    detectStigmaRisk,
    validateTranslationStep,
    punctualizeLessonPlan,
  };
})(window);
