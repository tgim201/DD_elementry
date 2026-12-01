/**
 * 2022 개정 초등 교육과정 기반 개념기반 탐구 및 도서관협력수업 통합 설계 데이터 모델
 *
 * [이론적 배경 (내부 아키텍처 전용 - UI 노출 금지)]
 * 1. 이효순(2025): 행위자-네트워크 이론(ANT) 기반 대칭적 행위자(인간·비인간), 번역 4단계, 결절화(Punctualization)
 * 2. 이병기(2023): 도서관협력수업 통합모형 5대 차원 (협력수준, 8대 정보활동, 6대 협력접근, 시간운영, PICRAT 기술통합)
 * 3. 장재홍 외(2022): 현장 협력수업 문제점 방지 (역할 편중 방지 Role Parity Guard, 낙인효과 방지 Anti-Stigma Guard, 사전협의 경량화)
 */

export type InquiryPhaseType = '1단계' | '2단계' | '3단계' | '4단계' | '5단계' | '6단계' | '7단계';

export type SubjectName =
  | '국어과' | '도덕과' | '사회과' | '수학과' | '과학과'
  | '실과/정보과' | '체육과' | '음악과' | '미술과' | '영어과' | '바슬즐(통합)';

export interface ProcessSkill {
  rank: number;
  verb: string;
  subjectCount: number;
  totalFrequency: number;
  inquiryPhase: InquiryPhaseType;
  phaseEnglish: string;
  phaseCharacter: string;
  recommendedStrategies: string[];
  recommendedInfoStage: string;
  subjects: SubjectName[];
  subjectFrequencies: Partial<Record<SubjectName, number>>;
}

export interface InquiryPhaseInfo {
  phase: InquiryPhaseType;
  phaseName: string;
  corePurpose: string;
  uniqueVerbCount: number;
  totalFrequency: number;
  topVerbs: string;
  recommendedStrategies: string;
}

export interface LiteracyStrategy {
  id: number;
  name: string;
  description: string;
  linkedVerbs: string[];
  genre: string;
  targetGrade: string;
  infoLiteracyStage: string;
}

export interface InquiryGraphDatabase {
  metadata: {
    title: string;
    version: string;
    curriculumRevision: string;
    totalRawItems: number;
    totalStandardVerbs: number;
    totalStrategies: number;
  };
  inquiryPhases: Record<InquiryPhaseType, InquiryPhaseInfo>;
  processSkills: Record<string, ProcessSkill>;
  subjectSkills: Record<SubjectName, string[]>;
  strategies: LiteracyStrategy[];
}

/* ============================================================================
 * 1. 이병기(2023) 도서관협력수업 통합모형 5대 차원 타입 정의
 * ============================================================================ */

/** (1) 협력수준 (5단계) */
export type CooperationLevelId =
  | 'level1_library_use'         // 도서관활용 교사수업
  | 'level2_material_prep'       // 자료준비 교사수업
  | 'level3_instruction_support' // 사서교사 교과수업지원
  | 'level4_co_teaching'         // 정보리터러시-교과 공동수업 (권장 표준)
  | 'level5_transdisciplinary';  // 범교과 통합 교육과정

export interface CooperationLevelSpec {
  id: CooperationLevelId;
  step: 1 | 2 | 3 | 4 | 5;
  label: string;
  description: string;
  isBalancedCoTeaching: boolean;
}

/** (2) 정보활동 (8가지 유형) */
export type InfoActivityId =
  | 'info_presentation' // 정보제시·안내
  | 'info_search'       // 정보탐색·조사
  | 'info_analysis'     // 정보분석·자료해석
  | 'info_synthesis'    // 정보종합·표현제작
  | 'info_simulation'   // 정보탐구·모의활동
  | 'info_experiment'   // 정보탐구·실험관찰
  | 'info_project'      // 정보탐구·프로젝트
  | 'info_debate';      // 정보탐구·토론

export interface InfoActivitySpec {
  id: InfoActivityId;
  label: string;
  description: string;
  preferredSubjects: string[];
  linkedSkills: string[];
  defaultPicrat: PicratCode;
  recommendedTools: string[];
}

/** (3) 협력접근 (1수업 2교사제 6대 형태) */
export type CoTeachingApproachId =
  | 'lead_observe'         // 주도-관찰 수업
  | 'lead_assist'          // 주도-보조 수업
  | 'parallel_station'     // 병렬·스테이션 수업
  | 'strategy_supplement'  // 독서·학습전략 보충지도
  | 'alternative_teaching' // 교수·학습 대안수업
  | 'team_coteaching';     // 팀티칭·코티칭 수업

export interface CoTeachingApproachSpec {
  id: CoTeachingApproachId;
  label: string;
  summary: string;
  subjectTeacherRole: string;
  librarianTeacherRole: string;
  defaultBalance: { subject: number; librarian: number };
  preventsStigma: boolean;
}

/** (4) 시간운영 (4대 시간표 체제) */
export type ScheduleModelId =
  | 'fixed_40'             // 고정형 시간표(40분)
  | 'block_80'             // 블록형 시간표(80분 묶음)
  | 'flexible'             // 탄력형 시간표
  | 'autonomous_creative'; // 학교자율시간/창체 연계

