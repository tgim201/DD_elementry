/**
 * 초등 도서관협력수업 통합 설계 엔진 (TypeScript Reference Module)
 *
 * [설계 원칙: Black Box 캡슐화]
 * - 내부 로직은 이효순(2025), 이병기(2023), 장재홍 외(2022)의 학술 모델을 엄격히 따르되,
 *   사용자 화면(UI 문자열, 알림 메시지, 지도안 출력 텍스트)에는 학술 용어를 절대 노출하지 않습니다.
 * - 모든 출력 문자열은 현장 교사 친화적 표면 용어(성취기준 연계, 도서관 탐구활동,
 *   교사 간 역할 분담, 시간표/블록타임, 협력 지도안 생성 등)로만 제공됩니다.
 */

import {
  BoundCurriculumResource,
  CooperationLevelId,
  CooperationLevelSpec,
  CoTeachingApproachId,
  CoTeachingApproachSpec,
  InfoActivityId,
  InfoActivitySpec,
  LibrarianRoleMode,
  PicratCode,
  PicratToolSpec,
  PunctualizedLessonPlan,
  RoleParityValidationResult,
  ScheduleModelId,
  ScheduleModelSpec,
  StepValidationResult,
  StigmaRiskDetectionResult,
} from './inquiryTypes';

/* ============================================================================
 * 1. 이병기(2023) 도서관협력수업 5대 차원 마스터 사전 (표면 용어 캡슐화)
 * ============================================================================ */

export const COOPERATION_LEVELS: Record<CooperationLevelId, CooperationLevelSpec> = {
  level1_library_use: {
    id: 'level1_library_use',
    step: 1,
    label: '1단계: 도서관 시설·공간 활용 수업',
    description: '담임(교과)교사가 도서관 공간과 기본 장서를 활용하여 단독으로 수업을 운영하는 단계',
    isBalancedCoTeaching: false,
  },
  level2_material_prep: {
    id: 'level2_material_prep',
    step: 2,
    label: '2단계: 단원 맞춤 자료준비 협력',
    description: '사서교사가 교과 단원에 알맞은 주제 도서 꾸러미와 서가 환경을 사전에 구성·지원하는 단계',
    isBalancedCoTeaching: false,
  },
  level3_instruction_support: {
    id: 'level3_instruction_support',
    step: 3,
    label: '3단계: 정보탐색·독서전략 부분 협력',
    description: '차시 중 자료 탐색 및 독서 전략 안내 구간을 사서교사가 맡아 교과 수업을 지원하는 단계',
    isBalancedCoTeaching: true,
  },
  level4_co_teaching: {
    id: 'level4_co_teaching',
    step: 4,
    label: '4단계: 정보활용×교과 공동수업 (권장 표준)',
    description: '교과 성취기준과 도서관과 정보생활 성취기준을 결합하여 사전협의·수업·평가를 대등하게 함께 진행하는 단계',
    isBalancedCoTeaching: true,
  },
  level5_transdisciplinary: {
    id: 'level5_transdisciplinary',
    step: 5,
    label: '5단계: 범교과 통합 프로젝트 교육과정',
    description: '학교자율시간·창의적 체험활동 및 복수 교과를 도서관 탐구 프로젝트로 통합 운영하는 심화 단계',
    isBalancedCoTeaching: true,
  },
};

export const INFO_ACTIVITIES_8: Record<InfoActivityId, InfoActivitySpec> = {
  info_presentation: {
    id: 'info_presentation',
    label: '정보제시·안내',
    description: '단원 도입에 필요한 핵심 배경지식과 북트레일러·그림책·주제 자료를 제시하고 안내하는 활동',
    preferredSubjects: ['integrated', 'korean', 'moral', 'music', 'art'],
    linkedSkills: ['관찰하기', '살펴보기', '이해하기', '경청하기', '감상하기'],
    defaultPicrat: 'PA',
    recommendedTools: ['디지털 그림책 큐레이션 보드', '청구기호·서가 위치 시각화 안내도'],
  },
  info_search: {
    id: 'info_search',
    label: '정보탐색·조사',
    description: '한국십진분류표(KDC)와 도서관 검색대(OPAC), 키워드 검색을 활용해 문제 해결에 필요한 자료를 직접 찾아내는 활동',
    preferredSubjects: ['social', 'science', 'korean', 'practical', 'integrated'],
    linkedSkills: ['조사하기', '찾기', '탐색하기', '수집하기', '선별하기'],
    defaultPicrat: 'IA',
    recommendedTools: ['학교도서관 온라인 검색(OPAC)', '모둠 공유 디지털 정보 장바구니(패들렛)'],
  },
  info_analysis: {
    id: 'info_analysis',
    label: '정보분석·자료해석',
    description: '수집한 복수의 자료에서 사실과 의견을 구분하고 정보원의 신뢰성(CRAAP)과 인과·비교 구조를 해석하는 활동',
    preferredSubjects: ['social', 'science', 'math', 'korean', 'moral'],
    linkedSkills: ['비교하기', '분석하기', '구분하기', '분류하기', '추론하기', '해석하기', '비판하기'],
    defaultPicrat: 'IA',
    recommendedTools: ['디지털 벤다이어그램·비교 매트릭스', '팩트체크(CRAAP) 상호점검 보드'],
  },
  info_synthesis: {
    id: 'info_synthesis',
    label: '정보종합·표현제작',
    description: '여러 자료에서 추출한 핵심 근거를 통합하여 개념도, 카드뉴스, 미니북 등 자신의 언어로 재구성하고 출처를 밝히는 활동',
    preferredSubjects: ['korean', 'social', 'art', 'music', 'english', 'practical'],
    linkedSkills: ['종합하기', '조직하기', '표현하기', '제작하기', '쓰기', '요약하기'],
    defaultPicrat: 'CT',
    recommendedTools: ['공동 편집 디지털 북·포스터 제작 도구', '표준 출처 표기 자동 점검표'],
  },
  info_simulation: {
    id: 'info_simulation',
    label: '정보탐구·모의활동',
    description: '역사적 사건, 경제 선택, 의사소통 맥락 등을 역할극이나 모의 상황으로 설정하여 자료 기반 해결책을 시연하는 활동',
    preferredSubjects: ['social', 'moral', 'english', 'pe', 'integrated'],
    linkedSkills: ['시연하기', '역할극하기', '소통하기', '공감하기', '적용하기'],
    defaultPicrat: 'IT',
    recommendedTools: ['역할별 관점 자료 카드 세트', '모의 의사결정 실시간 투표 보드'],
  },
  info_experiment: {
    id: 'info_experiment',
    label: '정보탐구·실험관찰',
    description: '자연 현상이나 수학·과학적 원리에 대한 실험·관찰 결과를 도서관의 과학 백과·도감 자료와 대조하여 검증하는 활동',
    preferredSubjects: ['science', 'math', 'practical', 'integrated'],
    linkedSkills: ['실험하기', '관찰하기', '측정하기', '검증하기', '설계하기'],
    defaultPicrat: 'CA',
    recommendedTools: ['실험·도감 교차검증 기록 시트', '과학·수학 개념 시각화 시뮬레이터'],
  },
  info_project: {
    id: 'info_project',
    label: '정보탐구·프로젝트',
    description: '실생활 및 지역사회의 복합 문제를 해결하기 위해 질문 수립부터 자료 조사, 산출물 제작, 실천 캠페인까지 수행하는 활동',
    preferredSubjects: ['social', 'science', 'practical', 'integrated', 'art'],
    linkedSkills: ['계획하기', '설계하기', '문제 해결하기', '실천하기', '제안하기'],
    defaultPicrat: 'CT',
    recommendedTools: ['모둠 프로젝트 칸반 보드', '우리 학교·마을 문제해결 디지털 아카이브'],
  },
  info_debate: {
    id: 'info_debate',
    label: '정보탐구·토론',
    description: '논쟁적 질문에 대해 도서관 장서와 통계 자료에서 찬반 논거를 수집·검증하고 민주적 절차에 따라 토의·토론하는 활동',
    preferredSubjects: ['korean', 'social', 'moral', 'science'],
    linkedSkills: ['토론하기', '토의하기', '주장하기', '근거 들기', '판단하기', '조정하기'],
    defaultPicrat: 'IT',
    recommendedTools: ['찬반 근거·출처 아카이빙 보드', '토론 숙의 생각 변화 그래프'],
  },
};