export interface ScheduleModelSpec {
  id: ScheduleModelId;
  label: string;
  durationText: string;
  phaseMinutes: [number, number, number, number]; // 도입, 전개1, 전개2, 정리 시간 배분
  description: string;
}

/** (5) 기술통합 (PICRAT 9개 매트릭스: 학생 P/I/C × 교사 R/A/T) */
export type StudentPicDimension = 'P' | 'I' | 'C'; // Passive(수동적), Interactive(상호작용), Creative(창의적)
export type TeacherRatDimension = 'R' | 'A' | 'T'; // Replaces(대체), Amplifies(확장), Transforms(변혁)
export type PicratCode = 'PR' | 'PA' | 'PT' | 'IR' | 'IA' | 'IT' | 'CR' | 'CA' | 'CT';

export interface PicratToolSpec {
  code: PicratCode;
  studentDimLabel: string;
  teacherDimLabel: string;
  surfaceLabel: string; // 교사 친화적 표면 용어
  toolExamples: string[];
  pedagogicalEffect: string;
}

/* ============================================================================
 * 2. 이질적 행위자(교사, 학생, 교육과정, 장서, 시간표, 기술) 데이터 모델
 *    (내부 로직 전용 구조체 - UI에는 친숙한 표면 용어로만 렌더링)
 * ============================================================================ */

export interface TeacherActorConfig {
  actorType: 'subject_teacher' | 'librarian_teacher';
  displayTitle: string;
  assignedResponsibilities: string[];
  sharePercentage: number; // 0 ~ 100 (50:50 지향)
}

export interface StudentSupportConfig {
  includeBasicCompetencySupport: boolean; // 기초학력/학습격차 완화 목적 포함 여부
  deliveryMode: 'station_rotation' | 'universal_scaffold' | 'pull_out'; // 분리(pull_out) 시 낙인 가드 작동
}

export interface BoundCurriculumResource {
  subjectKey: string;
  areaId: string;
  subjectStandardCode: string;
  libraryStandardCode: string;
  recommendedInfoActivities: InfoActivitySpec[];
  kdcCollections: Array<{ code: string; name: string; sub: string; keywords?: string[] }>;
  picratRecommendation: PicratToolSpec;
  recommendedSchedule: ScheduleModelSpec;
  recommendedApproach: CoTeachingApproachSpec;
  mutualBenefitSummary: {
    forSubjectTeacher: string;
    forLibrarianTeacher: string;
    forStudents: string;
  };
}

/* ============================================================================
 * 3. 단계별 검증 파이프라인 및 현장 부작용 방지 가드(Safety Guards) 타입
 * ============================================================================ */

export type LibrarianRoleMode =
  | 'co_instruction_inquiry' // 정보탐색 전략 및 비판적 읽기 공동 지도 (5:5 균형)
  | 'reading_feedback_coach' // 독서 전략 코칭 및 출처·저작권 피드백 (균형)
  | 'material_prep_only';    // 단순 도서 비치·대출 보조 (역할 편중 위험)

export interface RoleParityValidationResult {
  isValid: boolean;
  cooperationLevel: CooperationLevelSpec;
  balanceScore: {
    subjectTeacherRatio: number;
    librarianTeacherRatio: number;
    parityIndex: number; // 0 ~ 100 (100이 5:5 완전 균형)
  };
  warningMessage: string | null;
  suggestedRoles: string[];
  recommendedRoleMode: LibrarianRoleMode;
  recommendedApproachId: CoTeachingApproachId;
}

export interface StigmaRiskDetectionResult {
  hasRisk: boolean;
  riskLevel: 'none' | 'caution' | 'high';
  warningMessage: string | null;
  recommendedApproachId: CoTeachingApproachId;
  recommendedDeliveryMode: 'station_rotation' | 'universal_scaffold';
  alternativeGuidance: string;
}

export interface StepValidationResult {
  step: 1 | 2 | 3 | 4;
  passed: boolean;
  autoResolvedNotes: string[];
  roleParityGuard: RoleParityValidationResult;
  antiStigmaGuard: StigmaRiskDetectionResult;
  requiresTeacherConfirmation: boolean;
}

/* ============================================================================
 * 4. 결절화(Punctualization) 완성형 통합 지도안 인터페이스
 * ============================================================================ */

export interface PunctualizedLessonPlan {
  id: string;
  createdAt: string;
  track: 'A' | 'B' | 'C';
  unitTitle: string;
  topic: string;
  grade: number;
  gradeBand: string;
  duration: string;
  place: string;
  teachers: string;
  cooperationDesignMeta?: {
    cooperationLevel: CooperationLevelSpec;
    infoActivities: InfoActivitySpec[];
    coTeachingApproach: CoTeachingApproachSpec;
    scheduleModel: ScheduleModelSpec;
    picratIntegration: PicratToolSpec;
    roleBalance: {
      subjectTeacherRatio: number;
      librarianTeacherRatio: number;
      parityIndex: number;
      subjectTeacherRoles: string[];
      librarianTeacherRoles: string[];
    };
    inclusiveSupportPlan: {
      enabled: boolean;
      modeLabel: string;
      scaffoldingNote: string;
    };
    quickConsultationChecklist: {
      preLesson3Min: string[];
      postLesson2Min: string[];
    };
  };
}