export const CO_TEACHING_APPROACHES: Record<CoTeachingApproachId, CoTeachingApproachSpec> = {
  team_coteaching: {
    id: 'team_coteaching',
    label: '팀티칭·코티칭 수업 (권장)',
    summary: '교과교사와 사서교사가 한 공간에서 동시에 대화를 주고받듯 교과 개념 탐구와 정보활용 전략을 함께 진행합니다.',
    subjectTeacherRole: '교과 핵심 개념 발문, 실생활 맥락 제시 및 일반화 원리 도출 주도',
    librarianTeacherRole: 'KDC 탐색 전략 시범, 사실·의견 판별(CRAAP) 코칭 및 출처 윤리 지도 주도',
    defaultBalance: { subject: 50, librarian: 50 },
    preventsStigma: true,
  },
  parallel_station: {
    id: 'parallel_station',
    label: '병렬·스테이션 수업 (위축 예방·모둠 순회 최적)',
    summary: '학급을 2개 조(또는 스테이션)로 나누어 [교과 개념 탐구 코너]와 [도서관 자료 탐색·독서 코너]를 교차 운영합니다.',
    subjectTeacherRole: '스테이션 A에서 교과 텍스트 분석 및 개념 구조화(개념도·비교표) 집중 지도',
    librarianTeacherRole: '스테이션 B에서 OPAC·서가 탐색, 다층 수준별 도서 매칭 및 출처 작성 밀착 지원',
    defaultBalance: { subject: 50, librarian: 50 },
    preventsStigma: true,
  },
  strategy_supplement: {
    id: 'strategy_supplement',
    label: '독서·학습전략 보충지도',
    summary: '교과 탐구 흐름 속에서 학생들의 정보 독해와 그래픽 조직자 작성을 두 교사가 모둠 순회로 촘촘하게 지원합니다.',
    subjectTeacherRole: '단원 성취기준 핵심 활동 안내 및 교과 개념 오개념 교정',
    librarianTeacherRole: '어휘 디딤돌 카드, 읽기 전략(SQ3R·KWL) 및 단계별 정보 요약 비계 제공',
    defaultBalance: { subject: 50, librarian: 50 },
    preventsStigma: true,
  },
  alternative_teaching: {
    id: 'alternative_teaching',
    label: '교수·학습 대안수업 (수준별 선택 활동)',
    summary: '학생 스스로 원하는 탐구 방식(인쇄 도서 심층 읽기 vs 시각·미디어 자료 탐색)을 선택해 소그룹 맞춤형으로 배웁니다.',
    subjectTeacherRole: '다수 모둠 대상 교과 중심 사례 탐구 및 개념 연결 활동 운영',
    librarianTeacherRole: '선택 모둠 대상 그림책·시각 백과·이지리드(Easy-Read) 자료 활용 대안 탐구 지도',
    defaultBalance: { subject: 55, librarian: 45 },
    preventsStigma: true,
  },
  lead_assist: {
    id: 'lead_assist',
    label: '주도-보조 수업',
    summary: '한 교사가 전체 수업 흐름을 이끌고, 다른 교사가 모둠을 순회하며 자료 활용과 개별 질문을 돕습니다.',
    subjectTeacherRole: '전체 차시 수업 진행 및 핵심 질문·토의 총괄',
    librarianTeacherRole: '모둠별 주제 도서 배부, 검색어 조언 및 활동지 작성 순회 지원',
    defaultBalance: { subject: 65, librarian: 35 },
    preventsStigma: true,
  },
  lead_observe: {
    id: 'lead_observe',
    label: '주도-관찰 수업 (과정중심평가 집중)',
    summary: '한 교사가 수업을 진행하는 동안 다른 교사가 과정중심평가 루브릭에 따라 학생들의 탐구·정보활용 과정을 정밀 관찰·기록합니다.',
    subjectTeacherRole: '핵심 탐구 과제 제시 및 모둠 토의 진행',
    librarianTeacherRole: '학생별 정보 탐색 태도, 출처 표기 및 협력 소통 과정 관찰·피드백 기록',
    defaultBalance: { subject: 60, librarian: 40 },
    preventsStigma: true,
  },
};

export const SCHEDULE_MODELS: Record<ScheduleModelId, ScheduleModelSpec> = {
  fixed_40: {
    id: 'fixed_40',
    label: '고정형 시간표 (40분 · 1차시)',
    durationText: '40분 (1차시 표준 협력수업)',
    phaseMinutes: [8, 12, 12, 8],
    description: '정규 40분 단위 차시 안에서 도입(8분)-전개1(12분)-전개2(12분)-정리(8분)로 압축 운영하는 표준 시간표',
  },
  block_80: {
    id: 'block_80',
    label: '블록형 시간표 (80분 · 2차시 연속 묶음)',
    durationText: '80분 (1~2차시 연속 블록타임)',
    phaseMinutes: [15, 25, 25, 15],
    description: '서가 탐색과 심층 읽기, 모둠 산출물 제작 및 발표까지 충분한 시간을 확보하는 80분 연속 블록 수업',
  },
  flexible: {
    id: 'flexible',
    label: '탄력형 시간표 (교실 사전활동 + 도서관 본시 연동)',
    durationText: '40분 본시 + 사전·사후 탄력 연동',
    phaseMinutes: [7, 13, 13, 7],
    description: '교실에서 사전 질문 만들기를 마친 뒤 도서관으로 이동하여 자료 탐색과 개념 조직에 집중하는 탄력 운영',
  },
  autonomous_creative: {
    id: 'autonomous_creative',
    label: '학교자율시간 · 창의적 체험활동 연계',
    durationText: '학교자율시간·창체 프로젝트 (40~80분)',
    phaseMinutes: [10, 15, 15, 10],
    description: '2022 개정 교육과정 학교자율시간 또는 창의적 체험활동과 교과·도서관 수업을 통합한 주제 탐구 운영',
  },
};

export const PICRAT_MATRIX: Record<PicratCode, PicratToolSpec> = {
  PR: {
    code: 'PR',
    studentDimLabel: '수동적 수용(P)',
    teacherDimLabel: '매체 대체(R)',
    surfaceLabel: '디지털 자료 제시 (수동적 수용 · 매체 대체)',
    toolExamples: ['전자책(e-Book) 화면 공유', '디지털 슬라이드 안내'],
    pedagogicalEffect: '인쇄 자료를 화면으로 깔끔하게 대체하여 전체 학생의 주의를 집중시킵니다.',
  },
  PA: {
    code: 'PA',
    studentDimLabel: '수동적 수용(P)',
    teacherDimLabel: '기능 확장(A)',
    surfaceLabel: '시청각 큐레이션 안내 (수동적 수용 · 기능 확장)',
    toolExamples: ['북트레일러 영상', 'KDC 서가 위치 디지털 안내도', '멀티미디어 백과'],
    pedagogicalEffect: '시각·청각 자극을 확장하여 단원 주제의 배경지식과 호기심을 빠르게 깨웁니다.',
  },
  PT: {
    code: 'PT',
    studentDimLabel: '수동적 수용(P)',
    teacherDimLabel: '수업 변혁(T)',
    surfaceLabel: '실감형 전문가·현장 연결 (수동적 수용 · 수업 변혁)',
    toolExamples: ['온라인 작가와의 만남 영상', '디지털 박물관·생태관 VR 투어'],
    pedagogicalEffect: '교실과 도서관의 물리적 한계를 넘어 생생한 현장 맥락을 수업 안으로 가져옵니다.',
  },
  IR: {
    code: 'IR',
    studentDimLabel: '상호작용 탐구(I)',
    teacherDimLabel: '매체 대체(R)',
    surfaceLabel: '도서관 검색대(OPAC) 직접 탐색 (상호작용 · 매체 대체)',
    toolExamples: ['학교도서관 OPAC 도서 검색', '디지털 사전 낱말 찾기'],
    pedagogicalEffect: '학생이 직접 검색어를 입력하며 필요한 도서의 청구기호와 위치를 스스로 찾아냅니다.',
  },
  IA: {
    code: 'IA',
    studentDimLabel: '상호작용 탐구(I)',
    teacherDimLabel: '기능 확장(A)',
    surfaceLabel: '모둠 공유 보드 & 교차 검증 (상호작용 · 기능 확장)',
    toolExamples: ['패들렛(Padlet) 모둠 자료 장바구니', '디지털 사실·의견 분류 보드', '온라인 독서 퀴즈'],
    pedagogicalEffect: '모둠원들이 찾은 도서 근거를 실시간으로 모아 비교하고 신뢰성을 함께 검증합니다.',
  },
  IT: {
    code: 'IT',
    studentDimLabel: '상호작용 탐구(I)',
    teacherDimLabel: '수업 변혁(T)',
    surfaceLabel: '실시간 협력 토의·시뮬레이션 (상호작용 · 수업 변혁)',
    toolExamples: ['실시간 찬반 논거 아카이빙 보드', '학급 전체 생각 변화 디지털 투표'],
    pedagogicalEffect: '도서관 자료에서 찾은 근거를 바탕으로 학급 전체가 역동적으로 상호작용하며 숙의합니다.',
  },
  CR: {
    code: 'CR',
    studentDimLabel: '창의적 제작(C)',
    teacherDimLabel: '매체 대체(R)',
    surfaceLabel: '디지털 활동지·요약 노트 작성 (창의적 제작 · 매체 대체)',
    toolExamples: ['디지털 독서 기록장', '워드·한글 요약 카드 작성'],
    pedagogicalEffect: '탐구한 내용과 출처를 깔끔한 문서 양식으로 기록하고 수정·보완합니다.',
  },
  CA: {
    code: 'CA',
    studentDimLabel: '창의적 제작(C)',
    teacherDimLabel: '기능 확장(A)',
    surfaceLabel: '디지털 개념도·인포그래픽 구조화 (창의적 제작 · 기능 확장)',
    toolExamples: ['협업 마인드맵·개념도 도구', '디지털 프레이어 모델·벤다이어그램 보드'],
    pedagogicalEffect: '수집한 사실들을 핵심 개념 간의 관계망으로 시각화하여 일반화 문장을 도출합니다.',
  },
  CT: {
    code: 'CT',
    studentDimLabel: '창의적 제작(C)',
    teacherDimLabel: '수업 변혁(T)',
    surfaceLabel: '공동 창작 디지털북·캠페인 제작 (창의적 제작 · 수업 변혁)',
    toolExamples: ['북크리에이터·캔바 학급 공동 백과사전', '출처 포함 어린이 카드뉴스·영상 캠페인'],
    pedagogicalEffect: '학생들이 지식 소비자를 넘어 올바른 출처를 밝히는 창의적 지식 생산자로 성장합니다.',
  },
};

/* ============================================================================
 * 2. 비인간 자원 동적 결합 엔진 (Entity Binding Engine)
 *    - 교과/단원 선택 시 8대 정보활동(1~2개) + 장서/KDC + PICRAT 도구 + 시간표 자동 결합
 * ============================================================================ */

export function bindEntitiesForCurriculum(kb: any, state: any): BoundCurriculumResource {
  const subjKey: string = state.subjectKey || 'social';
  const subj = kb?.subjectByKey?.[subjKey] || kb?.subjects?.[0] || { key: subjKey, short: '교과', areas: [] };
  const area = (subj.areas || []).find((a: any) => a.id === state.areaId) || subj.areas?.[0] || { id: '', name: '', skills: [], knowledge: [] };
  const skillText = [...(state.skills || []), ...(area.skills || [])].join(' ');
  const topicText = `${state.topic || ''} ${(state.knowledge || []).join(' ')}`;

  // 8대 정보활동 점수 산정 후 상위 2개 도출
  const scoredActivities = Object.values(INFO_ACTIVITIES_8)
    .map(act => {
      let score = 10;
      if (act.preferredSubjects.includes(subjKey)) score += 18;
      act.linkedSkills.forEach(kw => {
        if (skillText.includes(kw) || topicText.includes(kw)) score += 12;
      });
      if (state.genre === 'argument' && act.id === 'info_debate') score += 20;
      if (state.genre === 'compare' && act.id === 'info_analysis') score += 18;
      if (state.genre === 'cause' && (act.id === 'info_analysis' || act.id === 'info_experiment')) score += 16;
      return { act, score };
    })
    .sort((a, b) => b.score - a.score);

  const primaryAct = scoredActivities[0]?.act || INFO_ACTIVITIES_8.info_search;
  const secondaryAct = scoredActivities[1]?.act || INFO_ACTIVITIES_8.info_analysis;

  // PICRAT 추천 결정
  const picratCode: PicratCode = state.picratCode || primaryAct.defaultPicrat || 'IA';
  const picratSpec = PICRAT_MATRIX[picratCode] || PICRAT_MATRIX.IA;

  // 추천 시간표 결정 (프로젝트/토론/실험은 80분 블록타임 또는 탄력형 안내, 기본 선택값 존중)
  const defaultSchedId: ScheduleModelId =
    state.scheduleModel ||
    (primaryAct.id === 'info_project' ? 'block_80' : 'fixed_40');
  const scheduleSpec = SCHEDULE_MODELS[defaultSchedId] || SCHEDULE_MODELS.fixed_40;

  // 추천 협력접근 결정
  const approachId: CoTeachingApproachId =
    state.coTeachingApproach ||
    (state.supportSlowLearners ? 'parallel_station' : 'team_coteaching');
  const approachSpec = CO_TEACHING_APPROACHES[approachId] || CO_TEACHING_APPROACHES.team_coteaching;

  return {
    subjectKey: subjKey,
    areaId: area.id,
    subjectStandardCode: state.subjStdCode || '',
    libraryStandardCode: state.libStdCode || '',
    recommendedInfoActivities: [primaryAct, secondaryAct],
    kdcCollections: [],
    picratRecommendation: picratSpec,
    recommendedSchedule: scheduleSpec,
    recommendedApproach: approachSpec,
    mutualBenefitSummary: {
      forSubjectTeacher: `단원 탐구에 필요한 다층 수준별 도서 큐레이션과 정보 판별·출처 지도를 사서교사와 분담하여 교과 개념 구조화와 학생 피드백에 깊이 집중할 수 있습니다.`,
      forLibrarianTeacher: `『2022 도서관과 정보생활』 성취기준(${state.libStdCode || '정보활용'})을 실제 ${subj.short || '교과'} 단원 맥락 속에서 가르치며 학생들의 실질적인 정보문해력을 길러 줍니다.`,
      forStudents: `교과서 단일 지문을 넘어 학교도서관의 풍부한 도서·미디어 자원을 탐색하며 자기주도적 문제 해결력과 격차 없는 배움을 경험합니다.`,
    },
  };
}

/* ============================================================================
 * 3. 안전 가드 (Safety Guards) — 장재홍 외(2022) 현장 부작용 방어
 * ============================================================================ */

/**
 * [가드 1] 역할 편중 방지 (Role Parity Guard)
 * - 사서교사 역할이 단순 '자료 비치/대출'(자료준비 교사수업) 수준으로만 설정된 경우 감지
 * - 두 교사의 활동 비중(5:5 지향) 밸런스 점수 계산
 */
export function validateRoleParity(state: any): RoleParityValidationResult {
  const isCoopTrack = (state.track || 'A') === 'A';
  const roleMode: LibrarianRoleMode = state.librarianRoleMode || 'co_instruction_inquiry';
  const approachId: CoTeachingApproachId = state.coTeachingApproach || 'team_coteaching';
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

  // 단순 자료 비치/대출만 선택된 경우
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
        `사서교사의 '정보탐색 전략' 또는 '독서 피드백' 지도가 함께 포함되면 수업 완성도가 높아집니다. 추천 협력 역할을 추가하시겠습니까?`,
      suggestedRoles: [
        'KDC 청구기호 및 핵심 검색어 탐색 전략 시범 지도',
        '읽기 자료의 사실·의견 판별(CRAAP) 및 독서 피드백 코칭',
        '인용 자료의 올바른 출처 표기 및 저작권 윤리 지도',
      ],
      recommendedRoleMode: 'co_instruction_inquiry',
      recommendedApproachId: 'team_coteaching',
    };
  }

  const subjRatio = approach.defaultBalance.subject;
  const libRatio = approach.defaultBalance.librarian;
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
      'KDC 서가 탐색 전략 및 정보 판별(CRAAP) 공동 지도',
      '모둠별 독서 전략 비계(Scaffolding) 및 출처 표기 피드백',
    ],
    recommendedRoleMode: roleMode,
    recommendedApproachId: approachId,
  };
}

/**
 * [가드 2] 낙인효과 방지 (Anti-Stigma Guard)
 * - 수업 목적에 '기초학력/부진 지도'가 체크되어 있고,
 *   역할이 특정 학생을 따로 떼어 지도하는 '분리(Pull-out) 지도'로 설정된 경우 감지
 */
export function detectStigmaRisk(state: any): StigmaRiskDetectionResult {
  const includeSupport = Boolean(state.supportSlowLearners);
  const deliveryMode = state.supportDeliveryMode || 'station_rotation';

  if (includeSupport && deliveryMode === 'pull_out') {
    return {
      hasRisk: true,
      riskLevel: 'high',
      warningMessage:
        `학생의 심리적 위축(낙인감)을 예방하기 위해, 학급을 2개 조로 나누어 지도하는 '병렬·스테이션 수업'이나 모둠 순회 지도를 권장합니다.`,
      recommendedApproachId: 'parallel_station',
      recommendedDeliveryMode: 'station_rotation',
      alternativeGuidance:
        `특정 학생을 별도로 분리하지 않고 학급 전체를 2개 스테이션(교과 개념 코너 / 도서관 그림책·다층 자료 코너)으로 나누어 순환 지도하면, 모든 학생이 자연스럽게 맞춤형 독서 비계를 지원받을 수 있습니다.`,
    };
  }

  return {
    hasRisk: false,
    riskLevel: 'none',
    warningMessage: null,
    recommendedApproachId: state.coTeachingApproach || 'parallel_station',
    recommendedDeliveryMode: deliveryMode === 'pull_out' ? 'station_rotation' : deliveryMode,
    alternativeGuidance:
      includeSupport
        ? `학급 전체 모둠 순회 지도 및 다층 수준별 읽기 자료(그림책·쉬운 설명문·핵심 어휘 카드) 제공으로 위축 없는 맞춤형 지원이 설정되었습니다.`
        : `전체 학생 대상 보편적 학습 설계(UDL) 기반 어휘 사전과 단계별 발문이 기본 제공됩니다.`,
  };
}

/* ============================================================================
 * 4. 단계별 상태 검증 파이프라인 (4-Step Wizard Validation Pipeline)
 * ============================================================================ */

export function validateTranslationStep(targetStep: number, state: any, kb: any): StepValidationResult {
  const step = Math.min(4, Math.max(1, targetStep)) as 1 | 2 | 3 | 4;
  const autoResolvedNotes: string[] = [];

  // Step 1 검증: 도서관 협력 탐구 과제 정의 확인
  if (step >= 2 && state.track === 'A') {
    if (!state.libStdCode) {
      autoResolvedNotes.push('교과 단원과 연결되는 『2022 도서관과 정보생활』 성취기준이 자동으로 연결되었습니다.');
    }
  }

  // Step 2 검증: 교과×도서관 성취기준 및 정보활동·기대효과 바인딩 확인
  if (step >= 3 && state.track === 'A') {
    const bound = bindEntitiesForCurriculum(kb, state);
    if (!state.infoActivities || !state.infoActivities.length) {
      state.infoActivities = bound.recommendedInfoActivities.map(a => a.id);
      autoResolvedNotes.push(`단원 특성에 맞는 도서관 탐구활동(${bound.recommendedInfoActivities.map(a => a.label).join(' · ')})이 설정되었습니다.`);
    }
  }

  const roleParityGuard = validateRoleParity(state);
  const antiStigmaGuard = detectStigmaRisk(state);

  // Step 4(최종 생성 화면) 진입 시 역할 편중 또는 낙인 위험이 있으면 교사 확인 모달 요청
  const requiresTeacherConfirmation =
    step === 4 && (!roleParityGuard.isValid || antiStigmaGuard.hasRisk);

  return {
    step,
    passed: !requiresTeacherConfirmation,
    autoResolvedNotes,
    roleParityGuard,
    antiStigmaGuard,
    requiresTeacherConfirmation,
  };
}

/* ============================================================================
 * 5. 결절화 유틸리티: punctualizeLessonPlan(formData, kb, basePlan, readingText)
 *    - 분산된 State들을 하나의 완성된 '도서관협력수업 통합 지도안' 객체로 압축·변환
 * ============================================================================ */

export function punctualizeLessonPlan(
  formData: any,
  kb: any,
  basePlan: any,
  readingText?: any
): PunctualizedLessonPlan & Record<string, any> {
  const bound = bindEntitiesForCurriculum(kb, formData);
  const parity = validateRoleParity(formData);
  const stigma = detectStigmaRisk(formData);

  const pickedActIds: InfoActivityId[] =
    Array.isArray(formData.infoActivities) && formData.infoActivities.length
      ? formData.infoActivities
      : bound.recommendedInfoActivities.map(a => a.id);
  const infoActivities = pickedActIds
    .map(id => INFO_ACTIVITIES_8[id])
    .filter(Boolean);

  const approachId: CoTeachingApproachId = formData.coTeachingApproach || bound.recommendedApproach.id;
  const coTeachingApproach = CO_TEACHING_APPROACHES[approachId] || CO_TEACHING_APPROACHES.team_coteaching;

  const scheduleId: ScheduleModelId = formData.scheduleModel || bound.recommendedSchedule.id;
  const scheduleModel = SCHEDULE_MODELS[scheduleId] || SCHEDULE_MODELS.fixed_40;

  const picratCode: PicratCode = formData.picratCode || bound.picratRecommendation.code;
  const picratIntegration = PICRAT_MATRIX[picratCode] || PICRAT_MATRIX.IA;

  const subjectTeacherRoles = [
    `${basePlan.subjectShort || '교과'} 성취기준(${basePlan.subjectStandard?.code || ''}) 핵심 개념(${(basePlan.conceptualFrame?.macroConcepts || []).join('·')}) 도입 및 탐구 발문`,
    `${coTeachingApproach.subjectTeacherRole}`,
    `일반화 문장 도출 및 실생활 적용·과정중심 평가 피드백`,
  ];

  const librarianTeacherRoles =
    formData.librarianRoleMode === 'material_prep_only'
      ? [
          `단원 연계 주제 도서 꾸러미(KDC ${(basePlan.kdcRecommendations || []).map((k: any) => k.code).join('·')}) 사전 비치 및 대출 지원`,
        ]
      : [
          `『2022 도서관과 정보생활』(${basePlan.libraryStandard?.code || ''}) 연계 ${infoActivities.map(a => a.label).join('·')} 전략 지도`,
          `${coTeachingApproach.librarianTeacherRole}`,
          `정보원 신뢰성(CRAAP) 판별 코칭 및 저작권·표준 출처 표기 지도`,
        ];

  const inclusiveSupportPlan = {
    enabled: Boolean(formData.supportSlowLearners),
    modeLabel: formData.supportSlowLearners
      ? (formData.supportDeliveryMode === 'pull_out'
          ? '개별 보충 지원 (병렬·스테이션 모둠 순회 권장)'
          : formData.supportDeliveryMode === 'universal_scaffold'
            ? '다층 수준별 읽기 자료(그림책·어휘 디딤돌) 보편적 배부'
            : '학급 2개 조 병렬·스테이션 및 모둠 순회 맞춤형 지도 (위축 예방)')
      : '전체 학생 보편적 학습 설계 (핵심 어휘 사전 및 단계별 발문 비계 제공)',
    scaffoldingNote: stigma.alternativeGuidance,
  };

  // 타임라인 시간 배분을 선택된 시간표 모델(40분 vs 80분 블록타임 등)에 맞게 동기화
  const updatedTimeline = Array.isArray(basePlan.timeline)
    ? basePlan.timeline.map((row: any, idx: number) => {
        const mins = scheduleModel.phaseMinutes[idx] || 10;
        return {
          ...row,
          time: basePlan. timeline.length === 4 ? `${mins}분` : row.time,
        };
      })
    : [];

  return {
    ...basePlan,
    id: basePlan.id || `plan_${Date.now()}`,
    duration: scheduleModel.durationText,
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
          `[성취기준 연계] 교과(${basePlan.subjectStandard?.code || '교과'}) × 도서관(${basePlan.libraryStandard?.code || '도서관'}) 핵심 질문 확인`,
          `[역할 분담 확정] '${coTeachingApproach.label}' 방식으로 교과교사(${parity.balanceScore.subjectTeacherRatio}%)·사서교사(${parity.balanceScore.librarianTeacherRatio}%) 진행 구간 합의`,
          `[자료·도구 점검] 추천 서가(KDC ${(basePlan.kdcRecommendations || []).map((k: any) => k.code).join(', ')}) 도서 꾸러미 및 ${picratIntegration.toolExamples[0] || '활동지'} 준비`,
        ],
        postLesson2Min: [
          `[학생 배움 점검] 일반화 문장 도출 수준 및 출처 표기 정확도 공동 확인`,
          `[맞춤 지원 기록] 모둠 순회 중 발견한 독서·정보탐색 우수 사례 및 후속 지원 대상 메모`,
        ],
      },
    },
  };
}
