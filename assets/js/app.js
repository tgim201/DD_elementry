/* =====================================================================
 *  메인 애플리케이션 컨트롤러 v3.1 (app.js)
 *  - 초보 교사도 3~4번 클릭으로 완성하는 깔끔한 4단계 스텝 위저드
 *  - 지도안 최종 생성 페이지 및 문서 내 '교사 최종 확인 필수' 안내 배너
 *  - 내 수업 보관함 + Firebase(Firestore) + GitHub(Gist/Repo) 실시간 연동
 * ===================================================================== */
(function (global) {
  'use strict';
  const { esc, uniq, uid, competencyName, competencyDesc, normalizeCompetencies } = global.Util;
  const { gradeBandOf } = global.Ontology;
  const { recommendKDC, recommendSubjectStandards, searchSubjectStandards, suggestBetterAreaForTopic, recommendLibraryStandards, suggestConceptualFrame, scoreStrategies, recommendStrategySet, buildStep2TailoredRecommendations, STRATEGY_PRESETS } = global.Recommender;
  const { TEXT_GENRES, generateReadingText, generateLessonPlan } = global.Generators;
  const { generateWorksheets } = global.Worksheets;
  const { downloadFile, toMarkdown, toHwpCompatibleHtml, buildDynamicPrompt } = global.Exporters;
  const Auth = global.AuthStore;
  const Gemini = global.GeminiAI;

  /* ---------------- 원클릭 추천 수업 샘플 6종 (1~2종 알짜 전략 · 4학년 문화유산 2차시 분리 포함) ---------------- */
  const QUICK_SAMPLES = [
    {
      id: 'sample_coop_sci',
      badge: '함께하는 협력수업 · 대표 예시',
      title: '4학년 과학 × 도서관: 생태계 상호작용과 자료 탐색 (2종)',
      state: {
        track: 'A', grade: 4, subjectKey: 'science', areaId: 'LifeEcosystem',
        knowledge: ['생물과 환경', '먹이 그물'],
        skills: ['생태계 모형 설계하기'],
        subjStdCode: '[4과14-03]',
        libStdCode: '[4도정02-02]',
        topic: '생태계 구성 요소의 상호작용과 생물다양성 보전',
        concept1: '상호작용', concept2: '균형',
        genre: 'expository',
        genres: ['expository'],
        scheduleModel: 'fixed_40',
        selectedInquiryStrategies: ['observation_log'],
        selectedStrategies: ['infobasket', 'web'],
      },
    },
    {
      id: 'sample_coop_soc',
      badge: '함께하는 협력수업 · 2차시 분리',
      title: '4학년 사회 × 도서관: 우리 고장의 문화유산 (교과 1차시 + 사서 1차시)',
      state: {
        track: 'A', grade: 4, subjectKey: 'social', areaId: 'HistoryHeritage',
        knowledge: ['주요 역사적 사건과 인물', '문화재 보호'],
        skills: ['역사 연표 만들기', '사료 비교 분석하기'],
        subjStdCode: '[4사06-01]',
        libStdCode: '[4도정02-01]',
        topic: '우리 고장 문화유산의 가치와 보존 방법',
        concept1: '우리 고장', concept2: '문화유산 보존',
        genre: 'news',
        genres: ['news'],
        scheduleModel: 'split_2session',
        selectedInquiryStrategies: ['data_card'],
        selectedStrategies: ['venn'],
      },
    },
    {
      id: 'sample_subj_kor',
      badge: '교실수업 · 초등교사 단독',
      title: '3학년 국어 단독: 사실과 의견을 구분하며 설득하는 글 읽기 (2종)',
      state: {
        track: 'B', grade: 3, subjectKey: 'korean', areaId: 'Reading',
        knowledge: ['사실과 의견 구별', '비판적 독해'],
        skills: ['추론하기', '비판하기'],
        subjStdCode: '[4국02-04]',
        topic: '글에 담긴 사실과 의견을 구분하며 내 생각 세우기',
        concept1: '사실과 의견', concept2: '타당한 근거',
        genre: 'argument',
        genres: ['argument'],
        inquiryMode: 'compact40',
        selectedInquiryStrategies: [],
        selectedStrategies: ['truefalse', 'kwl'],
      },
    },
    {
      id: 'sample_subj_int',
      badge: '교실수업 · 저학년 통합교과',
      title: '2학년 통합교과(바슬즐): 봄이 오면 달라지는 자연과 우리 생활 (2종)',
      state: {
        track: 'B', grade: 2, subjectKey: 'integrated', areaId: 'NatureAndSeasons',
        knowledge: ['사계절의 날씨 변화', '계절별 동식물의 모습'],
        skills: ['자연물 관찰하고 채집하기', '계절 노래 부르고 신체 표현하기'],
        subjStdCode: '[2슬03-02]',
        topic: '계절이 바뀌며 달라지는 동식물과 우리의 생활 모습',
        concept1: '계절 변화', concept2: '동식물과 생활',
        genre: 'fiction',
        genres: ['fiction'],
        inquiryMode: 'compact40',
        selectedInquiryStrategies: ['stw'],
        selectedStrategies: ['ychart'],
      },
    },
    {
      id: 'sample_lib_34',
      badge: '도서관과 정보생활 · 3~4학년',
      title: '3학년 도서관 단독: 책 차례 살펴보기와 정보 장바구니 탐색 (2종)',
      state: {
        track: 'C', grade: 3, subjectKey: 'korean', areaId: 'Reading',
        libStdCode: '[4도정02-01]',
        topic: '도서관에서 필요한 정보를 찾고 정보 장바구니에 정리하기',
        concept1: '분류 체계', concept2: '자료 찾기',
        genre: 'expository',
        genres: ['expository'],
        selectedInquiryStrategies: [],
        selectedStrategies: ['infobasket', 'textfeatures'],
      },
    },
    {
      id: 'sample_lib_56',
      badge: '도서관과 정보생활 · 5~6학년 (비교 읽기)',
      title: '6학년 도서관 단독: 출처 추적과 다양한 자료 비교 읽기 (2종)',
      state: {
        track: 'C', grade: 6, subjectKey: 'practical', areaId: 'DigitalInformationTechnology',
        libStdCode: '[6도정02-02]',
        topic: '출처 추적하기와 믿을 만한 자료 비교·선택하기',
        concept1: '정보 신뢰성', concept2: '비판적 읽기',
        genre: 'argument',
        genres: ['argument', 'news'],
        selectedInquiryStrategies: [],
        selectedStrategies: ['sourcetrace', 'errorfind'],
      },
    },
  ];

  /* ---------------- 앱 전역 상태 (5단계 위저드) ---------------- */
  let KB = null;
  let CURRENT_STEP = 1;
  let HAS_SELECTED_GRADE_SUBJECT = false;
  let STATE = {
    track: 'A',
    grade: 4,
    subjectKey: 'social',
    areaId: '',
    knowledge: [],
    skills: [],
    attitudes: [],
    subjStdCode: '',
    libStdCode: '[4도정02-01]',
    unitTitle: '',
    topic: '',
    concept1: '',
    concept2: '',
    factualQ: '',
    conceptualQ: '',
    debatableQ: '',
    generalization: '',
    inquiryMode: 'compact40',
    genre: 'expository',
    genres: ['expository'],
    customTextTitle: '',
    customText: '',
    customVocab: [],
    customFacts: [],
    customOpinions: [],
    customSource: '',
    readingEditorOpen: false,
    selectedLibraryBooks: [],
    exportSelection: { lesson: true, reading: true, worksheet: true },
    worksheetOptions: { mode: 'student', fontSize: 'normal', boxHeight: 'normal', _userPickedFont: false },
    sourceTitle: '',
    sourceAuthor: '',
    sourcePublisher: '',
    activeInquiryPhase: 1,
    selectedInquiryStrategies: [],
    selectedStrategies: [],
    activeCourseId: '',
    infoActivities: ['info_search', 'info_analysis'],
    coTeachingApproach: 'team_coteaching',
    librarianRoleMode: 'co_instruction_inquiry',
    scheduleModel: 'fixed_40',
    picratCode: 'IA',
    supportSlowLearners: false,
    supportDeliveryMode: 'station_rotation',
    activeRecTab: 'step2_custom',
    strategyFilterPhase: 'all',
    strategyFilterCat: 'all',
    strategySearch: '',
    hideUnsuitableGrade: false,
    activeOutputTab: 'plan',
    showTeacherAnswer: true,
    editableMode: false,
    teacherVerified: false,
  };

  let CURRENT_TEXT = null;
  let CURRENT_PLAN = null;
  let CURRENT_WORKSHEETS = [];
  let betaFeedbackAutoShown = false;
  let selectedBetaRating = 5;

  /* =====================================================================
   *  안전한 로컬 저장소 래퍼 & 최근 수업 5개 · 마지막 학년/교과 기억 (Prompt 6-8)
   * ===================================================================== */
  const RECENT_LESSONS_KEY = 'dd_elementary_recent_lessons_v1';
  const LAST_PREFS_KEY = 'dd_elementary_last_prefs_v1';
  let recentLessonsMem = [];

  function safeStorageGet(key) {
    try { return global.localStorage.getItem(key); } catch (_) { return null; }
  }
  function safeStorageSet(key, val) {
    try { global.localStorage.setItem(key, val); return true; } catch (_) { return false; }
  }
  function safeStorageRemove(key) {
    try { global.localStorage.removeItem(key); return true; } catch (_) { return false; }
  }

  function saveLastPrefs() {
    safeStorageSet(LAST_PREFS_KEY, JSON.stringify({
      grade: +STATE.grade || 4,
      subjectKey: STATE.subjectKey || 'social',
    }));
  }

  function loadLastPrefs() {
    try {
      const raw = safeStorageGet(LAST_PREFS_KEY);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      return (obj && typeof obj === 'object') ? obj : null;
    } catch (_) {
      return null;
    }
  }

  function getRecentLessons() {
    try {
      const raw = safeStorageGet(RECENT_LESSONS_KEY);
      if (!raw) return [...recentLessonsMem];
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        recentLessonsMem = parsed.slice(0, 5);
        return recentLessonsMem;
      }
    } catch (_) {}
    return [...recentLessonsMem];
  }

  function recordRecentLesson() {
    if (!CURRENT_PLAN) return;
    const entry = {
      id: `recent_${Date.now()}`,
      track: CURRENT_PLAN.track,
      grade: CURRENT_PLAN.grade,
      subjectKey: STATE.subjectKey,
      subjectShort: CURRENT_PLAN.subjectShort || '',
      topic: CURRENT_PLAN.topic || '제목 없음',
      savedAt: new Date().toLocaleDateString('ko-KR'),
      state: JSON.parse(JSON.stringify({
        ...STATE,
        teacherVerified: false,
        readingEditorOpen: false,
      })),
    };
    const prev = getRecentLessons().filter(r =>
      !(r.grade === entry.grade && r.subjectKey === entry.subjectKey && r.topic === entry.topic && r.track === entry.track)
    );
    const next = [entry, ...prev].slice(0, 5);
    recentLessonsMem = next;
    safeStorageSet(RECENT_LESSONS_KEY, JSON.stringify(next));
    renderRecentLessonsBox();
  }

  function renderRecentLessonsBox() {
    const box = document.getElementById('recent-lessons-box');
    const listEl = document.getElementById('recent-lessons-list');
    if (!box || !listEl) return;
    const list = getRecentLessons();
    if (!list.length) {
      box.style.display = 'none';
      return;
    }
    const trackShort = { A: '협력수업', B: '초등단독', C: '사서단독' };
    box.style.display = 'block';
    listEl.innerHTML = list.map((item, idx) => `
      <div class="recent-lesson-card">
        <div class="recent-lesson-info">
          <span class="recent-lesson-meta">${esc(trackShort[item.track] || '수업')} · ${esc(item.grade)}학년 ${esc(item.subjectShort)} · ${esc(item.savedAt)}</span>
          <strong class="recent-lesson-title">${esc(item.topic)}</strong>
        </div>
        <div class="recent-lesson-actions">
          <button type="button" class="btn-secondary btn-xs" data-recent-open="${idx}">📂 이어서 열기</button>
          <button type="button" class="btn-secondary btn-xs" data-recent-clone="${idx}">📋 복제해서 새로 만들기</button>
        </div>
      </div>
    `).join('');
  }

  function openSavedStateSafely(savedState, isClone, titleLabel) {
    if (!savedState) return;
    const saved = JSON.parse(JSON.stringify(savedState));
    const savedSubj = KB && KB.subjectByKey ? KB.subjectByKey[saved.subjectKey] : null;
    const areaMissing = saved.track !== 'C' && saved.areaId && savedSubj
      && !savedSubj.areas.some(a => a.id === saved.areaId);
    let stdMissing = false;
    if (saved.track !== 'C' && saved.subjStdCode && savedSubj) {
      const checkArea = savedSubj.areas.find(a => a.id === saved.areaId) || savedSubj.areas[0];
      const validStds = recommendSubjectStandards(KB, saved.grade || 4, savedSubj, checkArea, saved.topic || '', [], []);
      if (!validStds.some(s => s.code === saved.subjStdCode)) stdMissing = true;
    }
    Object.assign(STATE, {
      customText: '', customTextTitle: '', customVocab: [], customFacts: [], customOpinions: [], customSource: '',
      readingEditorOpen: false, selectedLibraryBooks: [],
      exportSelection: { lesson: true, reading: true, worksheet: true },
      worksheetOptions: { mode: 'student', fontSize: (+saved.grade <= 2 ? 'large' : 'normal'), boxHeight: 'normal', _userPickedFont: false },
    }, saved, {
      teacherVerified: false,
      readingEditorOpen: false,
    });
    if (isClone && STATE.topic) {
      STATE.topic = `${STATE.topic} (복제)`;
      STATE.unitTitle = '';
    }
    HAS_SELECTED_GRADE_SUBJECT = true;
    normalizeState(false);
    refreshUI();
    if (areaMissing || stdMissing) {
      goToStep(2, true);
      showToast('⚠️ 저장된 수업의 영역 또는 성취기준 코드가 변경되었습니다. 성취기준을 다시 선택해 주세요.');
    } else if (isClone) {
      goToStep(2, true);
      showToast(`📋 「${titleLabel || STATE.topic}」 수업을 복제했습니다. 2단계에서 주제를 다듬어 보세요.`);
    } else {
      goToStep(5, true);
      showToast(`📂 「${titleLabel || STATE.topic}」 수업을 이어서 열었습니다.`);
    }
  }

  /* =====================================================================
   *  검토 상태 배지 4종 헬퍼 & 근거 안내 팝업 (Prompt 6-6)
   *  - 상태: "원문 확인" | "검토 전 초안" | "교사 작성 필요" | "교사 수정"
   *  - 값이 없거나 reviewed !== true이면 절대 임의로 "원문 확인"을 붙이지 않음
   * ===================================================================== */
  const REVIEW_STATUS_META = {
    '원문 확인': { cls: 'verified', icon: '✔' },
    '검토 전 초안': { cls: 'draft', icon: '◐' },
    '교사 작성 필요': { cls: 'needed', icon: '✎' },
    '교사 수정': { cls: 'edited', icon: '★' },
  };

  function resolveReviewStatus(status, reviewed) {
    if (status === '원문 확인' && reviewed === true) return '원문 확인';
    if (status === '교사 작성 필요') return '교사 작성 필요';
    if (status === '교사 수정') return '교사 수정';
    if (reviewed === true) return '원문 확인';
    return '검토 전 초안';
  }

  function renderReviewBadge(status, source, reviewedAt, options) {
    const opts = options || {};
    const finalStatus = resolveReviewStatus(status, opts.reviewed);
    const meta = REVIEW_STATUS_META[finalStatus] || REVIEW_STATUS_META['검토 전 초안'];
    const printCls = opts.printOnTeacher ? 'review-badge-print-teacher' : 'no-print';
    const srcText = Array.isArray(source) ? source.join(' / ') : (source || '근거 문서 미기재 (제출 전 원문 확인 필요)');
    const dateText = reviewedAt ? String(reviewedAt) : '미확인 (제출 전 원문 대조 필요)';
    return `<button type="button" class="review-badge-chip status-${meta.cls} ${printCls}" data-review-status="${esc(finalStatus)}" data-review-source="${esc(srcText)}" data-review-at="${esc(dateText)}" title="클릭하여 근거 문서와 확인 날짜 보기">${meta.icon} ${esc(finalStatus)}</button>`;
  }

  function openReviewBadgeModal(status, source, reviewedAt) {
    const modal = document.getElementById('review-badge-modal');
    const titleEl = document.getElementById('review-badge-modal-title');
    const bodyEl = document.getElementById('review-badge-modal-body');
    if (!modal || !bodyEl) return;
    if (titleEl) titleEl.textContent = `검토 상태: ${status || '검토 전 초안'}`;
    bodyEl.innerHTML = `
      <div style="margin-bottom:8px"><strong>• 상태 구분:</strong> ${esc(status || '검토 전 초안')}</div>
      <div style="margin-bottom:8px"><strong>• 근거 문서:</strong> ${esc(source || '근거 문서 미기재')}</div>
      <div style="margin-bottom:8px"><strong>• 확인 날짜:</strong> ${esc(reviewedAt || '미확인 (제출 전 원문 대조 필요)')}</div>
      <p style="margin:10px 0 0;padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:12.5px;color:#475569">
        ※ "검토 전 초안"은 공식 고시 원문 대조 전 데이터입니다. 수업 적용 및 공식 제출 전 반드시 교육과정 원문·교과서·도서관 실물 자료와 대조해 주세요.
      </p>
    `;
    modal.classList.add('open');
  }

  /** 직접 입력 글이 있을 때 학년/교과/주제 변경 전 확인 창 (Prompt 6-2) */
  function confirmDiscardCustomTextIfNeeded(reasonLabel) {
    if (!STATE.customText || !STATE.customText.trim()) return true;
    const ok = global.confirm(`직접 입력·수정한 읽기 자료가 있습니다. ${reasonLabel || '설정을'} 바꾸면 이전 주제의 직접 입력 글이 지워집니다. 계속하시겠습니까?`);
    if (ok) {
      STATE.customText = '';
      STATE.customTextTitle = '';
      STATE.customVocab = [];
      STATE.customFacts = [];
      STATE.customOpinions = [];
      STATE.customSource = '';
      STATE.readingEditorOpen = false;
      const rawCustom = document.getElementById('input-custom-text');
      if (rawCustom) rawCustom.value = '';
    }
    return ok;
  }

  /* ---------------- 위저드 단계 이동 (4단계 상태 검증 파이프라인 & 안전 가드 연동) ---------------- */
  function openSafetyGuardModal(validation, targetStep) {
    const modal = document.getElementById('safety-guard-modal');
    const bodyEl = document.getElementById('safety-guard-body');
    const keepBtn = document.getElementById('btn-safety-keep-current');
    const applyBtn = document.getElementById('btn-safety-apply-recommended');
    const closeBtn = document.getElementById('btn-close-safety-guard');
    if (!modal || !bodyEl) {
      goToStep(targetStep, true);
      return;
    }

    const cardsHtml = [];
    if (!validation.roleParityGuard.isValid) {
      cardsHtml.push(`
        <div class="guard-alert-box guard-role">
          <div class="guard-alert-head">
            <span class="guard-badge">⚖️ 교사 간 역할 균형 점검</span>
            <strong>현재 상태: ${esc(validation.roleParityGuard.cooperationLevel.label)} (교과 ${validation.roleParityGuard.balanceScore.subjectTeacherRatio}% : 사서 ${validation.roleParityGuard.balanceScore.librarianTeacherRatio}%)</strong>
          </div>
          <p class="guard-alert-msg">"${esc(validation.roleParityGuard.warningMessage)}"</p>
          <div class="guard-suggest-list">
            <strong>✨ 추천 추가 협력 역할 (5:5 균형 코티칭):</strong>
            <ul>
              ${validation.roleParityGuard.suggestedRoles.map(r => `<li>${esc(r)}</li>`).join('')}
            </ul>
          </div>
        </div>
      `);
    }

    if (validation.antiStigmaGuard.hasRisk) {
      cardsHtml.push(`
        <div class="guard-alert-box guard-stigma">
          <div class="guard-alert-head">
            <span class="guard-badge">🌱 학생 심리적 위축 예방 점검</span>
            <strong>현재 설정: 특정 학생 별도 분리 보충지도</strong>
          </div>
          <p class="guard-alert-msg">"${esc(validation.antiStigmaGuard.warningMessage)}"</p>
          <div class="guard-suggest-list">
            <strong>💡 권장 대안 운영 방식:</strong>
            <p style="margin:4px 0 0;font-size:13px;color:#334155">${esc(validation.antiStigmaGuard.alternativeGuidance)}</p>
          </div>
        </div>
      `);
    }

    bodyEl.innerHTML = cardsHtml.join('');
    modal.classList.add('open');

    if (closeBtn) closeBtn.onclick = () => modal.classList.remove('open');
    if (keepBtn) {
      keepBtn.onclick = () => {
        modal.classList.remove('open');
        goToStep(targetStep, true);
      };
    }
    if (applyBtn) {
      applyBtn.onclick = () => {
        if (!validation.roleParityGuard.isValid) {
          STATE.librarianRoleMode = validation.roleParityGuard.recommendedRoleMode || 'co_instruction_inquiry';
        }
        if (validation.antiStigmaGuard.hasRisk) {
          STATE.coTeachingApproach = validation.antiStigmaGuard.recommendedApproachId || 'parallel_station';
          STATE.supportDeliveryMode = validation.antiStigmaGuard.recommendedDeliveryMode || 'station_rotation';
        }
        modal.classList.remove('open');
        refreshUI();
        goToStep(targetStep, true);
        showToast('✨ 권장 협력 역할(5:5 균형) 및 학생 배려 설정이 자동 반영되었습니다!');
      };
    }
  }

  function goToStep(stepNo, bypassGuard) {
    const targetStep = Math.min(5, Math.max(1, +stepNo || 1));
    if (!bypassGuard && global.CooperationEngine && typeof global.CooperationEngine.validateTranslationStep === 'function') {
      const validation = global.CooperationEngine.validateTranslationStep(targetStep, STATE, KB);
      if (validation.requiresTeacherConfirmation) {
        openSafetyGuardModal(validation, targetStep);
        return;
      }
    }

    CURRENT_STEP = targetStep;
    document.querySelectorAll('.wizard-step-tab, .sidebar-item[data-goto-step]').forEach(tab => {
      const s = +tab.getAttribute('data-goto-step');
      tab.classList.toggle('active', s === CURRENT_STEP);
      tab.classList.toggle('done', s < CURRENT_STEP);
    });
    const sb = document.getElementById('app-sidebar');
    const sbBg = document.getElementById('sidebar-backdrop');
    if (sb) sb.classList.remove('open');
    if (sbBg) sbBg.classList.remove('open');
    document.querySelectorAll('.wizard-panel').forEach(panel => {
      panel.classList.toggle('active', +panel.getAttribute('data-step-panel') === CURRENT_STEP);
    });

    if (CURRENT_STEP >= 3) {
      HAS_SELECTED_GRADE_SUBJECT = true;
    }

    if (CURRENT_STEP === 3) {
      renderInquiryStep();
    } else if (CURRENT_STEP === 4) {
      renderStrategyBank();
    } else if (CURRENT_STEP === 5) {
      // 5단계 도착 시 현재 선택된 주제·장르·3단계·4단계 전략으로 항상 최신 결과물 재생성!
      regenerateAll();
      recordRecentLesson();
    }

    updateStepperSummary();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // 5단계 최종 지도안 확인 페이지 도착 시 베타테스터 의견 팝업 자동 안내 (세션당 1회)
    if (CURRENT_STEP === 5 && !betaFeedbackAutoShown && Auth && Auth.isAuthorized()) {
      betaFeedbackAutoShown = true;
      setTimeout(() => {
        if (CURRENT_STEP === 5) openBetaFeedbackModal();
      }, 550);
    }
  }

  function updateStepperSummary() {
    const trackNames = { A: '교과×사서교사 협력수업', B: '초등교사 단독수업', C: '사서교사 단독수업' };
    const subj = KB && KB.subjectByKey ? KB.subjectByKey[STATE.subjectKey] : null;
    const s1 = document.getElementById('summary-step-1');
    const s2 = document.getElementById('summary-step-2');
    const s3 = document.getElementById('summary-step-3');
    const s4 = document.getElementById('summary-step-4');
    const s1Text = trackNames[STATE.track] || '협력수업';
    const s2Text = `${STATE.grade}학년 · ${STATE.track === 'C' ? '도서관과 정보생활' : (subj ? subj.short : '')}`;
    if (s1) s1.textContent = s1Text;
    if (s2) s2.textContent = s2Text;
    const hdrChip = document.getElementById('header-context-chip');
    if (hdrChip) {
      if (HAS_SELECTED_GRADE_SUBJECT) {
        hdrChip.textContent = s2Text;
        hdrChip.style.display = '';
      } else {
        hdrChip.textContent = '';
        hdrChip.style.display = 'none';
      }
    }
    const homeRoleEl = document.getElementById('home-profile-role');
    if (homeRoleEl) {
      const u = Auth && Auth.getCurrentUser ? Auth.getCurrentUser() : null;
      const rolePrefix = (u && u.role) ? `${u.role} · ` : '';
      homeRoleEl.textContent = `${rolePrefix}${s1Text}`;
    }
    const inqCnt = (STATE.selectedInquiryStrategies || []).length;
    const infoCnt = (STATE.selectedStrategies || []).length;
    if (s3) s3.textContent = inqCnt ? `개념탐구 ${inqCnt}종 선택됨` : '탐구 단계 선택 (선택사항)';
    if (s4) s4.textContent = infoCnt ? `정보·독서 ${infoCnt}종 선택됨` : '직접 선택 (미선택 시 자동 추천)';
  }

  function getSuggestedTopicSample() {
    const subj = KB && KB.subjectByKey ? KB.subjectByKey[STATE.subjectKey] : null;
    const area = subj ? (subj.areas.find(a => a.id === STATE.areaId) || subj.areas[0]) : null;
    if (STATE.track === 'C') {
      const std = (KB.library.standards || []).find(s => s.code === STATE.libStdCode);
      return std ? std.text.replace(/\.$/, '') : '도서관에서 목적에 맞는 자료 찾기';
    }
    if (STATE.knowledge && STATE.knowledge.length) {
      return `${STATE.knowledge.slice(0, 2).join('·')} 탐구`;
    }
    return area ? `${area.name} 탐구` : '핵심 개념 탐구';
  }

  function getMaxCombinedStrategies() {
    return (STATE.track === 'A' && STATE.scheduleModel === 'split_2session') ? 4 : 3;
  }

  function getCombinedSelectedStrategyIds() {
    return uniq([...(STATE.selectedInquiryStrategies || []), ...(STATE.selectedStrategies || [])]);
  }

  /* ---------------- 상태 정규화 ---------------- */
  function normalizeState(autoPickStrategies) {
    const g = +STATE.grade || 4;
    // Prompt 6-7: 1~2학년은 활동지 글자 크기 '크게'를 기본값으로 설정
    if (!STATE.worksheetOptions || typeof STATE.worksheetOptions !== 'object') {
      STATE.worksheetOptions = { mode: 'student', fontSize: g <= 2 ? 'large' : 'normal', boxHeight: 'normal', _userPickedFont: false };
    } else if (!STATE.worksheetOptions._userPickedFont) {
      STATE.worksheetOptions.fontSize = g <= 2 ? 'large' : 'normal';
    }
    let subj = KB.subjectByKey[STATE.subjectKey] || KB.subjects[0];
    if (!subj) subj = KB.subjects[0];
    STATE.subjectKey = subj.key;

    const area = subj.areas.find(a => a.id === STATE.areaId) || subj.areas[0];
    STATE.areaId = area ? area.id : '';

    if (!STATE.knowledge || !STATE.knowledge.length || !STATE.knowledge.every(k => area.knowledge.includes(k))) {
      STATE.knowledge = area ? area.knowledge.slice(0, 2) : [];
    }
    if (!STATE.skills || !STATE.skills.length || !STATE.skills.every(s => area.skills.includes(s))) {
      STATE.skills = area ? area.skills.slice(0, 2) : [];
    }

    // 다중 글 종류 배열 동기화
    if (!Array.isArray(STATE.genres) || !STATE.genres.length) {
      STATE.genres = [STATE.genre || 'expository'];
    }
    STATE.genres = uniq(STATE.genres).filter(id => TEXT_GENRES.some(t => t.id === id));
    if (!STATE.genres.length) STATE.genres = ['expository'];
    STATE.genre = STATE.genres[0];

    // 1) 교과 성취기준 정규화 (협력수업 A 및 교과교사 단독수업 B)
    const recSubj = recommendSubjectStandards(KB, g, subj, area, STATE.topic, STATE.knowledge, STATE.skills);
    if (!STATE.subjStdCode || !recSubj.some(s => s.code === STATE.subjStdCode)) {
      const recPick = recSubj.find(s => s.isRecommended) || recSubj[0];
      STATE.subjStdCode = recPick ? recPick.code : '';
    }

    // 2) 2022 도서관과 정보생활 성취기준 정규화 (협력수업 A 및 사서교사 단독수업 C)
    const recLib = recommendLibraryStandards(KB, g, subj, area, STATE.topic, STATE.skills);
    const band = gradeBandOf(g);
    const curStd = (KB.library.standards || []).find(s => s.code === STATE.libStdCode);
    if (!curStd || curStd.band !== band) {
      const recLibPick = recLib.find(s => s.isRecommended) || recLib[0] || (KB.library.standards || [])[0];
      STATE.libStdCode = recLibPick ? recLibPick.code : '';
    }

    // 수업 주제는 교사가 직접 작성할 수 있도록 공백을 유지 (강제 자동 채움 금지!)
    const frameWithTopic = suggestConceptualFrame(KB, { ...STATE, concept1: '', concept2: '' });
    if (autoPickStrategies || !STATE.concept1) STATE.concept1 = frameWithTopic.concept1;
    if (autoPickStrategies || !STATE.concept2) STATE.concept2 = frameWithTopic.concept2;
    if (autoPickStrategies) {
      STATE.unitTitle = '';
      STATE.factualQ = '';
      STATE.conceptualQ = '';
      STATE.debatableQ = '';
      STATE.generalization = '';
      STATE.aiReadingText = null;
      STATE.aiLessonPlan = null;
      STATE.activeCourseId = '';
    }

    // 현재 학년에 부적합한 전략은 3단계·4단계 모두에서 자동 제외
    const filterSuitable = arr => (Array.isArray(arr) ? arr : []).filter(id => {
      const s = global.StrategyCatalog.byId[id];
      return s && global.StrategyCatalog.isGradeSuitable(s, g);
    });
    STATE.selectedInquiryStrategies = filterSuitable(STATE.selectedInquiryStrategies).slice(0, 3);
    // 샘플·저장 수업의 4단계 선택 중 개념탐구로 옮긴 전략은 3단계 선택으로 이동 (3종을 넘는 것은 그대로 유지)
    if (!autoPickStrategies) {
      const keep = [];
      filterSuitable(STATE.selectedStrategies).forEach(id => {
        const inq = STATE.selectedInquiryStrategies;
        if (global.StrategyCatalog.byId[id].sourceTtl !== 'concept_inquiry') keep.push(id);
        else if (inq.includes(id)) return;
        else if (inq.length < 3) inq.push(id);
        else keep.push(id);
      });
      STATE.selectedStrategies = keep;
    }
    if (autoPickStrategies) {
      // 맞춤형 추천 코스가 미리 눌려 있지 않도록 4단계 선택을 비워 두고, 교사가 직접 선택하도록 함 (미선택 시 5단계에서 자동 추천 적용)
      STATE.selectedStrategies = [];
    } else {
      STATE.selectedStrategies = filterSuitable(STATE.selectedStrategies).slice(0, getMaxCombinedStrategies());
    }

    if (global.CooperationEngine && typeof global.CooperationEngine.bindEntitiesForCurriculum === 'function') {
      const bound = global.CooperationEngine.bindEntitiesForCurriculum(KB, {
        ...STATE,
        picratCode: autoPickStrategies ? '' : STATE.picratCode,
      });
      if (autoPickStrategies || !STATE.infoActivities || !STATE.infoActivities.length) {
        STATE.infoActivities = bound.recommendedInfoActivities.map(a => a.id);
      }
      if (autoPickStrategies || !STATE.picratCode) {
        STATE.picratCode = bound.picratRecommendation.code;
      }
    }
  }

  /* =====================================================================
   *  인증코드별(DD2026: 교과교사 / LIB2026: 사서교사) 맞춤 우선 추천 & 안내 팝업
   * ===================================================================== */
  function getEntryCodeProfile() {
    const u = Auth && Auth.getCurrentUser ? Auth.getCurrentUser() : null;
    if (!u) return null;
    const code = String(u.inviteCodeUsed || '').trim().toUpperCase();
    if (code === 'LIB2026' || u.role === '사서교사') return 'LIB';
    if (code === 'DD2026' || u.role === '초등교사') return 'DD';
    return 'DD';
  }

  function showEntryRoleGuidePopup(profile) {
    const mode = profile || getEntryCodeProfile() || 'DD';
    if (mode === 'LIB') {
      openContextHelpModal(
        '📖 사서교사 맞춤 활용 안내',
        '사서교사 선생님을 위한 스튜디오 활용 가이드',
        `
          <div class="help-pop-section">
            <div class="help-pop-highlight">
              <div style="margin-bottom:4px">반갑습니다, 선생님! <strong>사서교사 전용 모드</strong>로 입장하셨습니다.</div>
              <div>이 안내 창을 닫으면 1단계 화면에서 사서교사 선생님이 가장 많이 활용하시는 수업 형태에 <strong>별표(⭐⭐)와 굵은 강조 테두리</strong>가 표시됩니다.</div>
            </div>
          </div>

          <div class="help-pop-section">
            <h4>⭐⭐ 1. 도서관 단독수업 설계 — 『📖 사서교사 단독수업』</h4>
            <ul class="help-pop-list">
              <li><strong>교육과정 완벽 연동:</strong> 『2022 도서관과 정보생활』 학년군별 성취기준과 <strong>도서관 교과 핵심역량</strong>만 엄격하게 표출되는 <strong>Big6 6단계 지도안</strong>을 생성합니다.</li>
              <li><strong>실전 읽기 지문 &amp; 활동지:</strong> KDC 주제 분류(000~900) 서가 탐색, 책 차례·찾아보기 활용, 사실과 의견 구분, 믿을 만한 자료 확인, 저작권·출처 적기 활동지를 학년별 적정 분량으로 즉시 인쇄할 수 있습니다.</li>
            </ul>
          </div>

          <div class="help-pop-section">
            <h4>⭐⭐ 2. 담임(교과)교사와의 협력수업 제안·설계 — 『🤝 교과×사서교사 협력수업』</h4>
            <ul class="help-pop-list">
              <li><strong>2열 코티칭 지도안:</strong> 초등 11개 교과 성취기준과 도서관 성취기준을 1:1로 매핑하여, <strong>[교과교사 활동]과 [사서교사 활동]이 5:5로 나란히 분리된 협력 지도안</strong>을 자동 생성합니다.</li>
              <li><strong>사전협의 &amp; 추천 서가 자동화:</strong> 단원별 추천 KDC 서가, 도서관 탐구활동 8대 유형, 교사 간 5분 사전·사후 협의 체크리스트가 함께 제공되어 교과교사에게 협력수업을 제안하기 매우 편리합니다.</li>
            </ul>
          </div>

          <div class="help-pop-box">
            💡 <strong>시작 방법:</strong> 아래 <strong>[확인]</strong>을 눌러 창을 닫은 뒤, 1단계 화면에서 <strong>별표(⭐⭐)와 굵은 테두리</strong>가 표시된 <strong>『사서교사 단독수업』</strong> 또는 <strong>『교과×사서교사 협력수업』</strong> 카드를 클릭해 수업을 시작해 보세요!
          </div>
        `
      );
    } else {
      openContextHelpModal(
        '🏫 초등 교과교사 맞춤 활용 안내',
        '교과교사 선생님을 위한 스튜디오 활용 가이드',
        `
          <div class="help-pop-section">
            <div class="help-pop-highlight">
              <div style="margin-bottom:4px">반갑습니다, 선생님! <strong>초등 교과교사 전용 모드</strong>로 입장하셨습니다.</div>
              <div>이 안내 창을 닫으면 1단계 화면에서 교과교사 선생님이 가장 많이 활용하시는 수업 형태에 <strong>별표(⭐⭐)와 굵은 강조 테두리</strong>가 표시됩니다.</div>
            </div>
          </div>

          <div class="help-pop-section">
            <h4>⭐⭐ 1. 교실 교과수업 설계 — 『🏫 초등교사 단독수업 (교실수업)』</h4>
            <ul class="help-pop-list">
              <li><strong>2022 개정 교과 성취기준 연결:</strong> 11개 교과의 성취기준을 학년군·영역별로 골라 <strong>40분 차시 지도안</strong> 초안을 만듭니다. 성취기준은 공개 정리본을 옮긴 것이므로 <strong>제출 전 교육부 고시 원문과 대조</strong>해 주세요.</li>
              <li><strong>읽기 지문 &amp; 활동지 초안:</strong> 내장 지문이 있는 주제는 학년별 읽기 글을, 없는 주제는 <strong>교사가 채우는 틀</strong>을 제공합니다. 사용 전 내용의 사실 여부를 확인해 주세요.</li>
            </ul>
          </div>

          <div class="help-pop-section">
            <h4>⭐ 2. 학교도서관 연계 수업 설계 — 『🤝 교과×사서교사 협력수업』</h4>
            <ul class="help-pop-list">
              <li>우리 반 교과 단원 수업에 학교도서관 도서 탐색과 사서교사의 정보활용 교육을 결합하고 싶을 때 선택하세요. <strong>교과교사·사서교사 2열 코티칭 지도안</strong>과 단원 맞춤 KDC 추천 서가가 자동 구성됩니다.</li>
            </ul>
          </div>

          <div class="help-pop-box">
            💡 <strong>시작 방법:</strong> 아래 <strong>[확인]</strong>을 눌러 창을 닫은 뒤, 1단계 화면에서 <strong>별표(⭐⭐)와 굵은 테두리</strong>가 표시된 <strong>『초등교사 단독수업』</strong> 또는 <strong>『교과×사서교사 협력수업』</strong> 카드를 클릭해 수업을 시작해 보세요!
          </div>
        `
      );
    }
  }

  function applyRolePriorityOnEntry(openPopup = true) {
    const profile = getEntryCodeProfile() || 'DD';
    // 실제 수업(2단계)으로 바로 넘어가지 않고 1단계 화면을 유지하되, 우선 선택 확률이 높은 트랙을 기본 하이라이트로 설정
    STATE.track = profile === 'LIB' ? 'C' : 'B';
    STATE.topic = '';
    normalizeState(true);
    CURRENT_STEP = 1;
    document.querySelectorAll('.wizard-step-tab').forEach(btn => {
      btn.classList.toggle('active', +btn.getAttribute('data-goto-step') === 1);
    });
    document.querySelectorAll('.wizard-panel').forEach(panel => {
      panel.classList.toggle('active', +panel.getAttribute('data-step-panel') === 1);
    });
    refreshUI();
    if (openPopup) {
      showEntryRoleGuidePopup(profile);
    }
  }

  /* =====================================================================
   *  Step 1 ~ Step 3 컨트롤 렌더링
   * ===================================================================== */
  function renderQuickSampleBar() {
    const el = document.getElementById('quick-sample-bar');
    if (!el) return;
    const profile = getEntryCodeProfile();

    // 입장 코드 유형에 따라 우선 추천 예시를 앞쪽으로 정렬하고 ★ 별표 및 강조 테두리 부여
    const orderedSamples = [...QUICK_SAMPLES].sort((a, b) => {
      if (profile === 'LIB') {
        const rank = t => (t === 'C' ? 0 : t === 'A' ? 1 : 2);
        return rank(a.state.track) - rank(b.state.track);
      }
      if (profile === 'DD') {
        const rank = t => (t === 'B' ? 0 : t === 'A' ? 1 : 2);
        return rank(a.state.track) - rank(b.state.track);
      }
      return 0;
    });

    el.innerHTML = orderedSamples.map(s => {
      const isPriority = (profile === 'DD' && s.state.track === 'B') || (profile === 'LIB' && (s.state.track === 'C' || s.state.track === 'A'));
      const starPrefix = isPriority ? '⭐ 우선 추천 · ' : '';
      return `
        <button type="button" class="sample-pill ${isPriority ? 'priority-sample' : ''}" data-sample-id="${esc(s.id)}">
          <span class="sample-badge ${isPriority ? 'priority-badge' : ''}">${esc(starPrefix + s.badge)}</span>
          <span class="sample-title">${esc(s.title)}</span>
        </button>
      `;
    }).join('');
  }

  function renderTrackSelector() {
    const profile = getEntryCodeProfile();
    const reopenBtn = document.getElementById('btn-reopen-role-guide');
    if (reopenBtn) {
      if (profile) {
        reopenBtn.style.display = 'inline-flex';
        reopenBtn.textContent = profile === 'LIB'
          ? '💡 사서교사 맞춤 활용 안내 보기'
          : '💡 교과교사 맞춤 활용 안내 보기';
      } else {
        reopenBtn.style.display = 'none';
      }
    }

    const roleBannerEl = document.getElementById('step1-role-recommend-banner');
    if (roleBannerEl) {
      roleBannerEl.style.display = 'none';
      roleBannerEl.innerHTML = '';
    }

    document.querySelectorAll('.track-card').forEach(card => {
      const t = card.getAttribute('data-track');
      card.classList.toggle('active', t === STATE.track);
      card.classList.remove('role-priority-primary', 'role-priority-secondary', 'role-priority-lib');

      const slot = card.querySelector('[data-priority-slot]');
      if (slot) slot.innerHTML = '';

      if (profile === 'DD') {
        if (t === 'B') {
          card.classList.add('role-priority-primary');
          if (slot) slot.innerHTML = `<span class="track-star-ribbon primary">★ 추천</span>`;
        } else if (t === 'A') {
          card.classList.add('role-priority-secondary');
          if (slot) slot.innerHTML = `<span class="track-star-ribbon secondary">도서관 연계</span>`;
        } else if (slot) {
          slot.innerHTML = `<span class="track-tag tag-amber">도서관</span>`;
        }
      } else if (profile === 'LIB') {
        if (t === 'C') {
          card.classList.add('role-priority-primary', 'role-priority-lib');
          if (slot) slot.innerHTML = `<span class="track-star-ribbon lib-primary">★ 추천</span>`;
        } else if (t === 'A') {
          card.classList.add('role-priority-secondary', 'role-priority-lib');
          if (slot) slot.innerHTML = `<span class="track-star-ribbon primary">★ 협력 추천</span>`;
        } else if (slot) {
          slot.innerHTML = `<span class="track-tag tag-mint">교실수업</span>`;
        }
      } else if (slot) {
        const tagMap = {
          A: `<span class="track-tag tag-indigo">협력수업</span>`,
          B: `<span class="track-tag tag-mint">교실수업</span>`,
          C: `<span class="track-tag tag-amber">도서관</span>`,
        };
        slot.innerHTML = tagMap[t] || '';
      }
    });
    const subjWrap = document.getElementById('subject-config-section');
    const subjStdWrap = document.getElementById('subject-std-section');
    const libWrap = document.getElementById('library-config-section');
    const modeBWrap = document.getElementById('track-b-mode-wrap');

    // 협력수업(A): 교과 성취기준 + 2022 도서관과 정보생활 성취기준 2개 모두 제시
    // 교실수업(B, 교과교사 단독): 교과 성취기준만 제시 (도서관 성취기준 숨김)
    // 도서관과 정보생활(C, 사서교사 단독): 2022 도서관과 정보생활 성취기준만 제시 (교과 성취기준 숨김)
    const showSubject = STATE.track === 'A' || STATE.track === 'B';
    const showLibrary = STATE.track === 'A' || STATE.track === 'C';

    if (subjWrap) subjWrap.style.display = showSubject ? 'block' : 'none';
    if (subjStdWrap) subjStdWrap.style.display = showSubject ? 'block' : 'none';
    if (libWrap) libWrap.style.display = showLibrary ? 'block' : 'none';
    if (modeBWrap) modeBWrap.style.display = STATE.track === 'B' ? 'block' : 'none';

    const c1Title = document.getElementById('step2-card1-title');
    const c1Desc = document.getElementById('step2-card1-desc');
    if (c1Title && c1Desc) {
      if (STATE.track === 'C') {
        c1Title.textContent = '대상 학년 선택';
        c1Desc.textContent = '2022 도서관과 정보생활 수업을 진행할 대상 학년을 선택해 주세요.';
      } else {
        c1Title.textContent = '대상 학년과 교과 · 단원 영역 선택';
        c1Desc.textContent = '수업을 진행할 학년과 교과목, 단원 영역을 차례대로 선택해 주세요.';
      }
    }

    const libTitle = document.getElementById('library-std-title');
    const libDesc = document.getElementById('library-std-desc');
    if (libTitle && libDesc) {
      if (STATE.track === 'C') {
        libTitle.textContent = '적용할 『2022 도서관과 정보생활』 성취기준 선택';
        libDesc.textContent = '선택한 학년군에 해당하는 2022 도서관과 정보생활 교육과정 성취기준과 추천 KDC 서가를 선택해 주세요.';
      } else {
        libTitle.textContent = '연계할 『2022 도서관과 정보생활』 성취기준 선택';
        libDesc.textContent = '협력수업을 위해 선택한 학년·교과 성취기준과 가장 잘 어울리는 2022 도서관과 정보생활 성취기준과 KDC 서가가 자동 추천됩니다.';
      }
    }

    // 표시되는 섹션 카드의 번호 배지(1, 2, 3...) 자동 정렬
    const stack = document.getElementById('step2-cards-stack');
    if (stack) {
      let num = 1;
      stack.querySelectorAll('.step-section-card').forEach(card => {
        if (card.style.display !== 'none') {
          const badge = card.querySelector('.sec-num-badge');
          if (badge) badge.textContent = String(num++);
        }
      });
    }

    const coopConsultCard = document.getElementById('coop-consultation-card');
    if (coopConsultCard) {
      coopConsultCard.style.display = STATE.track === 'A' ? 'block' : 'none';
    }
    const stack4 = document.getElementById('step4-cards-stack') || document.getElementById('step3-cards-stack');
    if (stack4) {
      let num4 = 1;
      stack4.querySelectorAll('.step-section-card').forEach(card => {
        if (card.style.display !== 'none') {
          const badge = card.querySelector('.sec-num-badge');
          if (badge) badge.textContent = String(num4++);
        }
      });
    }
  }

  function renderCurriculumControls() {
    document.querySelectorAll('.grade-btn').forEach(btn => {
      btn.classList.toggle('active', +btn.getAttribute('data-grade') === +STATE.grade);
    });

    const subjGrid = document.getElementById('subject-grid');
    if (subjGrid) {
      subjGrid.innerHTML = KB.subjects.map(s => {
        const fitGrade = s.grades.includes(+STATE.grade);
        return `
          <button type="button" class="subj-btn ${s.key === STATE.subjectKey ? 'active' : ''} ${fitGrade ? '' : 'sub-grade-warn'}"
                  data-subj-key="${esc(s.key)}" title="${esc(s.desc)} (권장: ${s.grades.join(',')}학년)">
            <span class="subj-icon">${s.icon}</span>
            <span class="subj-name">${esc(s.short)}</span>
            <span class="subj-grades">${s.grades[0]}~${s.grades[s.grades.length - 1]}학년</span>
          </button>`;
      }).join('');
    }

    const subj = KB.subjectByKey[STATE.subjectKey] || KB.subjects[0];
    const area = subj.areas.find(a => a.id === STATE.areaId) || subj.areas[0];

    const areaSel = document.getElementById('area-select');
    if (areaSel && subj) {
      areaSel.innerHTML = subj.areas.map(a =>
        `<option value="${esc(a.id)}" ${a.id === area.id ? 'selected' : ''}>${esc(a.name)} — ${esc(a.knowledge.slice(0, 3).join(', '))}</option>`
      ).join('');
    }

    const ciBox = document.getElementById('ontology-core-idea');
    if (ciBox && area) {
      ciBox.innerHTML = `
        <button type="button" class="btn-help-chip" data-help-key="step2_core_idea">
          💡 단원 핵심 아이디어 · 교과 핵심역량 보기
        </button>
      `;
    }

    const kWrap = document.getElementById('knowledge-chips');
    if (kWrap && area) {
      kWrap.innerHTML = area.knowledge.map(k => {
        const on = STATE.knowledge.includes(k);
        return `<button type="button" class="chip-toggle ${on ? 'active' : ''}" data-k="${esc(k)}">${on ? '✓ ' : ''}${esc(k)}</button>`;
      }).join('');
    }

    const sWrap = document.getElementById('skill-chips');
    if (sWrap && area) {
      sWrap.innerHTML = area.skills.map(s => {
        const on = STATE.skills.includes(s);
        return `<button type="button" class="chip-toggle skill ${on ? 'active' : ''}" data-s="${esc(s)}">${on ? '✓ ' : ''}${esc(s)}</button>`;
      }).join('');
    }

    // 1) 교과 성취기준 목록 렌더링 (코드 순서 고정 · 추천 1개만 ★ 추천, 선택 항목은 ✓ 선택됨 표시)
    const subjStdTitleEl = document.getElementById('subject-std-title');
    if (subjStdTitleEl && subj) {
      subjStdTitleEl.textContent = `적용할 2022 개정 『${subj.short}』 교과 성취기준 선택`;
    }
    const subjListEl = document.getElementById('subject-std-list');
    if (subjListEl && subj && area) {
      const recSubjStds = recommendSubjectStandards(KB, STATE.grade, subj, area, STATE.topic, STATE.knowledge, STATE.skills);
      if (!STATE.subjStdCode || !recSubjStds.some(s => s.code === STATE.subjStdCode)) {
        const recPick = recSubjStds.find(s => s.isRecommended) || recSubjStds[0];
        STATE.subjStdCode = recPick ? recPick.code : '';
      }
      subjListEl.innerHTML = recSubjStds.map(std => {
        const on = std.code === STATE.subjStdCode;
        return `
          <label class="lib-std-item compact-std-item ${on ? 'active' : ''}">
            <input type="radio" name="subjStd" value="${esc(std.code)}" ${on ? 'checked' : ''}>
            <div class="lib-std-body">
              <div class="lib-std-head">
                <div class="lib-std-badges">
                  <span class="lib-code" style="background:#0f766e;color:#fff;padding:2px 7px;border-radius:6px">${esc(std.code)}</span>
                  ${std.isRecommended ? '<span class="lib-rec-badge">추천</span>' : ''}
                  ${on ? '<span class="lib-selected-badge">✓ 선택</span>' : ''}
                </div>
                <button type="button" class="btn-help-mini" data-std-help="subj:${esc(std.code)}" title="성취기준 해설 보기">?</button>
              </div>
              <div class="lib-std-text">${esc(std.text)}</div>
            </div>
          </label>`;
      }).join('');
    }

    // 2) 2022 도서관과 정보생활 성취기준 목록 렌더링 (코드 순서 고정 · 추천 1개만 표시)
    const libListEl = document.getElementById('library-std-list');
    if (libListEl) {
      const recStds = recommendLibraryStandards(KB, STATE.grade, subj, area, STATE.topic, STATE.skills);
      libListEl.innerHTML = recStds.map(std => {
        const on = std.code === STATE.libStdCode;
        return `
          <label class="lib-std-item compact-std-item ${on ? 'active' : ''}">
            <input type="radio" name="libStd" value="${esc(std.code)}" ${on ? 'checked' : ''}>
            <div class="lib-std-body">
              <div class="lib-std-head">
                <div class="lib-std-badges">
                  <span class="lib-code">${esc(std.code)}</span>
                  <span class="lib-area-tag">${esc(std.areaName)}</span>
                  ${std.isRecommended ? '<span class="lib-rec-badge">추천</span>' : ''}
                  ${on ? '<span class="lib-selected-badge">✓ 선택</span>' : ''}
                </div>
                <button type="button" class="btn-help-mini" data-std-help="lib:${esc(std.code)}" title="성취기준 해설 보기">?</button>
              </div>
              <div class="lib-std-text">${esc(std.text)}</div>
            </div>
          </label>`;
      }).join('');
    }

    const kdcEl = document.getElementById('kdc-recommend-box');
    if (kdcEl) {
      const kdcs = recommendKDC(STATE.subjectKey, area ? area.name : '', `${STATE.topic} ${STATE.knowledge.join(' ')}`);
      kdcEl.innerHTML = kdcs.map((k, i) => `
        <span class="kdc-badge ${i === 0 ? 'primary' : ''}">
          <strong>추천 서가: KDC ${k.code} ${esc(k.name)}</strong>
        </span>
      `).join('') + `<button type="button" class="btn-help-mini" data-help-key="step2_kdc_detail" title="추천 KDC 세부 분류 보기">? 세부 분류</button>`;
    }

    renderCoopEntityBindingBox();
    renderAreaSwitchSuggestion();
    renderLibraryCatalogMatches();

    const topicInput = document.getElementById('input-topic');
    if (topicInput) {
      topicInput.placeholder = `예: ${getSuggestedTopicSample()} (직접 입력하거나 비워 두면 선택한 성취기준에 맞춰 자동 구성)`;
      if (document.activeElement !== topicInput) topicInput.value = STATE.topic;
    }
    const c1Input = document.getElementById('input-concept1');
    if (c1Input && document.activeElement !== c1Input) c1Input.value = STATE.concept1;
    const c2Input = document.getElementById('input-concept2');
    if (c2Input && document.activeElement !== c2Input) c2Input.value = STATE.concept2;

    const frame = suggestConceptualFrame(KB, STATE);
    const cHintEl = document.getElementById('concept-recommend-chips');
    if (cHintEl) {
      cHintEl.innerHTML = frame.conceptCandidates.slice(0, 8).map(c => {
        const isC1 = STATE.concept1 === c;
        const isC2 = STATE.concept2 === c;
        const activeCls = (isC1 || isC2) ? ' active' : '';
        const prefix = isC1 ? '① ' : (isC2 ? '② ' : '+ ');
        return `<button type="button" class="mini-concept-chip${activeCls}" data-concept="${esc(c)}">${prefix}${esc(c)}</button>`;
      }).join('');
    }

    // 글의 종류 복수 선택 칩 렌더링 (1~3개 선택 가능)
    const genreChipBar = document.getElementById('genre-chip-bar');
    if (genreChipBar) {
      const activeGenres = (Array.isArray(STATE.genres) && STATE.genres.length) ? STATE.genres : [STATE.genre || 'expository'];
      genreChipBar.innerHTML = TEXT_GENRES.map(g => {
        const on = activeGenres.includes(g.id);
        return `
          <button type="button" class="genre-chip compact-pill ${on ? 'active' : ''}" data-genre-id="${esc(g.id)}" aria-pressed="${on ? 'true' : 'false'}" title="${esc(g.desc)}">
            <span class="genre-chip-title">${on ? '✓ ' : ''}${esc(g.name)}</span>
          </button>`;
      }).join('');
    }
  }

  /* =====================================================================
   *  Prompt 6-1: 성취기준 전체 영역 검색 결과 & 다른 영역 전환 제안
   * ===================================================================== */
  function highlightQueryHtml(text, query) {
    const safe = esc(text || '');
    const tokens = String(query || '').trim().split(/\s+/).filter(Boolean).map(t => t.replace(/[\[\]]/g, ''));
    if (!tokens.length) return safe;
    const escapedTokens = tokens.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(`(${escapedTokens.join('|')})`, 'gi');
    return safe.replace(re, '<mark class="std-search-mark">$1</mark>');
  }

  function renderSubjStdSearchResults(query) {
    const resEl = document.getElementById('subj-std-search-results');
    const clearBtn = document.getElementById('btn-clear-subj-std-search');
    if (!resEl) return;
    const q = String(query || '').trim();
    if (clearBtn) clearBtn.style.display = q ? 'inline-flex' : 'none';
    if (!q) {
      resEl.style.display = 'none';
      resEl.innerHTML = '';
      return;
    }
    const subj = KB && KB.subjectByKey ? KB.subjectByKey[STATE.subjectKey] : null;
    if (!subj) {
      resEl.style.display = 'none';
      return;
    }
    const matches = searchSubjectStandards(KB, STATE.grade, subj, q);
    resEl.style.display = 'block';
    if (!matches.length) {
      resEl.innerHTML = `<div class="std-search-empty">🔎 "<strong>${esc(q)}</strong>"에 해당하는 ${STATE.grade}학년군 『${esc(subj.short)}』 성취기준을 찾지 못했습니다. 다른 낱말이나 코드(예: 4과09)로 검색해 보세요.</div>`;
      return;
    }
    resEl.innerHTML = `
      <div class="std-search-head">🔎 전체 영역 검색 결과 <strong>${matches.length}건</strong> (클릭하면 해당 영역과 성취기준으로 바로 이동합니다)</div>
      <div class="std-search-list">
        ${matches.map(m => `
          <button type="button" class="std-search-item" data-pick-std-code="${esc(m.code)}" data-pick-area-id="${esc(m.areaId)}">
            <div class="std-search-item-top">
              <span class="lib-code" style="background:#0f766e;color:#fff;padding:1px 6px;border-radius:5px">${highlightQueryHtml(m.code, q)}</span>
              <span class="lib-area-tag">${highlightQueryHtml(m.areaName, q)}</span>
            </div>
            <div class="std-search-item-text">${highlightQueryHtml(m.text, q)}</div>
          </button>
        `).join('')}
      </div>`;
  }

  function renderAreaSwitchSuggestion() {
    const boxes = [
      document.getElementById('area-switch-suggest-box'),
      document.getElementById('area-switch-suggest-box-topic'),
    ].filter(Boolean);
    if (!boxes.length) return;

    if (STATE.track === 'C') {
      boxes.forEach(b => { b.style.display = 'none'; b.innerHTML = ''; });
      return;
    }
    const subj = KB && KB.subjectByKey ? KB.subjectByKey[STATE.subjectKey] : null;
    const sug = subj ? suggestBetterAreaForTopic(KB, STATE.grade, subj, STATE.areaId, STATE.topic) : null;
    if (!sug) {
      boxes.forEach(b => { b.style.display = 'none'; b.innerHTML = ''; });
      return;
    }
    const html = `
      <div class="area-suggest-inner">
        <div class="area-suggest-text">
          💡 입력한 주제와 <strong>'${esc(sug.areaName)}'</strong> 영역 성취기준(${esc(sug.topStdCode || '')})이 더 잘 어울립니다.
          <small style="color:#475569">(자동으로 바뀌지 않으며, 아래 버튼을 누를 때만 변경됩니다)</small>
        </div>
        <button type="button" class="btn-secondary btn-xs btn-apply-area-suggest" data-suggest-area-id="${esc(sug.areaId)}" data-suggest-std-code="${esc(sug.topStdCode || '')}">
          📂 '${esc(sug.areaName)}' 영역으로 바꾸기
        </button>
      </div>`;
    boxes.forEach(b => {
      b.style.display = 'block';
      b.innerHTML = html;
    });
  }

  /* =====================================================================
   *  학교도서관 장서 계정 동기화 상태 관리 & 교과 핵심역량 관리자 수정 반영
   * ===================================================================== */
  const HOLDINGS_SYNC_UI = {
    busy: false,
    progressText: '',
    pendingPrompt: null, // { type: 'upload_local', record } | { type: 'conflict', localRecord, remoteMeta, newerSide } | { type: 'delete_choice' }
  };
  let COMPETENCY_OVERRIDES = {};

  function applyCompetencyOverridesToKB(overridesMap) {
    COMPETENCY_OVERRIDES = (overridesMap && typeof overridesMap === 'object') ? { ...overridesMap } : {};
    if (!KB) return;
    (KB.subjects || []).forEach(subj => {
      const ov = COMPETENCY_OVERRIDES[subj.key];
      if (ov && Array.isArray(ov.competencies)) {
        subj.competencies = normalizeCompetencies(ov.competencies);
        subj.competencyOverrideMeta = { updatedAt: ov.updatedAt || '', updatedBy: ov.updatedBy || '관리자' };
      } else {
        subj.competencies = normalizeCompetencies(subj.defaultCompetencies || []);
        subj.competencyOverrideMeta = null;
      }
    });
    if (KB.library) {
      const libOv = COMPETENCY_OVERRIDES.library;
      if (libOv && Array.isArray(libOv.competencies)) {
        KB.library.competencies = normalizeCompetencies(libOv.competencies);
        KB.library.competencyOverrideMeta = { updatedAt: libOv.updatedAt || '', updatedBy: libOv.updatedBy || '관리자' };
      } else {
        KB.library.competencies = normalizeCompetencies(KB.library.defaultCompetencies || []);
        KB.library.competencyOverrideMeta = null;
      }
    }
  }

  function renderLibrarySyncBoxHtml(summary) {
    const user = Auth && Auth.getCurrentUser ? Auth.getCurrentUser() : null;
    const isMember = Boolean(user && !user.isGuest);
    const parts = [];

    if (HOLDINGS_SYNC_UI.busy) {
      parts.push(`
        <div class="lib-sync-prompt-box">
          ⏳ <strong>${esc(HOLDINGS_SYNC_UI.progressText || '장서 목록을 동기화하는 중입니다...')}</strong>
        </div>`);
    }

    if (!isMember) {
      parts.push(`
        <div class="lib-guest-hint">
          💻 <strong>비회원 모드</strong> — 올리신 장서는 이 기기에만 저장됩니다. <strong>개인 회원으로 로그인하면 다른 컴퓨터에서도 같은 장서를 바로 쓸 수 있어요.</strong>
        </div>`);
    }

    const p = HOLDINGS_SYNC_UI.pendingPrompt;
    if (p && p.type === 'upload_local' && isMember) {
      const rec = p.record || {};
      parts.push(`
        <div class="lib-sync-prompt-box">
          <div>☁️ 이 기기에만 저장된 장서 <strong>${esc(rec.fileName || '')} (${(+rec.totalBooks || 0).toLocaleString()}권)</strong>가 있습니다. 내 계정에 저장해 다른 컴퓨터에서도 쓸까요?</div>
          <div class="lib-sync-actions">
            <button type="button" class="btn-primary btn-xs" data-lib-sync-action="upload_local">☁️ 내 계정에 저장</button>
            <button type="button" class="btn-secondary btn-xs" data-lib-sync-action="dismiss_prompt">이 기기만 유지</button>
          </div>
        </div>`);
    } else if (p && p.type === 'conflict' && isMember) {
      const loc = p.localRecord || {};
      const rem = p.remoteMeta || {};
      const remNewer = p.newerSide === 'remote';
      parts.push(`
        <div class="lib-sync-prompt-box warn">
          <div><strong>⚠️ 이 기기의 장서와 계정에 저장된 장서가 서로 다릅니다.</strong> 덮어쓰지 않고 대기 중이니 사용할 쪽을 선택해 주세요.</div>
          <div class="lib-conflict-grid">
            <div class="lib-conflict-col">
              <div><strong>☁️ 내 계정(서버) 장서</strong> ${remNewer ? '<span class="lib-sync-badge synced">더 최근</span>' : ''}</div>
              <div>파일명: <strong>${esc(rem.fileName || '')}</strong></div>
              <div>권수: <strong>${(+rem.totalBooks || 0).toLocaleString()}권</strong> · 올린 날: ${esc(rem.uploadedAt || '기록 없음')}</div>
              <button type="button" class="btn-primary btn-xs" data-lib-sync-action="use_remote">☁️ 계정 장서 불러오기</button>
            </div>
            <div class="lib-conflict-col">
              <div><strong>💻 이 기기 장서</strong> ${!remNewer ? '<span class="lib-sync-badge local_only">더 최근</span>' : ''}</div>
              <div>파일명: <strong>${esc(loc.fileName || '')}</strong></div>
              <div>권수: <strong>${(+loc.totalBooks || 0).toLocaleString()}권</strong> · 올린 날: ${esc(loc.uploadedAt || '기록 없음')}</div>
              <button type="button" class="btn-secondary btn-xs" data-lib-sync-action="use_local">💻 이 기기 장서로 계정에 저장</button>
            </div>
          </div>
        </div>`);
    } else if (p && p.type === 'delete_choice' && isMember) {
      parts.push(`
        <div class="lib-sync-prompt-box danger">
          <div><strong>🗑️ 장서 지우기 범위를 선택해 주세요.</strong></div>
          <div style="font-size:12.5px;color:#7f1d1d;margin-top:3px">이 기기에서만 지우면 다른 컴퓨터와 계정에는 장서가 유지되며, 모두 지우면 계정에서도 삭제됩니다.</div>
          <div class="lib-sync-actions">
            <button type="button" class="btn-secondary btn-xs" data-lib-sync-action="delete_local">💻 이 기기에서만 지우기</button>
            <button type="button" class="btn-secondary btn-xs" style="color:#b91c1c;border-color:#fca5a5" data-lib-sync-action="delete_both">🗑️ 이 기기와 계정에서 모두 지우기</button>
            <button type="button" class="btn-secondary btn-xs" data-lib-sync-action="dismiss_prompt">취소</button>
          </div>
        </div>`);
    }

    if (summary && summary.loaded) {
      const statusMeta = {
        synced: { cls: 'synced', label: '☁️ 계정에 저장됨' },
        local_only: { cls: 'local_only', label: '💻 이 기기에만 있음' },
        syncing: { cls: 'syncing', label: '⏳ 동기화 중...' },
        failed: { cls: 'failed', label: '⚠️ 동기화 실패' },
        conflict: { cls: 'conflict', label: '🔀 기기·계정 선택 필요' },
      }[summary.syncStatus || 'local_only'] || { cls: 'local_only', label: '💻 이 기기에만 있음' };

      parts.push(`
        <div class="lib-sync-status-card">
          <div class="lib-sync-meta-row">
            <div>
              <strong>${esc(summary.fileName)}</strong>
              <span style="color:#475569">(${esc(summary.encoding || 'UTF-8')})</span>
              — 총 <strong>${summary.totalBooks.toLocaleString()}권</strong>
            </div>
            <span class="lib-sync-badge ${statusMeta.cls}">${statusMeta.label}</span>
          </div>
          <div class="lib-sync-meta-row" style="font-size:12px;color:#64748b">
            <span>올린 날짜: <strong>${esc(summary.uploadedAt || '방금 올림')}</strong>${summary.ignoredPiiCols && summary.ignoredPiiCols.length ? ` · 🔒 개인정보 의심 열 ${summary.ignoredPiiCols.length}개 자동 제외됨` : ''}</span>
            ${isMember && summary.syncStatus === 'local_only' && !(p && p.type === 'upload_local') ? `<button type="button" class="btn-secondary btn-xs" data-lib-sync-action="upload_local">☁️ 계정에 저장</button>` : ''}
            ${isMember && summary.syncStatus === 'failed' ? `<button type="button" class="btn-secondary btn-xs" data-lib-sync-action="retry_sync">🔄 다시 동기화</button>` : ''}
          </div>
          ${summary.syncError ? `<div style="font-size:12px;color:#b91c1c">⚠️ ${esc(summary.syncError)}</div>` : ''}
        </div>`);
    } else if (summary && summary.syncError) {
      parts.push(`<div class="lib-sync-prompt-box warn">⚠️ ${esc(summary.syncError)}</div>`);
    }

    return parts.join('');
  }

  async function syncHoldingsForSession(options) {
    const opts = options || {};
    if (!global.LibraryCatalog || !Auth || typeof Auth.syncMemberHoldings !== 'function') return;
    if (HOLDINGS_SYNC_UI.busy) return;
    HOLDINGS_SYNC_UI.busy = true;
    HOLDINGS_SYNC_UI.progressText = '계정에 저장된 학교도서관 장서를 확인하는 중...';
    renderLibraryCatalogMatches();

    try {
      const res = await Auth.syncMemberHoldings((done, total) => {
        HOLDINGS_SYNC_UI.progressText = `계정 장서를 불러오는 중... (${done}/${total} 조각)`;
        renderLibraryCatalogMatches();
      });

      HOLDINGS_SYNC_UI.busy = false;
      HOLDINGS_SYNC_UI.progressText = '';

      if (res.status === 'none') {
        global.LibraryCatalog.clearCatalog();
        STATE.selectedLibraryBooks = [];
        HOLDINGS_SYNC_UI.pendingPrompt = null;
      } else if (res.status === 'guest_local') {
        global.LibraryCatalog.loadFromCompactRecord(res.record, { syncStatus: 'local_only', syncError: '' });
        HOLDINGS_SYNC_UI.pendingPrompt = null;
      } else if (res.status === 'synced') {
        global.LibraryCatalog.loadFromCompactRecord(res.record, { syncStatus: 'synced', syncError: '' });
        HOLDINGS_SYNC_UI.pendingPrompt = null;
      } else if (res.status === 'loaded_remote') {
        global.LibraryCatalog.loadFromCompactRecord(res.record, { syncStatus: 'synced', syncError: '' });
        STATE.selectedLibraryBooks = [];
        HOLDINGS_SYNC_UI.pendingPrompt = null;
        if (!opts.silent && res.message) showToast(`📚 ${res.message}`);
      } else if (res.status === 'local_only_prompt') {
        global.LibraryCatalog.loadFromCompactRecord(res.record, { syncStatus: res.record.syncStatus || 'local_only', syncError: res.record.syncError || '' });
        HOLDINGS_SYNC_UI.pendingPrompt = { type: 'upload_local', record: res.record };
        if (!opts.silent) {
          showToast('💻 이 기기에만 저장된 장서가 있습니다. 장서 화면에서 계정에 저장할 수 있어요.');
        }
      } else if (res.status === 'conflict') {
        global.LibraryCatalog.loadFromCompactRecord(res.record, { syncStatus: 'conflict', syncError: '', remoteMeta: res.remoteMeta });
        HOLDINGS_SYNC_UI.pendingPrompt = {
          type: 'conflict',
          localRecord: res.record,
          remoteMeta: res.remoteMeta,
          newerSide: res.newerSide,
        };
        if (!opts.silent) {
          showToast('⚠️ 이 기기와 계정의 장서가 서로 다릅니다. 학교도서관 장서 화면에서 사용할 쪽을 선택해 주세요.');
        }
      } else if (res.status === 'offline_local') {
        global.LibraryCatalog.loadFromCompactRecord(res.record, { syncStatus: 'failed', syncError: res.message || '' });
        HOLDINGS_SYNC_UI.pendingPrompt = null;
      } else if (res.status === 'offline_empty') {
        global.LibraryCatalog.clearCatalog();
        global.LibraryCatalog.setSyncMeta({ syncStatus: 'failed', syncError: res.message || '' });
        HOLDINGS_SYNC_UI.pendingPrompt = null;
      }

      renderLibraryCatalogMatches();
      regenerateAll();
    } catch (err) {
      HOLDINGS_SYNC_UI.busy = false;
      HOLDINGS_SYNC_UI.progressText = '';
      global.LibraryCatalog.setSyncMeta({ syncStatus: 'failed', syncError: (err && err.message) || '동기화 중 오류가 발생했습니다.' });
      renderLibraryCatalogMatches();
    }
  }

  /* =====================================================================
   *  Prompt 6-3: 학교도서관 장서 목록 CSV 열 연결 & 소장 도서 매칭 렌더러
   *  - Step 2 카드 및 상단 헤더/5단계 모달(#lib-catalog-modal) 동시 동기화
   * ===================================================================== */
  function renderLibraryCatalogInto(prefix, customQuery) {
    const syncBox = document.getElementById(`${prefix}lib-catalog-sync-box`);
    const statusEl = document.getElementById(`${prefix}lib-catalog-status`);
    const mapBox = document.getElementById(`${prefix}lib-catalog-mapping-box`);
    const matchBox = document.getElementById(`${prefix}lib-catalog-matches-box`);
    const clearBtn = document.getElementById(prefix ? 'btn-modal-clear-lib-catalog' : 'btn-clear-lib-catalog');
    const resyncBtn = prefix ? document.getElementById('btn-modal-resync-lib-catalog') : null;
    const uploadLbl = prefix ? document.getElementById('modal-lib-upload-label') : null;
    const searchRow = prefix ? document.getElementById('modal-lib-search-row') : null;
    if (!global.LibraryCatalog || !matchBox) return;

    const summary = global.LibraryCatalog.getSummary();
    const user = Auth && Auth.getCurrentUser ? Auth.getCurrentUser() : null;
    const isMember = Boolean(user && !user.isGuest);

    if (clearBtn) clearBtn.style.display = summary.loaded ? 'inline-flex' : 'none';
    if (resyncBtn) resyncBtn.style.display = isMember ? 'inline-flex' : 'none';
    if (uploadLbl) uploadLbl.textContent = summary.loaded ? '📂 장서 새로 올리기(교체)' : '📂 장서 파일 올리기 (.csv)';
    if (searchRow) searchRow.style.display = summary.loaded ? 'block' : 'none';
    if (syncBox) syncBox.innerHTML = renderLibrarySyncBoxHtml(summary);
    if (statusEl) statusEl.innerHTML = '';

    if (!summary.loaded) {
      if (mapBox) { mapBox.style.display = 'none'; mapBox.innerHTML = ''; }
      matchBox.innerHTML = prefix
        ? `<div class="lib-no-match-box">📂 위 <strong>[장서 파일 올리기]</strong>에서 학교도서관 장서 목록 <strong>CSV 파일</strong>을 올리면, 현재 수업 주제에 맞는 소장 도서와 청구기호를 자동으로 찾아 드립니다.</div>`
        : '';
      return;
    }

    if (mapBox) {
      if (summary.headers && summary.headers.length) {
        mapBox.style.display = 'block';
        mapBox.innerHTML = `
          <div class="lib-map-head"><strong>열 연결 확인</strong> (자동 추정됨 · 필요 시 수정 가능)</div>
          ${global.LibraryCatalog.renderMappingControlsHtml()}
        `;
      } else {
        mapBox.style.display = 'none';
        mapBox.innerHTML = '';
      }
    }

    const subj = KB && KB.subjectByKey ? KB.subjectByKey[STATE.subjectKey] : null;
    const area = subj ? (subj.areas.find(a => a.id === STATE.areaId) || subj.areas[0]) : null;
    const effectiveQuery = (customQuery !== undefined && String(customQuery).trim())
      ? String(customQuery).trim()
      : (STATE.topic || (STATE.knowledge && STATE.knowledge[0]) || '');
    const result = global.LibraryCatalog.searchMatchingBooks(
      effectiveQuery,
      STATE.subjectKey,
      area ? area.name : '',
      customQuery ? [] : (STATE.knowledge || []),
      10
    );

    const selectedIds = new Set((STATE.selectedLibraryBooks || []).map(b => b.id));
    const topKdc = result.kdcRecommendations && result.kdcRecommendations[0];

    if (!result.matches.length) {
      matchBox.innerHTML = `
        <div class="lib-no-match-box">
          📭 <strong>소장 도서에서 찾지 못함</strong> — 올리신 장서 목록(${summary.totalBooks.toLocaleString()}권)에서 현재 주제와 겹치는 도서를 찾지 못했습니다.
          ${topKdc ? `<div style="margin-top:4px">📚 추천 서가 번호: <strong>KDC ${esc(topKdc.code)} (${esc(topKdc.name)})</strong> 서가를 직접 확인해 주세요.</div>` : ''}
        </div>`;
      return;
    }

    matchBox.innerHTML = `
      <div class="lib-match-head">
        <strong>📚 주제 연계 우리 학교도서관 소장 도서 추천 (상위 ${result.matches.length}권)</strong>
        <span>✨ 따로 체크하지 않아도 적합한 상위 3권이 최종 지도안에 자동 추천되며, 원하는 책만 직접 체크해 지정할 수도 있습니다</span>
      </div>
      <div class="lib-match-list">
        ${result.matches.map(book => {
          const checked = selectedIds.has(book.id);
          return `
            <label class="lib-match-row ${checked ? 'selected' : ''}">
              <input type="checkbox" class="chk-lib-book" data-lib-book-id="${esc(book.id)}" ${checked ? 'checked' : ''}>
              <div class="lib-match-info">
                <div class="lib-match-title">
                  <strong>${esc(book.title)}</strong>
                  ${book.callNo ? `<span class="lib-callno-pill">청구기호 ${esc(book.callNo)}</span>` : ''}
                  ${book.available ? `<span class="lib-avail-pill">${esc(book.available)}</span>` : ''}
                </div>
                <div class="lib-match-sub">
                  ${[book.author, book.publisher, book.year].filter(Boolean).map(esc).join(' · ') || '서지 세부정보 없음'}
                  ${book.matchReason ? `<span class="plan-lib-reason"> · ${esc(book.matchReason)}</span>` : ''}
                </div>
              </div>
            </label>`;
        }).join('')}
      </div>`;
  }

  function renderLibraryCatalogMatches() {
    if (!global.LibraryCatalog) return;
    const summary = global.LibraryCatalog.getSummary();
    const headerBadge = document.getElementById('header-lib-count-badge');
    if (headerBadge) {
      const selCnt = (STATE.selectedLibraryBooks || []).length;
      headerBadge.textContent = summary.loaded ? (selCnt > 0 ? `${selCnt}권` : `${summary.totalBooks.toLocaleString()}`) : '0';
    }
    const homeLibBadge = document.getElementById('home-lib-status-badge');
    if (homeLibBadge) {
      homeLibBadge.textContent = summary.loaded ? `${summary.totalBooks.toLocaleString()}권` : '미연결';
      homeLibBadge.classList.toggle('connected', !!summary.loaded);
    }
    const homeLibTxt = document.getElementById('home-lib-status-text');
    if (homeLibTxt) {
      homeLibTxt.textContent = summary.loaded
        ? `연결 완료: ${summary.fileName} (총 ${summary.totalBooks.toLocaleString()}권) — 최종 지도안에 적합 도서가 자동 추천됩니다.`
        : '장서 목록(CSV)을 연결하면 수업 주제에 맞는 소장 도서와 청구기호가 최종 지도안에 자동 추천됩니다.';
    }
    const modalQEl = document.getElementById('modal-lib-catalog-query');
    renderLibraryCatalogInto('', undefined);
    renderLibraryCatalogInto('modal-', modalQEl ? modalQEl.value : undefined);
  }

  function renderCoopEntityBindingBox() {
    const el = document.getElementById('coop-entity-binding-box');
    if (!el || !global.CooperationEngine) return;
    if (STATE.track !== 'A' && STATE.track !== 'C') {
      el.style.display = 'none';
      return;
    }
    el.style.display = 'block';
    const CE = global.CooperationEngine;
    const bound = CE.bindEntitiesForCurriculum(KB, STATE);
    const activeIds = (STATE.infoActivities && STATE.infoActivities.length)
      ? STATE.infoActivities
      : bound.recommendedInfoActivities.map(a => a.id);
    const picratList = Object.values(CE.PICRAT_MATRIX);
    const curPicrat = CE.PICRAT_MATRIX[STATE.picratCode] || bound.picratRecommendation;

    el.innerHTML = `
      <div class="coop-bind-head" style="justify-content:space-between">
        <span class="coop-bind-badge">📚 도서관 탐구활동 · 디지털 도구 연계 (클릭하여 변경)</span>
        <button type="button" class="btn-help-mini" data-help-key="step2_coop_binding" title="탐구활동 8종 설명 및 협력수업 기대효과 보기">? 활동 설명 · 기대효과</button>
      </div>

      <div class="info-act-pill-bar" style="margin-bottom:12px">
        ${Object.values(CE.INFO_ACTIVITIES_8).map(act => {
          const on = activeIds.includes(act.id);
          const isRec = bound.recommendedInfoActivities.some(r => r.id === act.id);
          return `
            <button type="button" class="info-act-pill ${on ? 'active' : ''}" data-info-act="${esc(act.id)}" title="${esc(act.shortDesc)}">
              <span>${act.icon} ${esc(act.label)}</span>
              ${isRec ? '<span class="mini-rec-dot">★</span>' : ''}
            </button>
          `;
        }).join('')}
      </div>

      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <label class="field-label" for="picrat-select" style="margin:0;white-space:nowrap">🛠️ 도서관·디지털 도구 활용:</label>
        <select id="picrat-select" class="select-box" style="flex:1;min-width:240px">
          ${picratList.map(p => `
            <option value="${esc(p.code)}" ${p.code === curPicrat.code ? 'selected' : ''}>
              [${esc(p.code)}] ${esc(p.surfaceLabel)} — ${esc(p.toolExamples[0])}
            </option>
          `).join('')}
        </select>
      </div>
    `;
  }

  function renderCoopConsultationCard() {
    const card = document.getElementById('coop-consultation-card');
    const bodyEl = document.getElementById('coop-consultation-body');
    const pillWrap = document.getElementById('role-balance-pill-wrap');
    if (!card || !bodyEl || !global.CooperationEngine) return;
    if (STATE.track !== 'A') {
      card.style.display = 'none';
      return;
    }
    card.style.display = 'block';

    const CE = global.CooperationEngine;
    const parity = CE.validateRoleParity(STATE);
    const stigma = CE.detectStigmaRisk(STATE);
    const curAp = CE.CO_TEACHING_APPROACHES[STATE.coTeachingApproach || 'team_coteaching'] || Object.values(CE.CO_TEACHING_APPROACHES)[0];
    const curSc = CE.SCHEDULE_MODELS[STATE.scheduleModel || 'fixed_40'] || Object.values(CE.SCHEDULE_MODELS)[0];

    if (pillWrap) {
      const isBalanced = parity.isValid;
      pillWrap.innerHTML = `
        <span class="role-balance-pill ${isBalanced ? 'balanced' : 'warn'}">
          ${isBalanced ? '⚖️ 역할 균형' : '⚠️ 역할 점검'} · 교과 ${parity.balanceScore.subjectTeacherRatio}% : 사서 ${parity.balanceScore.librarianTeacherRatio}%
        </span>
      `;
    }

    bodyEl.innerHTML = `
      <!-- 1) 6대 협력수업 형태 간결 버튼 -->
      <div class="approach-compact-bar">
        ${Object.values(CE.CO_TEACHING_APPROACHES).map(ap => {
          const on = (STATE.coTeachingApproach || 'team_coteaching') === ap.id;
          return `
            <button type="button" class="approach-pill-btn ${on ? 'active' : ''}" data-approach-id="${esc(ap.id)}" title="${esc(ap.summary)}">
              <span>${ap.icon} <strong>${esc(ap.label)}</strong></span>
              <span class="approach-ratio-tag">${ap.defaultBalance.subject}:${ap.defaultBalance.librarian}</span>
            </button>
          `;
        }).join('')}
      </div>

      <!-- 2) 사서교사 역할 · 시간표 · 학생 맞춤 지원 간결 설정 줄 -->
      <div class="coop-quick-controls-row">
        <div class="coop-quick-item">
          <label class="field-label" style="margin:0">👩‍🏫 사서교사 협력 역할</label>
          <select id="sel-librarian-role-mode" class="select-box">
            ${CE.LIBRARIAN_ROLE_MODES.map(rm => `
              <option value="${esc(rm.id)}" ${(STATE.librarianRoleMode || 'co_instruction_inquiry') === rm.id ? 'selected' : ''}>
                ${esc(rm.label)}
              </option>
            `).join('')}
          </select>
        </div>

        <div class="coop-quick-item">
          <label class="field-label" style="margin:0">⏱️ 차시 시간표 운영</label>
          <select id="sel-schedule-model" class="select-box">
            ${Object.values(CE.SCHEDULE_MODELS).map(sc => `
              <option value="${esc(sc.id)}" ${(STATE.scheduleModel || 'fixed_40') === sc.id ? 'selected' : ''}>
                ${esc(sc.label)}
              </option>
            `).join('')}
          </select>
        </div>

        <div class="coop-quick-item" style="display:flex;align-items:center;gap:8px;padding-top:18px">
          <label class="switch-label" style="margin:0">
            <input type="checkbox" id="chk-support-slow-learners" ${STATE.supportSlowLearners ? 'checked' : ''}>
            <span>🌱 느린학습자 지원 포함</span>
          </label>
          ${STATE.supportSlowLearners ? `
            <select id="sel-support-delivery-mode" class="select-box" style="width:auto">
              ${CE.SUPPORT_DELIVERY_MODES.map(sd => `
                <option value="${esc(sd.id)}" ${(STATE.supportDeliveryMode || 'station_rotation') === sd.id ? 'selected' : ''}>
                  ${esc(sd.label)}
                </option>
              `).join('')}
            </select>
          ` : ''}
        </div>
      </div>

      ${!parity.isValid ? `
      <div class="inline-guard-banner warn" style="margin-top:10px">
        <span>💡 사서교사 역할이 보조에 치우쳐 있습니다.</span>
        <button type="button" class="btn-inline-fix" id="btn-fix-role-parity">+ 5:5 공동 지도로 맞추기</button>
      </div>` : ''}
      ${STATE.supportSlowLearners && stigma.hasRisk ? `
      <div class="inline-guard-banner danger" style="margin-top:10px">
        <span>⚠️ 학생 위축 예방을 위해 모둠 순회 지도를 권장합니다.</span>
        <button type="button" class="btn-inline-fix" id="btn-fix-stigma-risk">🔄 모둠 순회 지도로 전환</button>
      </div>` : ''}
    `;
  }

  /* =====================================================================
   *  Step 3: 개념기반 탐구 전략 선택 (concept_inquiry.ttl 6단계 전용 화면)
   * ===================================================================== */
  function resolveInquiryPhaseStrategies(phase) {
    if (!phase) return [];
    const found = [];
    const seen = new Set();
    // 3단계는 오직 concept_inquiry.ttl(sourceTtl === 'concept_inquiry') 전략만 노출!
    (phase.strategies || []).forEach(ps => {
      const catObj = global.StrategyCatalog.findByName(ps.name);
      if (catObj && catObj.sourceTtl === 'concept_inquiry' && !seen.has(catObj.id)) {
        seen.add(catObj.id);
        found.push(catObj);
      }
    });
    return found;
  }

  function renderInquiryStep() {
    const phases = (KB && KB.inquiry && Array.isArray(KB.inquiry.phases)) ? KB.inquiry.phases : [];
    const curGrade = +STATE.grade || 4;
    if (!phases.length) return;

    let activeSeq = +STATE.activeInquiryPhase || 1;
    let activePhase = phases.find(p => p.seq === activeSeq) || phases[0];
    STATE.activeInquiryPhase = activePhase.seq;

    const selectedInq = Array.isArray(STATE.selectedInquiryStrategies) ? STATE.selectedInquiryStrategies : [];

    // 1) 6단계 선택 버튼 그리드
    const phaseGridEl = document.getElementById('inquiry-phase-grid');
    if (phaseGridEl) {
      phaseGridEl.innerHTML = phases.map(p => {
        const isActive = p.seq === activePhase.seq;
        const pStrats = resolveInquiryPhaseStrategies(p);
        const pickedInPhase = pStrats.filter(s => selectedInq.includes(s.id)).length;
        const shortName = String(p.name || '').replace(/^\d+단계:\s*/, '');
        return `
          <button type="button" class="inquiry-phase-card ${isActive ? 'active' : ''}" data-inq-phase="${p.seq}">
            <span class="inquiry-phase-num">${p.seq}단계</span>
            <span class="inquiry-phase-name">${esc(shortName)}</span>
            <span class="inquiry-phase-count">전략 ${pStrats.length}종${pickedInPhase ? ` · ✓ ${pickedInPhase}` : ''}</span>
          </button>`;
      }).join('');
    }

    // 2) 선택한 탐구 단계의 간결한 요약 (세부 교사 역할·발문·평가는 펼치기로 정리)
    const detailEl = document.getElementById('inquiry-phase-detail-box');
    if (detailEl && activePhase) {
      detailEl.innerHTML = `
        <div class="inquiry-goal-line">
          <strong>${esc(activePhase.name)}</strong>
          <span>${esc(activePhase.goal || activePhase.desc || '')}</span>
        </div>
        <details class="inquiry-more-details">
          <summary>교사 역할 · 핵심 발문 · 평가 초점 보기</summary>
          <div class="inquiry-detail-grid" style="margin-top:10px">
            <div class="inquiry-detail-item">
              <strong>👩‍🏫 교사의 역할</strong>
              <span>${esc(activePhase.teacherRole || '')}</span>
            </div>
            <div class="inquiry-detail-item">
              <strong>💬 핵심 발문</strong>
              <span>"${esc(activePhase.keyQuestionExample || '')}"</span>
            </div>
            <div class="inquiry-detail-item">
              <strong>📋 평가 초점</strong>
              <span>${esc(activePhase.assessmentFocus || '')}</span>
            </div>
          </div>
        </details>
      `;
    }

    // 3) 선택한 탐구 단계의 전략 카드 목록 (학년 적합성 자동 검증)
    const phaseStrats = resolveInquiryPhaseStrategies(activePhase);
    const suitableCnt = phaseStrats.filter(s => global.StrategyCatalog.isGradeSuitable(s, curGrade)).length;
    const titleEl = document.getElementById('inquiry-phase-strats-title');
    if (titleEl) {
      titleEl.textContent = `${activePhase.name} · 추천 탐구 전략 (${phaseStrats.length}종)`;
    }
    const pillEl = document.getElementById('inquiry-phase-grade-pill');
    if (pillEl) {
      pillEl.textContent = `🎓 ${curGrade}학년 적합 ${suitableCnt}종 / 전체 ${phaseStrats.length}종`;
    }

    const stratGridEl = document.getElementById('inquiry-phase-strategies-grid');
    if (stratGridEl) {
      stratGridEl.innerHTML = phaseStrats.map(s => {
        const isSuitable = global.StrategyCatalog.isGradeSuitable(s, curGrade);
        const selIdx = selectedInq.indexOf(s.id);
        const isSelected = selIdx >= 0;
        const gradeBadge = !isSuitable
          ? `<span class="strat-grade-badge mismatch">⛔ ${curGrade}학년 부적합 (${esc(s.shortLevel)} 전용)</span>`
          : `<span class="strat-grade-badge ok">🎓 ${esc(s.shortLevel || '전학년')}</span>`;
        const depthTag = s.depth === 'deep'
          ? '<span class="strat-depth-tag deep">🔥 심화</span>'
          : '';
        return `
          <div class="strat-card compact-strat-card ${!isSuitable ? 'strat-grade-mismatch' : ''} ${isSelected ? 'selected' : ''}" data-inq-strat-id="${esc(s.id)}" aria-disabled="${!isSuitable ? 'true' : 'false'}">
            <div class="strat-card-top">
              <div class="strat-card-badges">
                <span class="strat-cat-tag">${esc(s.cat)}</span>
                ${gradeBadge}
                ${isSuitable ? depthTag : ''}
              </div>
              <button type="button" class="btn-help-pop sm" data-strat-help="${esc(s.id)}" title="상세 안내 · 발문 보기">?</button>
            </div>
            <div class="strat-card-title" style="margin:6px 0 4px">
              ${isSelected ? `<span class="strat-order-badge">${selIdx + 1}</span>` : ''}
              <strong>${esc(s.name)}</strong>
            </div>
            <p class="strat-card-desc clamp-1">${esc(s.desc)}</p>
            ${!isSuitable
              ? `<div class="strat-card-foot"><span class="strat-mismatch-lock">🔒 ${esc(s.shortLevel)} 적합</span></div>`
              : (isSelected ? `<div class="strat-card-foot"><span class="strat-toggle-label">✓ 선택됨</span></div>` : '')
            }
          </div>`;
      }).join('');
    }

    // 4) 담은 개념기반 탐구 전략 트레이
    const inqTrayEl = document.getElementById('selected-inquiry-tray');
    if (inqTrayEl) {
      if (!selectedInq.length) {
        inqTrayEl.innerHTML = `
          <div class="tray-empty-box">
            아직 선택한 개념기반 탐구 전략이 없습니다. 위에서 원하는 단계의 전략을 고르시거나, 선택 없이 바로 <strong>4단계(정보활용·독서 전략)</strong>로 넘어가셔도 됩니다.
          </div>`;
      } else {
        inqTrayEl.innerHTML = selectedInq.map((id, i) => {
          const s = global.StrategyCatalog.byId[id];
          if (!s) return '';
          const phaseObj = phases.find(p => Array.isArray(s.phases) && s.phases.includes(p.seq));
          return `
            <div class="tray-item compact-tray-item">
              <div class="tray-item-top">
                <span class="tray-slot">탐구 ${i + 1}</span>
                ${phaseObj ? `<span class="tray-origin-tag inquiry">${esc(phaseObj.name)}</span>` : ''}
                <span class="strat-grade-badge ok">🎓 ${esc(s.shortLevel || '전학년')}</span>
                <div class="tray-actions" style="margin-left:auto">
                  <button type="button" class="btn-help-pop sm" data-strat-help="${esc(s.id)}" title="전략 상세 보기">?</button>
                  <button type="button" class="tray-remove" data-remove-inq-id="${esc(s.id)}" title="제외">✕</button>
                </div>
              </div>
              <strong class="tray-name">${esc(s.name)}</strong>
            </div>`;
        }).join('');
      }
    }
    updateStepperSummary();
  }

  function renderStrategyBank() {
    renderCoopConsultationCard();

    // 1) 추천 전략 탭 전환 상태 동기화
    const activeTab = STATE.activeRecTab || 'step2_custom';
    document.querySelectorAll('#rec-strategy-tabs-bar [data-rec-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-rec-tab') === activeTab);
    });
    const step2PanelEl = document.getElementById('step2-custom-rec-panel');
    const genPanelEl = document.getElementById('general-presets-rec-panel');
    if (step2PanelEl) step2PanelEl.style.display = activeTab === 'step2_custom' ? 'block' : 'none';
    if (genPanelEl) genPanelEl.style.display = activeTab === 'general_presets' ? 'block' : 'none';

    const curGrade = +STATE.grade || 4;
    const step2Rec = buildStep2TailoredRecommendations(KB, STATE);
    const cs = step2Rec.contextSummary;
    const tabSubEl = document.getElementById('rec-tab-step2-label');
    if (tabSubEl) {
      tabSubEl.textContent = `${cs.grade}학년 · ${cs.subjectShort} (${cs.areaLabel})`;
    }

    const combinedSelected = getCombinedSelectedStrategyIds();
    const inquirySet = new Set(STATE.selectedInquiryStrategies || []);
    const infoReadSet = new Set(STATE.selectedStrategies || []);

    // 2) 맞춤형 추천 구성 + 간결한 추천 TOP 6 칩
    if (step2PanelEl) {
      const topIndiv = step2Rec.topStrategies.slice(0, 6);
      step2PanelEl.innerHTML = `
        <div class="preset-grid-lg" style="margin-bottom:14px">
          ${step2Rec.packages.map(p => {
            const isExplicitlyActive = STATE.activeCourseId === p.id
              && p.ids.length === STATE.selectedStrategies.length
              && p.ids.every((id, idx) => STATE.selectedStrategies[idx] === id);
            const stratNames = p.ids.map(id => (global.StrategyCatalog.byId[id] || {}).name).filter(Boolean);
            return `
              <div class="preset-card compact-preset ${isExplicitlyActive ? 'active' : ''}" data-step2-pkg-id="${esc(p.id)}" role="button" tabindex="0">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                  <div class="preset-name">${isExplicitlyActive ? '✓ ' : ''}${esc(p.name)}</div>
                  <button type="button" class="btn-help-pop sm" data-pkg-help="${esc(p.id)}" title="코스 설명 보기">?</button>
                </div>
                <div class="preset-strat-pills">
                  ${stratNames.map((n, idx) => `<span class="preset-mini-pill">${p.ids.length === 1 ? '단독 · ' : `${idx + 1}. `}${esc(n)}</span>`).join('')}
                </div>
              </div>`;
          }).join('')}
        </div>

        <div class="step2-rec-subhead">
          <strong>추천 TOP 6</strong>
          <span>아래 도감에서 클릭해 추가</span>
        </div>
        <div class="top6-readonly-grid compact-top6">
          ${topIndiv.map((s, idx) => {
            const isPicked = combinedSelected.includes(s.id);
            return `
              <div class="top6-ref-chip ${isPicked ? 'is-picked' : ''}">
                <span class="top6-ref-rank">${idx + 1}</span>
                <span class="top6-ref-name">${esc(s.name)}${isPicked ? ' ✓' : ''}</span>
                <button type="button" class="btn-help-pop sm" data-strat-help="${esc(s.id)}" title="전략 설명 보기">?</button>
              </div>`;
          }).join('')}
        </div>
      `;
    }

    // 3) 범용 프리셋 탭 렌더링
    const presetEl = document.getElementById('strategy-presets');
    if (presetEl) {
      presetEl.innerHTML = STRATEGY_PRESETS.map(p => {
        const isCurrent = STATE.activeCourseId === p.id
          && p.ids.length === STATE.selectedStrategies.length
          && p.ids.every(id => STATE.selectedStrategies.includes(id));
        const stratObjs = p.ids.map(id => global.StrategyCatalog.byId[id]).filter(Boolean);
        const unsuitableStrats = stratObjs.filter(s => !global.StrategyCatalog.isGradeSuitable(s, curGrade));
        const hasMismatch = unsuitableStrats.length > 0;
        return `
          <div class="preset-card compact-preset ${isCurrent ? 'active' : ''} ${hasMismatch ? 'preset-grade-mismatch' : ''}" data-preset-id="${esc(p.id)}" role="button" tabindex="0" aria-disabled="${hasMismatch ? 'true' : 'false'}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
              <div class="preset-name">${hasMismatch ? '⛔ ' : (isCurrent ? '✓ ' : '')}${esc(p.name)}</div>
              <button type="button" class="btn-help-pop sm" data-preset-help="${esc(p.id)}" title="코스 상세 설명 보기">?</button>
            </div>
            ${hasMismatch ? `<div class="preset-mismatch-warn">⛔ 현재 ${curGrade}학년 선택 불가 — 부적합 전략 포함: ${esc(unsuitableStrats.map(s => `${s.name}(${s.shortLevel})`).join(', '))}</div>` : ''}
            <div class="preset-strat-pills">
              ${stratObjs.map((s, idx) => `<span class="preset-mini-pill ${!global.StrategyCatalog.isGradeSuitable(s, curGrade) ? 'mismatch' : ''}">${p.ids.length === 1 ? '단독: ' : `${idx + 1}. `}${esc(s.name)} (${esc(s.shortLevel)})</span>`).join('')}
            </div>
          </div>`;
      }).join('');
    }

    // 4) 현재 내 수업에 담긴 전체 전략 트레이 (3단계 개념탐구 + 4단계 정보·독서 통합 표시)
    const maxCap = getMaxCombinedStrategies();
    const selectedObjs = combinedSelected.map(id => global.StrategyCatalog.byId[id]).filter(Boolean);
    const count = selectedObjs.length;

    const pacingBannerEl = document.getElementById('strategy-pacing-banner');
    if (pacingBannerEl) {
      const badgeLabel = count === 0
        ? `미선택 (5단계 이동 시 맞춤 추천 자동 적용)`
        : `총 ${count}종 선택됨 (최대 ${maxCap}종 · 활동지 ${count}장 생성)`;
      pacingBannerEl.innerHTML = `<span class="neutral-status-pill">${esc(badgeLabel)}</span>`;
    }

    const trayEl = document.getElementById('selected-strategy-tray');
    if (trayEl) {
      if (!combinedSelected.length) {
        trayEl.innerHTML = `
          <div class="tray-empty-box">
            아직 선택한 전략이 없습니다. 아래 <strong>전략 도감</strong>에서 원하는 전략을 직접 클릭하거나, 그대로 5단계로 이동하면 현재 학년·교과에 맞는 추천 전략으로 자동 생성됩니다.
          </div>`;
      } else {
        trayEl.innerHTML = combinedSelected.map((id, i) => {
          const s = global.StrategyCatalog.byId[id];
          if (!s) return '';
          const fromInquiry = inquirySet.has(id);
          const fromInfo = infoReadSet.has(id);
          const originTag = fromInquiry && !fromInfo
            ? '<span class="tray-origin-tag inquiry">3단계 개념탐구</span>'
            : '<span class="tray-origin-tag">4단계 정보·독서</span>';
          return `
            <div class="tray-item compact-tray-item">
              <div class="tray-item-top">
                <span class="tray-slot">활동지 ${i + 1}</span>
                ${originTag}
                <span class="strat-grade-badge ok">🎓 ${esc(s.shortLevel || '전학년')}</span>
                <div class="tray-actions" style="margin-left:auto">
                  <button type="button" class="btn-help-pop sm" data-strat-help="${esc(s.id)}" title="전략 상세 설명 및 발문 보기">?</button>
                  <button type="button" class="tray-remove" data-remove-id="${esc(s.id)}" title="제외">✕</button>
                </div>
              </div>
              <strong class="tray-name">${esc(s.name)}</strong>
            </div>`;
        }).join('');
      }
    }

    // 5) 정보활용·수업전략(instruction_strategy.ttl) + 독서전략(readstrategy.ttl) 전용 도감
    const scored = scoreStrategies(KB, STATE, { onlyStep4Ttls: true });
    const instrCount = scored.filter(s => s.sourceTtl === 'instruction_strategy').length;
    const readCount = scored.filter(s => s.sourceTtl === 'readstrategy').length;
    const suitableTotalCount = scored.filter(s => s.isGradeSuitable).length;
    const unsuitableTotalCount = scored.length - suitableTotalCount;
    const step2RecIds = new Set(step2Rec.topStrategies.slice(0, 12).map(s => s.id));

    const gradeNoticeEl = document.getElementById('step3-grade-notice');
    if (gradeNoticeEl) {
      gradeNoticeEl.textContent = `${curGrade}학년 적합 ${suitableTotalCount} / ${scored.length}종`;
    }
    const hideUnsuitLbl = document.getElementById('label-hide-unsuitable-grade');
    if (hideUnsuitLbl) hideUnsuitLbl.textContent = `적합만 보기 (${suitableTotalCount})`;
    const hideUnsuitChk = document.getElementById('chk-hide-unsuitable-grade');
    if (hideUnsuitChk && hideUnsuitChk.checked !== !!STATE.hideUnsuitableGrade) {
      hideUnsuitChk.checked = !!STATE.hideUnsuitableGrade;
    }

    document.querySelectorAll('.phase-filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-phase') === STATE.strategyFilterPhase);
    });

    // 4단계 출처(TTL) 기준 필터 버튼: 전체 / 정보활용·수업전략 / 독서전략
    const sourceFilterDefs = [
      { key: 'all', label: `전체 보기 (${scored.length}종)` },
      { key: 'instruction_strategy', label: `정보활용·수업전략 (${instrCount}종)` },
      { key: 'readstrategy', label: `독서전략 (${readCount}종)` },
    ];
    if (!sourceFilterDefs.some(d => d.key === STATE.strategyFilterCat)) {
      STATE.strategyFilterCat = 'all';
    }
    const catBar = document.getElementById('strategy-cat-bar');
    if (catBar) {
      catBar.innerHTML = sourceFilterDefs.map(d => `
        <button type="button" class="filter-pill ${STATE.strategyFilterCat === d.key ? 'active' : ''}" data-cat="${esc(d.key)}">
          ${esc(d.label)}
        </button>`
      ).join('');
    }

    const q = (STATE.strategySearch || '').trim().toLowerCase();
    const filtered = scored.filter(s => {
      if (STATE.hideUnsuitableGrade && !s.isGradeSuitable) return false;
      if (STATE.strategyFilterCat !== 'all' && s.sourceTtl !== STATE.strategyFilterCat) return false;
      if (STATE.strategyFilterPhase === 'step2_rec') {
        if (!step2RecIds.has(s.id)) return false;
      } else if (STATE.strategyFilterPhase === 'core') {
        if (s.depth !== 'core') return false;
      } else if (STATE.strategyFilterPhase === 'deep') {
        if (s.depth !== 'deep') return false;
      }
      if (q && !(s.name.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q) || s.cat.toLowerCase().includes(q) || (s.levelLabel || '').toLowerCase().includes(q))) return false;
      return true;
    });

    const gridEl = document.getElementById('strategy-bank-grid');
    if (gridEl) {
      gridEl.innerHTML = filtered.map(s => {
        const selectedIdx = combinedSelected.indexOf(s.id);
        const isSelected = selectedIdx >= 0;
        const isTopRec = step2RecIds.has(s.id);
        const isUnsuitable = !s.isGradeSuitable;
        const sourceLabel = s.sourceTtl === 'instruction_strategy' ? '정보활용·수업전략' : '독서전략';
        const depthTag = s.depth === 'deep'
          ? '<span class="strat-depth-tag deep">🔥 심화</span>'
          : '';
        const gradeBadge = isUnsuitable
          ? `<span class="strat-grade-badge mismatch">⛔ ${curGrade}학년 부적합 (${esc(s.shortLevel)} 전용)</span>`
          : `<span class="strat-grade-badge ok">🎓 ${esc(s.shortLevel || '전학년')}</span>`;
        return `
          <div class="strat-card compact-strat-card ${isUnsuitable ? 'strat-grade-mismatch' : ''} ${isSelected ? 'selected' : ''}" data-strat-id="${esc(s.id)}" aria-disabled="${isUnsuitable ? 'true' : 'false'}">
            <div class="strat-card-top">
              <div class="strat-card-badges">
                <span class="strat-cat-tag">${esc(sourceLabel)}</span>
                ${gradeBadge}
                ${!isUnsuitable ? depthTag : ''}
                ${!isUnsuitable && isTopRec ? `<span class="strat-rec-star">추천</span>` : ''}
              </div>
              <button type="button" class="btn-help-pop sm" data-strat-help="${esc(s.id)}" title="전략 상세 안내 · 발문 보기">?</button>
            </div>
            <div class="strat-card-title" style="margin:6px 0 4px">
              ${isSelected ? `<span class="strat-order-badge">${selectedIdx + 1}</span>` : ''}
              <strong>${esc(s.name)}</strong>
            </div>
            ${s.desc ? `<p class="strat-card-desc clamp-1">${esc(s.desc)}</p>` : ''}
            ${isUnsuitable
              ? `<div class="strat-card-foot"><span class="strat-mismatch-lock">🔒 ${esc(s.shortLevel)} 적합</span></div>`
              : (isSelected ? `<div class="strat-card-foot"><span class="strat-toggle-label">✓ 선택됨</span></div>` : '')
            }
          </div>`;
      }).join('');
    }
    updateStepperSummary();
  }

  /* =====================================================================
   *  Step 4: 지도안(교사 최종 확인 안내 포함) / 텍스트 / 활동지 렌더링
   * ===================================================================== */
  function renderLessonPlanDocument(plan) {
    const ce = plan.contentElements;
    const cf = plan.conceptualFrame;
    const isCoop = plan.track === 'A';

    const rm = plan.reviewMeta || {};
    const selectedBooks = Array.isArray(plan.selectedLibraryBooks) ? plan.selectedLibraryBooks : [];
    const libRes = plan.libraryCatalogResult || {
      catalogLoaded: false,
      totalBooks: 0,
      mode: selectedBooks.length ? 'selected' : 'unloaded',
      books: selectedBooks,
      candidateCount: selectedBooks.length,
      kdcRecommendations: plan.kdcRecommendations || [],
    };
    const showSchoolLibRow = selectedBooks.length > 0 || !!libRes.catalogLoaded;
    const topKdcRec = (libRes.kdcRecommendations && libRes.kdcRecommendations[0])
      || (plan.kdcRecommendations && plan.kdcRecommendations[0]) || null;

    return `
      <article class="doc-sheet" id="lesson-plan-sheet" ${STATE.editableMode ? 'contenteditable="true"' : ''}>
        <div class="doc-banner track-${plan.track.toLowerCase()}">
          <div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <span class="doc-track-pill">${esc(plan.trackBadge)}</span>
              ${renderReviewBadge(rm.planStatus || '검토 전 초안', rm.planSource || '교수·학습 과정안 초안', rm.planReviewedAt, { printOnTeacher: true })}
            </div>
            <h2 class="doc-main-title">${esc(plan.unitTitle)} — 교수·학습 과정안</h2>
            <p class="doc-sub-title">${esc(plan.modelName)}</p>
          </div>
          <div class="doc-meta-stamp">
            <div>대상: <strong>초등 ${plan.grade}학년 (${plan.gradeBand}학년군)</strong></div>
            <div>차시 시간: <strong>${esc(plan.duration)}</strong></div>
            <div>수업 장소: <strong>${esc(plan.place)}</strong></div>
          </div>
        </div>

        <!-- 문서 내부 교사 최종 확인 필수 안내 박스 -->
        <div class="doc-verify-notice ${STATE.teacherVerified ? 'verified' : ''}">
          <strong>${STATE.teacherVerified ? '✅ [교사 확인 완료]' : '⚠️ [교사 최종 확인 안내]'}</strong>
          제공된 <strong>교과 내용 체계, 성취기준, 교과 핵심역량 및 교수·학습 활동</strong>은 온톨로지 기반 자동 생성 예시이므로 실제 교육과정 고시 원문이나 학교 현장 여건과 다를 수 있습니다. 수업 적용 전 반드시 <strong>지도 교사의 최종 확인 및 재구성</strong>을 거쳐 활용하시기 바랍니다.
        </div>

        <!-- 1. 기본 수업 개요 및 교육과정·온톨로지 연계표 -->
        <h3 class="doc-sec-title">1. 교육과정 성취기준 및 내용 체계 매핑 개요 (교사 확인 필수)</h3>
        <div class="table-scroll-wrap">
        <table class="doc-table">
          <tbody>
            <tr>
              <th style="width:18%">수업 형태 / 지도교사</th>
              <td style="width:32%"><strong>${esc(plan.trackTitle)}</strong><br><small>지도: ${esc(plan.teachers)}</small></td>
              <th style="width:18%">대상 교과 및 영역</th>
              <td style="width:32%"><strong>${esc(plan.subjectName)}</strong> &gt; ${esc(plan.areaName)}</td>
            </tr>
            ${plan.subjectStandard ? `
            <tr>
              <th>${esc(plan.subjectShort)} 교과<br>성취기준 (2022 개정)</th>
              <td colspan="3">
                <div>
                  <strong style="color:#0f766e;font-size:15px">${esc(plan.subjectStandard.code)}</strong> <strong>${esc(plan.subjectStandard.text)}</strong>
                  ${renderReviewBadge(rm.subjectStdStatus || '검토 전 초안', rm.subjectStdSource, rm.subjectStdReviewedAt, { reviewed: rm.subjectStdReviewed === true, printOnTeacher: true })}
                </div>
                <div class="doc-sub-line">• 해설: ${esc(plan.subjectStandard.desc)}</div>
                <div class="doc-sub-line">• 영역: <strong>${esc(plan.subjectStandard.areaName)}</strong></div>
              </td>
            </tr>` : ''}
            ${plan.libraryStandard ? `
            <tr>
              <th>2022 도서관과 정보생활<br>${plan.track === 'A' ? '연계 성취기준' : '성취기준'}</th>
              <td colspan="3">
                <div>
                  <strong style="color:#1d4ed8;font-size:15px">${esc(plan.libraryStandard.code)}</strong> <strong>${esc(plan.libraryStandard.text)}</strong>
                  ${renderReviewBadge(rm.libraryStdStatus || '검토 전 초안', rm.libraryStdSource, rm.libraryStdReviewedAt, { reviewed: rm.libraryStdReviewed === true, printOnTeacher: true })}
                </div>
                <div class="doc-sub-line">• 해설: ${esc(plan.libraryStandard.desc)}</div>
                ${plan.kdcRecommendations && plan.kdcRecommendations.length ? `<div class="doc-sub-line">• 추천 KDC 분류: <strong>${plan.kdcRecommendations.map(k => `KDC ${k.code}(${k.name})`).join(', ')}</strong></div>` : ''}
              </td>
            </tr>` : ''}
            ${showSchoolLibRow ? `
            <tr>
              <th>수업용 도서 자료<br><small>(학교도서관 장서 연동)</small></th>
              <td colspan="3">
                ${selectedBooks.length ? `
                  <div class="plan-lib-books-head">
                    <span class="plan-lib-mode-pill ${libRes.mode === 'auto' ? 'mode-auto' : 'mode-selected'}">
                      ${libRes.mode === 'auto'
                        ? `✨ 장서 자동 추천 (연결된 ${libRes.totalBooks.toLocaleString()}권 중 적합 교재 ${selectedBooks.length}권)`
                        : `✅ 교사 직접 선택 (${selectedBooks.length}권)`}
                    </span>
                    <button type="button" class="btn-secondary btn-xs no-print btn-plan-edit-lib-books" contenteditable="false">📚 도서 변경·직접 검색</button>
                  </div>
                  <ul class="plan-lib-books-list">
                    ${selectedBooks.map(b => `<li><strong>${esc(b.title)}</strong>${b.author ? ` · ${esc(b.author)}` : ''}${b.publisher ? ` (${esc(b.publisher)}${b.year ? `, ${esc(b.year)}` : ''})` : ''}${b.callNo ? ` — <strong style="color:#1e3a8a">[청구기호: ${esc(b.callNo)}]</strong>` : ''}${b.available ? ` <small>(${esc(b.available)})</small>` : ''}${b.matchReason ? `<div class="plan-lib-reason">└ 적합 근거: ${esc(b.matchReason)}</div>` : ''}</li>`).join('')}
                  </ul>
                ` : `
                  <div class="plan-lib-empty-note">
                    <div>
                      📭 <strong>연결된 학교도서관 장서 목록(${libRes.totalBooks.toLocaleString()}권)에서 본 차시 주제(‘${esc(plan.topic)}’)와 직접 일치하는 수업용 교재를 찾지 못했습니다.</strong>
                      ${topKdcRec ? `<div style="margin-top:3px">📚 추천 서가 <strong>KDC ${esc(topKdcRec.code)} (${esc(topKdcRec.name)})</strong>에서 실물 도서를 직접 확인해 주세요.</div>` : ''}
                    </div>
                    <button type="button" class="btn-secondary btn-xs no-print btn-plan-edit-lib-books" contenteditable="false">📚 장서에서 직접 검색</button>
                  </div>
                `}
              </td>
            </tr>` : ''}
            <tr>
              <th>2022 내용 요소<br><small>(원문 대조 확인)</small></th>
              <td colspan="3">
                <div class="doc-content-rows">
                  <div class="doc-content-row"><span class="doc-content-label">지식·이해</span>${esc(ce.knowledge.join(', '))}</div>
                  <div class="doc-content-row"><span class="doc-content-label">과정·기능</span>${esc(ce.skills.join(', '))}</div>
                  <div class="doc-content-row"><span class="doc-content-label">가치·태도</span>${esc(ce.attitudes.join(', '))}</div>
                </div>
              </td>
            </tr>
            <tr>
              <th>${plan.track === 'C' ? '도서관과 정보생활<br>교과 역량' : `${esc(plan.subjectShort)} 교과 핵심역량`}</th>
              <td colspan="3">${(plan.competencies && plan.competencies.length)
                ? plan.competencies.map(c => {
                    const nm = competencyName(c);
                    const ds = competencyDesc(c);
                    return nm ? `<span class="doc-tag" ${ds ? `title="${esc(ds)}"` : ''}>${esc(nm)}</span>` : '';
                  }).join(' ')
                : `<span style="color:#64748b;font-size:13px">이 교과의 핵심역량 정보가 없습니다</span>`
              }</td>
            </tr>
          </tbody>
        </table>
        </div>

        ${isCoop && plan.cooperationDesignMeta ? `
        <!-- 1-2. 도서관협력수업 통합 설계 및 교사 간 역할 분담 명세 -->
        <h3 class="doc-sec-title">1-2. 도서관협력수업 통합 설계 및 교사 간 역할 분담 · 사전협의 명세</h3>
        <table class="doc-table">
          <tbody>
            <tr>
              <th style="width:18%">협력수업 단계</th>
              <td style="width:32%"><strong>${esc(plan.cooperationDesignMeta.cooperationLevel.label)}</strong></td>
              <th style="width:18%">도서관 탐구활동</th>
              <td style="width:32%">
                ${plan.cooperationDesignMeta.infoActivities.map(a => `<span class="doc-tag" style="background:#eef2ff;color:#3730a3;font-weight:800">${a.icon} ${esc(a.label)}</span>`).join(' ')}
              </td>
            </tr>
            <tr>
              <th>협력수업 형태<br><small>(역할 비중)</small></th>
              <td>
                <strong>${esc(plan.cooperationDesignMeta.coTeachingApproach.label)}</strong><br>
                <small style="color:#1d4ed8;font-weight:700">교과교사 ${plan.cooperationDesignMeta.roleBalance.subjectTeacherRatio}% : 사서교사 ${plan.cooperationDesignMeta.roleBalance.librarianTeacherRatio}%</small>
              </td>
              <th>시간표 운영 방식</th>
              <td>
                <strong>${esc(plan.cooperationDesignMeta.scheduleModel.label)}</strong><br>
                <small>${esc(plan.cooperationDesignMeta.scheduleModel.durationText)}</small>
              </td>
            </tr>
            <tr>
              <th>교과교사 핵심 역할</th>
              <td>
                ${plan.cooperationDesignMeta.roleBalance.subjectTeacherRoles.map(r => `<div class="doc-bullet-item">• ${esc(r)}</div>`).join('')}
              </td>
              <th>사서교사 핵심 역할</th>
              <td>
                ${plan.cooperationDesignMeta.roleBalance.librarianTeacherRoles.map(r => `<div class="doc-bullet-item">• ${esc(r)}</div>`).join('')}
              </td>
            </tr>
            <tr>
              <th>도서관 · 디지털<br>도구 활용</th>
              <td colspan="3">
                <div><strong>${esc(plan.cooperationDesignMeta.picratIntegration.surfaceLabel)}</strong></div>
                <div class="doc-sub-line">• 활용 도구: <strong>${esc(plan.cooperationDesignMeta.picratIntegration.toolExamples.join(', '))}</strong></div>
                <div class="doc-sub-line">• 기대 효과: ${esc(plan.cooperationDesignMeta.picratIntegration.pedagogicalEffect)}</div>
              </td>
            </tr>
            <tr>
              <th>학생 맞춤형 배려<br><small>(학습격차 완화)</small></th>
              <td colspan="3">
                <div><strong>${esc(plan.cooperationDesignMeta.inclusiveSupportPlan.modeLabel)}</strong></div>
                <div class="doc-sub-line">• 운영 가이드: ${esc(plan.cooperationDesignMeta.inclusiveSupportPlan.scaffoldingNote)}</div>
              </td>
            </tr>
            <tr>
              <th>교과×사서교사<br>5분 핵심 협의</th>
              <td colspan="3">
                <div class="doc-check-group">
                  <div class="doc-check-group-title">[수업 전 3분 핵심 체크]</div>
                  <ul class="doc-check-list">
                    ${plan.cooperationDesignMeta.quickConsultationChecklist.preLesson3Min.map(c => `<li>□ ${esc(c)}</li>`).join('')}
                  </ul>
                </div>
                <div class="doc-check-group">
                  <div class="doc-check-group-title">[수업 후 2분 핵심 성찰]</div>
                  <ul class="doc-check-list">
                    ${plan.cooperationDesignMeta.quickConsultationChecklist.postLesson2Min.map(c => `<li>□ ${esc(c)}</li>`).join('')}
                  </ul>
                </div>
              </td>
            </tr>
          </tbody>
        </table>` : ''}

        <!-- 2. 핵심 개념 및 탐구 질문 설계 -->
        <h3 class="doc-sec-title">2. 핵심 개념 및 탐구 질문 설계</h3>
        <table class="doc-table">
          <tbody>
            <tr>
              <th style="width:16%">핵심 개념</th>
              <td style="width:34%">
                ${cf.macroConcepts.map(c => `<span class="doc-concept-badge">${esc(c)}</span>`).join(' × ')}
              </td>
              <th style="width:16%">적용 수업 전략</th>
              <td style="width:34%">${plan.strategies.map((s, i) => `<strong>${i + 1}. ${esc(s.name)}</strong>`).join(' → ')}</td>
            </tr>
            <tr>
              <th>핵심 이해 문장<br><small>(도달할 원리)</small></th>
              <td colspan="3" class="doc-gen-highlight">
                " ${esc(cf.generalization)} "
              </td>
            </tr>
            <tr>
              <th>단계별 탐구 질문</th>
              <td colspan="3">
                <div class="doc-bullet-item">• <strong>[사실 질문]</strong> ${esc(cf.factualQ)}</div>
                <div class="doc-bullet-item">• <strong>[개념 질문]</strong> ${esc(cf.conceptualQ)}</div>
                <div class="doc-bullet-item">• <strong>[토론 질문]</strong> ${esc(cf.debatableQ)}</div>
              </td>
            </tr>
            <tr>
              <th>차시 학습목표</th>
              <td colspan="3">
                ${plan.objectives.map(o => `<div class="doc-bullet-item">✓ ${esc(o)}</div>`).join('')}
              </td>
            </tr>
          </tbody>
        </table>

        <!-- 3. 40분 차시 교수·학습 과정안 -->
        <h3 class="doc-sec-title">3. 본시 교수·학습 과정안 (${isCoop ? '교과교사 × 사서교사 2열 코티칭' : '1열 탐구 과정안'})</h3>
        <div class="table-scroll-wrap">
        <table class="doc-table timeline-table">
          <thead>
            ${isCoop ? `
            <tr>
              <th style="width:13%">단계 (시간)<br>적용 전략</th>
              <th style="width:27%">교과교사 활동 및 발문</th>
              <th style="width:27%">사서교사 활동 및 발문</th>
              <th style="width:20%">학생 탐구 활동</th>
              <th style="width:13%">자료 및 평가(★)</th>
            </tr>` : `
            <tr>
              <th style="width:15%">단계 (시간)<br>적용 전략</th>
              <th style="width:42%">교사 교수 활동 및 핵심 발문</th>
              <th style="width:27%">학생 탐구 활동</th>
              <th style="width:16%">자료 및 평가(★)</th>
            </tr>`}
          </thead>
          <tbody>
            ${plan.timeline.map(row => isCoop ? `
            <tr>
              <td class="td-phase">
                <strong>${esc(row.phase)}</strong>
                <div class="td-subphase">${esc(row.subPhase)}</div>
                <span class="td-time">${esc(row.time)}</span>
                <div class="td-strat-pill">【${esc(row.strategy.name)}】</div>
              </td>
              <td>${row.subjectTeacher.map(line => `<p>${esc(line)}</p>`).join('')}</td>
              <td class="td-librarian">${row.librarianTeacher.map(line => `<p>${esc(line)}</p>`).join('')}</td>
              <td>${row.studentActivity.map(line => `<p>${esc(line)}</p>`).join('')}</td>
              <td class="td-meta">
                <div>
                  <strong>[자료]</strong>
                  <ul class="doc-mat-list">${row.materials.map(m => `<li>${esc(m)}</li>`).join('')}</ul>
                </div>
                <div style="margin-top:8px"><strong>[★평가]</strong><div style="margin-top:2px">${esc(row.assessment)}</div></div>
              </td>
            </tr>` : `
            <tr>
              <td class="td-phase">
                <strong>${esc(row.phase)}</strong>
                <div class="td-subphase">${esc(row.subPhase)}</div>
                <span class="td-time">${esc(row.time)}</span>
                <div class="td-strat-pill">【${esc(row.strategy.name)}】</div>
              </td>
              <td>${row.teacherActivity.map(line => `<p>${esc(line)}</p>`).join('')}</td>
              <td>${row.studentActivity.map(line => `<p>${esc(line)}</p>`).join('')}</td>
              <td class="td-meta">
                <div>
                  <strong>[자료]</strong>
                  <ul class="doc-mat-list">${row.materials.map(m => `<li>${esc(m)}</li>`).join('')}</ul>
                </div>
                <div style="margin-top:8px"><strong>[★평가]</strong><div style="margin-top:2px">${esc(row.assessment)}</div></div>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
        </div>

        <!-- 4. 과정중심 평가 기준표 -->
        <h3 class="doc-sec-title">4. 과정중심 평가 기준표</h3>
        <div class="table-scroll-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th style="width:22%">평가 요소</th>
              <th style="width:26%">상 (매우 잘함)</th>
              <th style="width:26%">중 (잘함)</th>
              <th style="width:26%">하 (노력 요함)</th>
            </tr>
          </thead>
          <tbody>
            ${plan.rubric.map(r => `
            <tr>
              <th>${esc(r.criterion)}</th>
              <td>${esc(r.high)}</td>
              <td>${esc(r.mid)}</td>
              <td>${esc(r.low)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
        </div>
      </article>`;
  }

  function buildBookstoreLinks(query) {
    const q = encodeURIComponent((query || '').trim() || '도서관');
    return {
      aladin: `https://www.aladin.co.kr/search/wsearchresult.aspx?SearchTarget=Book&SearchWord=${q}`,
      yes24: `https://www.yes24.com/Product/Search?domain=BOOK&query=${q}`,
      kyobo: `https://search.kyobobook.co.kr/search?keyword=${q}`,
      nlcy: `https://www.nlcy.go.kr/NLCY/contents/C10101000000.do?schM=list&schText=${q}`,
    };
  }

  // 단원 영역별 실제 서점 검색 적중률이 높은 핵심 '단일 단어(1어절)' 추천 사전
  const AREA_SINGLE_WORD_BOOK_KEYWORDS = {
    // 사회
    LocalPlaceLife: ['우리고장', '지역사회', '지역문제', '문화유산', '지도', '마을', '지형'],
    SocietyChangeDemocracy: ['민주주의', '인권', '선거', '헌법', '다문화', '시민', '국회'],
    EconomyLifeGlobal: ['경제', '시장', '소비', '무역', '기후변화', '환경', '지구촌'],
    HistoryHeritage: ['한국사', '문화유산', '역사', '유물', '독립운동', '조선', '인물'],
    // 과학
    MovementEnergy: ['에너지', '전기', '자석', '빛', '소리', '속력', '힘'],
    MatterMatterChange: ['물질', '화학', '용액', '기체', '액체', '연소', '실험'],
    LifeEcosystem: ['생태계', '먹이그물', '생물다양성', '환경', '식물', '동물', '곤충'],
    EarthSpace: ['우주', '태양계', '화산', '지진', '화석', '날씨', '지구'],
    // 국어
    ListeningSpeaking: ['대화', '토론', '말하기', '발표', '경청', '소통'],
    Reading: ['독서', '문해력', '비문학', '추론', '글읽기', '요약'],
    Writing: ['글쓰기', '논술', '일기', '편지', '저작권', '작문'],
    GrammarLiteracy: ['어휘력', '맞춤법', '한글', '훈민정음', '속담', '낱말'],
    Literature: ['동화', '동시', '문학', '이야기', '전래동화', '인물'],
    Media: ['미디어', '가짜뉴스', '팩트체크', '뉴스', '광고', '정보윤리'],
    // 수학
    NumberOperations: ['분수', '소수', '자연수', '사칙연산', '수학', '계산'],
    GeometryMeasurement: ['도형', '입체도형', '측정', '넓이', '각도', '시계'],
    PatternsRelationships: ['규칙', '비율', '비례', '패턴', '수학퍼즐'],
    DataPossibility: ['그래프', '통계', '평균', '확률', '데이터'],
    // 통합교과 (1~2학년)
    SchoolAndI: ['학교', '입학', '친구', '교실', '안전', '규칙'],
    PeopleAndVillage: ['마을', '이웃', '직업', '공공장소', '동네', '가족'],
    NatureAndSeasons: ['사계절', '봄', '여름', '가을', '겨울', '자연', '동식물'],
    WorldAndFuture: ['세계문화', '다문화', '전통놀이', '미래', '통일', '지구촌'],
    // 도덕
    SelfRelation: ['정직', '성실', '자존감', '생명존중', '감정', '자율'],
    OthersRelation: ['배려', '공감', '우정', '예절', '갈등해결', '사이버예절'],
    SocietyRelation: ['인권', '공정', '준법', '다문화', '봉사', '공동체'],
    NatureUniverseRelation: ['환경보호', '생태', '평화', '통일', '생명', '지구'],
    // 영어·체육·음악·미술·실과
    ReceptiveSkills: ['영어동화', '파닉스', '영단어', '알파벳', '영어'],
    ProductiveSkills: ['영어회화', '영단어', '영어동화', '알파벳', '소통'],
    SocioCulturalAspects: ['세계문화', '다문화', '명절', '전통문화', '지구촌'],
    HealthMovement: ['건강', '체력', '운동', '면역력', '식습관'],
    ChallengeMovement: ['스포츠', '육상', '수영', '체조', '도전'],
    CompetitionMovement: ['축구', '야구', '배드민턴', '페어플레이', '올림픽'],
    ExpressionMovement: ['무용', '전통춤', '체조', '리듬', '신체표현'],
    SafetyMovement: ['안전', '응급처치', '심폐소생술', '수상안전', '재난안전'],
    MusicExpression: ['음악', '노래', '악기', '합창', '리듬'],
    MusicCreation: ['작곡', '소리', '리듬', '악기', '음악'],
    MusicAppreciation: ['국악', '클래식', '판소리', '민요', '오케스트라'],
    MusicEverydayLife: ['음악회', '공연예절', '저작권', '축제', '음악'],
    AestheticExperience: ['미술', '디자인', '색채', '관찰', '시각문화'],
    ArtisticExpression: ['그림', '조형', '공예', '업사이클링', '드로잉'],
    ArtAppreciation: ['명화', '전통미술', '미술관', '화가', '전시회'],
    ScienceSociety: ['감염병', '기후변화', '에너지', '환경', '과학진로'],
    SustainableTechConvergence: ['로봇', '건축', '식물기르기', '농업', '생명기술'],
    HumanDevelopmentLiving: ['요리', '영양소', '바느질', '가족', '성장'],
    LifeResourcesLivingEnvironment: ['용돈', '재활용', '분리배출', '환경', '정리정돈'],
    TechnologyWorldMaking: ['발명', '로봇', '건축', '식물기르기', '반려동물'],
    DigitalInformationTechnology: ['코딩', '인공지능', '알고리즘', '저작권', '사이버윤리'],
  };

  // 복합 구절 → 실제 서점 검색용 1단어(붙여쓰기 단일 명사) 변환 매핑
  const PHRASE_TO_SINGLE_BOOK_WORD = [
    { re: /고장|지역\s*사회|우리가\s*사는\s*지역/, words: ['우리고장', '지역사회', '지역문제', '마을'] },
    { re: /문화\s*유산|역사\s*문화/, words: ['문화유산', '역사', '유물'] },
    { re: /생태계|먹이\s*그물|먹이\s*사슬|생물\s*다양성/, words: ['생태계', '먹이그물', '생물다양성', '환경'] },
    { re: /십진\s*분류|KDC|청구\s*기호|서가/, words: ['도서관', '십진분류법', '청구기호', '백과사전'] },
    { re: /신뢰성|CRAAP|가짜\s*뉴스|허위\s*정보|매체/, words: ['가짜뉴스', '미디어', '팩트체크', '정보윤리'] },
    { re: /사실과\s*의견|설득|주장|토론/, words: ['토론', '논술', '비판적읽기', '미디어'] },
    { re: /저작권|출처|인용/, words: ['저작권', '정보윤리', '글쓰기', '도서관'] },
    { re: /기후\s*변화|환경\s*문제|지속\s*가능/, words: ['기후변화', '환경오염', '지구온난화', '생태'] },
    { re: /민주\s*주의|선거|인권/, words: ['민주주의', '인권', '선거', '헌법'] },
    { re: /사계절|봄|여름|가을|겨울|동식물/, words: ['사계절', '자연', '동식물', '날씨'] },
  ];

  // 도서 검색어로 부적합한 일반 수업 용어(불용어)
  const BOOK_SEARCH_STOPWORDS = new Set([
    '초등', '어린이', '탐구', '이해', '방법', '모습', '생활', '우리', '알아보기', '찾기',
    '세우기', '구분', '구별', '비교', '분석', '구성', '요소', '변화', '특징', '원리',
    '실천', '활용', '중심', '내용', '생각', '이야기', '교실', '학교', '수업', '단원',
    '학습', '과제', '관계', '영향', '보전', '보호', '가치', '의미', '종류', '성질',
    '현상', '과정', '결과', '원인', '문제', '해결', '태도', '습관', '활동', '자료',
    '정보', '평가', '판별', '올바른', '다양한', '여러', '가지', '통한', '대한', '위한',
    '원하는', '달라지는', '살펴보기', '만들기', '기르기', '익히기', '표현', '감상',
  ]);

  /**
   * 4단계 도서검색 배너용: 단어 조합이 아닌 실제 검색 적중률 높은 '1개 단일 단어'만 추출
   */
  function extractSingleWordBookKeywords(plan, text) {
    const out = [];
    const addWord = raw => {
      if (!raw) return;
      // 괄호 및 특수문자 제거 후 공백 제거한 순수 한글/영문 단일 명사만 허용
      let w = String(raw)
        .replace(/\([^)]*\)/g, '')
        .replace(/[^가-힣a-zA-Z0-9]/g, '')
        .trim();
      // 조사 제거 (은/는/이/가/을/를/의/와/과/로/으로/에서/에)
      w = w.replace(/(으로부터|에서|으로|이란|란|은|는|이|가|을|를|의|와|과|로|도|만)$/, '');
      if (w.length < 2 || w.length > 7) return;
      if (BOOK_SEARCH_STOPWORDS.has(w)) return;
      if (!out.includes(w)) out.push(w);
    };

    const kList = (plan.contentElements && Array.isArray(plan.contentElements.knowledge))
      ? plan.contentElements.knowledge
      : [];
    const contextText = [
      plan.topic || '',
      plan.areaName || '',
      ...kList,
      ...(text && Array.isArray(text.keywords) ? text.keywords : []),
    ].join(' ');

    // 1) 주제·지식요소 문맥에서 핵심 단일어 매핑 우선 추출 (예: 우리 고장 -> 우리고장, 지역사회, 지역문제)
    PHRASE_TO_SINGLE_BOOK_WORD.forEach(rule => {
      if (rule.re.test(contextText)) {
        rule.words.forEach(addWord);
      }
    });

    // 2) 현재 단원 영역(areaId)의 검증된 단일 단어 키워드 추가
    const areaId = STATE.areaId || (plan.subjectStandard && plan.subjectStandard.areaId) || '';
    if (plan.track === 'C') {
      ['도서관', '십진분류법', '정보탐색', '저작권', '미디어', '독서', '백과사전'].forEach(addWord);
    }
    if (areaId && AREA_SINGLE_WORD_BOOK_KEYWORDS[areaId]) {
      AREA_SINGLE_WORD_BOOK_KEYWORDS[areaId].forEach(addWord);
    }

    // 3) 지식·이해 요소 및 주제어에서 어절 단위로 쪼개어 핵심 단일 명사 추출
    [...kList, plan.topic || ''].forEach(phrase => {
      String(phrase || '')
        .replace(/\([^)]*\)/g, ' ')
        .split(/[\s·,\/\-]+/)
        .forEach(token => addWord(token));
    });

    // 4) 핵심 개념 렌즈 및 어휘 사전의 단일 단어 보충
    if (text && Array.isArray(text.vocab)) {
      text.vocab.forEach(v => {
        if (v && v.word && !/\s/.test(v.word.trim())) addWord(v.word);
      });
    }
    if (plan.conceptualFrame && Array.isArray(plan.conceptualFrame.macroConcepts)) {
      plan.conceptualFrame.macroConcepts.forEach(c => {
        if (c && !/\s/.test(c.trim())) addWord(c);
      });
    }

    if (!out.length) {
      ['도서관', '독서', '과학', '역사', '환경', '생태계'].forEach(addWord);
    }
    return out.slice(0, 7);
  }

  function renderReadingTextDocument(plan, text) {
    const isClassOnly = plan.track === 'B';
    const headerRightBadge = isClassOnly
      ? `<span class="reading-callno-pill">📌 적용 교과 성취기준: <strong>${esc(plan.subjectStandard ? plan.subjectStandard.code : '')}</strong> (${esc(plan.subjectShort)} · ${esc(plan.areaName)})</span>`
      : `<span class="reading-callno-pill">${plan.subjectStandard ? `📌 교과 <strong>${esc(plan.subjectStandard.code)}</strong> · ` : ''}📚 ${plan.libraryStandard ? `도서관 <strong>${esc(plan.libraryStandard.code)}</strong> · ` : ''}추천 서가 분류: <strong>KDC ${esc(text.source.kdcCode)} (${esc(text.source.kdcName)})</strong></span>`;

    const candidateKeywords = extractSingleWordBookKeywords(plan, text);
    const defaultSearchWord = candidateKeywords[0] || '도서관';
    const links = buildBookstoreLinks(defaultSearchWord);

    const bookstoreSearchBox = `
      <div class="bookstore-search-box no-print" contenteditable="false">
        <div class="bookstore-head">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <strong>🔎 수업 주제 연계 실제 도서 검색 (알라딘 · 예스24 · 교보문고 · 어린이도서관 웹 연동)</strong>
            ${renderReviewBadge('검토 전 초안', '외부 서점 검색 링크 (실제 소장 및 내용 교사 확인 필요)', null)}
          </div>
          ${!isClassOnly ? `<span class="bookstore-kdc-tag">추천 서가: KDC ${esc(text.source.kdcCode)} ${esc(text.source.kdcName)}</span>` : ''}
        </div>

        <div class="bookstore-chip-row">
          <span class="bookstore-chip-label">추천 핵심 단어 클릭:</span>
          ${candidateKeywords.map((kw, idx) => `
            <button type="button" class="bookstore-kw-chip ${idx === 0 ? 'active' : ''}" data-book-kw="${esc(kw)}">#${esc(kw)}</button>
          `).join('')}
        </div>

        <div class="bookstore-control-row">
          <input type="search" id="bookstore-query-input" class="text-input-lg bookstore-input" value="${esc(defaultSearchWord)}" placeholder="검색할 핵심 단어 1개를 입력하세요 (예: 우리고장, 지역사회, 생태계, 저작권)">
          <div class="bookstore-btn-group">
            <a id="link-store-aladin" href="${esc(links.aladin)}" target="_blank" rel="noopener noreferrer" class="btn-bookstore aladin">📘 알라딘 도서 검색 ↗</a>
            <a id="link-store-yes24" href="${esc(links.yes24)}" target="_blank" rel="noopener noreferrer" class="btn-bookstore yes24">📗 예스24 도서 검색 ↗</a>
            <a id="link-store-kyobo" href="${esc(links.kyobo)}" target="_blank" rel="noopener noreferrer" class="btn-bookstore kyobo">📙 교보문고 검색 ↗</a>
            <a id="link-store-nlcy" href="${esc(links.nlcy)}" target="_blank" rel="noopener noreferrer" class="btn-bookstore nlcy">🏛️ 국립어린이청소년도서관 ↗</a>
          </div>
        </div>
      </div>`;

    const st = text.stats || (global.Generators && global.Generators.computeReadingTextStats
      ? global.Generators.computeReadingTextStats(text.paragraphs, plan.grade)
      : null);
    const gradeTypographyClass = plan.grade <= 2
      ? 'reading-grade-12'
      : (plan.grade <= 4 ? 'reading-grade-34' : 'reading-grade-56');

    const lengthInfoBar = st ? `
      <div class="reading-length-info-bar no-print" contenteditable="false">
        <div class="reading-len-main">
          <span class="reading-len-badge">📏 ${plan.grade}학년 맞춤 분량</span>
          <strong>공백 포함 ${st.charCountWithSpaces.toLocaleString()}자</strong>
          <span style="color:#475569;font-size:12.5px">(공백 제외 ${st.charCountNoSpaces.toLocaleString()}자 · ${st.paragraphCount}단락 · ${st.sentenceCount}문장 · 예상 읽기 ${esc(st.estimatedReadTime)})</span>
        </div>
        <div class="reading-len-right">
          <span class="reading-target-tag">🎯 ${plan.grade}학년 적정 기준: ${esc(st.targetRangeLabel)}</span>
          <button type="button" class="btn-help-pop sm" data-help-key="step4_text_length_guide" title="1~6학년 연령별 적정 글자수 및 문단 기준표 보기">?</button>
        </div>
      </div>
    ` : '';

    const vocabTextVal = (text.vocab || []).map(v => `${v.word}: ${v.meaning}`).join('\n');
    const factsTextVal = (text.factSentences || []).join('\n');
    const opinionsTextVal = (text.opinionSentences || []).join('\n');
    const sourceVal = text.customSource || (text.source && text.source.citation) || '';
    const isTemplate = !!text.needsTeacherText;
    const editorParaGuides = plan.grade <= 2
      ? ['1문단 안내: 교과서나 그림책을 보고 주제에서 볼 수 있는 모습을 2문장으로 써 주세요.', '2문단 안내: 구체적인 예를 아이들 눈높이의 2문장으로 써 주세요.', '3문단 안내: 생활에서 실천할 수 있는 일을 1~2문장으로 써 주세요.']
      : ['1문단 안내: 교과서·도서관 자료를 확인해 주제의 뜻과 배경을 써 주세요.', '2문단 안내: 구체적인 사례와 확인할 수 있는 사실을 써 주세요.', '3문단 안내: 핵심 개념과 연결지어 설명할 내용을 써 주세요.', '4문단 안내: 글쓴이의 생각이나 학생에게 던질 문제 상황을 써 주세요.'];
    const currentParas = Array.isArray(text.paragraphs) ? text.paragraphs : [];

    const inlineEditorHtml = STATE.readingEditorOpen ? `
      <div class="reading-inline-editor no-print" id="reading-inline-editor" contenteditable="false">
        <div class="reading-editor-head">
          <strong>✏️ 읽기 자료 바로 고치기 ${isTemplate ? '(교사 작성 틀 채우기)' : ''}</strong>
          <small>적용을 누르면 지도안·빈칸 메우기·참/거짓·사실과 의견 활동지에 즉시 반영됩니다.</small>
        </div>
        <div class="reading-editor-field">
          <label class="field-label" for="edit-reading-title">읽기 자료 제목</label>
          <input type="text" id="edit-reading-title" class="text-input" value="${esc(isTemplate ? `${plan.topic} 읽기 자료` : text.title)}" placeholder="읽기 자료 제목을 입력하세요">
        </div>
        ${isTemplate ? `
          <div class="reading-editor-field">
            <label class="field-label">문단별 본문 작성 (작성 안내는 학생용 인쇄물에 남지 않습니다)</label>
            ${editorParaGuides.map((guide, idx) => `
              <div class="template-para-box">
                <div class="template-para-guide">💡 ${esc(guide)}</div>
                <textarea class="textarea-input edit-reading-para-input" data-para-idx="${idx}" rows="2" placeholder="${esc(guide)}"></textarea>
              </div>
            `).join('')}
          </div>
        ` : `
          <div class="reading-editor-field">
            <label class="field-label" for="edit-reading-body">본문 (문단은 빈 줄로 구분)</label>
            <textarea id="edit-reading-body" class="textarea-input" rows="7">${esc(currentParas.join('\n\n'))}</textarea>
          </div>
        `}
        <div class="reading-editor-grid">
          <div class="reading-editor-field">
            <label class="field-label" for="edit-reading-vocab">핵심 낱말 (한 줄에 '낱말: 뜻' 형식)</label>
            <textarea id="edit-reading-vocab" class="textarea-input" rows="4" placeholder="예: 리코더: 숨을 불어 넣어 소리를 내는 목관악기">${esc(vocabTextVal)}</textarea>
          </div>
          <div class="reading-editor-field">
            <label class="field-label" for="edit-reading-facts">사실 문장 (한 줄에 1문장 · 사실/의견 활동지 반영)</label>
            <textarea id="edit-reading-facts" class="textarea-input" rows="2" placeholder="확인할 수 있는 사실 문장을 입력하세요">${esc(factsTextVal)}</textarea>
            <label class="field-label" for="edit-reading-opinions" style="margin-top:8px">의견 문장 (한 줄에 1문장 · 사실/의견 활동지 반영)</label>
            <textarea id="edit-reading-opinions" class="textarea-input" rows="2" placeholder="글쓴이의 생각이나 주장을 입력하세요">${esc(opinionsTextVal)}</textarea>
          </div>
        </div>
        <div class="reading-editor-field">
          <label class="field-label" for="edit-reading-source">자료 출처 (입력하면 읽기 자료 아래에 함께 인쇄됩니다)</label>
          <input type="text" id="edit-reading-source" class="text-input" value="${esc(sourceVal)}" placeholder="예: 4학년 음악 교과서(2022 개정) 32쪽 / 학교도서관 도서 참고">
        </div>
        <div class="reading-editor-actions">
          <button type="button" class="btn-primary btn-xs" id="btn-apply-reading-edit">✅ 적용 (지도안·활동지 즉시 반영)</button>
          <button type="button" class="btn-secondary btn-xs" id="btn-reset-reading-edit">🔄 원래대로</button>
          <button type="button" class="btn-secondary btn-xs" id="btn-cancel-reading-edit">닫기</button>
        </div>
      </div>` : '';

    const schoolLibBooks = Array.isArray(plan.selectedLibraryBooks) ? plan.selectedLibraryBooks : [];
    const schoolLibRes = plan.libraryCatalogResult || { catalogLoaded: false, totalBooks: 0, mode: schoolLibBooks.length ? 'selected' : 'unloaded', kdcRecommendations: plan.kdcRecommendations || [] };
    const schoolLibTopKdc = (schoolLibRes.kdcRecommendations && schoolLibRes.kdcRecommendations[0]) || (plan.kdcRecommendations && plan.kdcRecommendations[0]) || null;
    const schoolLibBooksBox = (schoolLibBooks.length || schoolLibRes.catalogLoaded) ? `
      <div class="reading-school-lib-box" contenteditable="false">
        <div class="plan-lib-books-head" style="margin-bottom:6px">
          <div>
            <strong>📚 우리 학교도서관 장서 연동 수업 교재</strong>
            ${schoolLibBooks.length ? `<span class="plan-lib-mode-pill ${schoolLibRes.mode === 'auto' ? 'mode-auto' : 'mode-selected'}" style="margin-left:6px">${schoolLibRes.mode === 'auto' ? '✨ 장서 자동 추천' : '✅ 교사 직접 선택'}</span>` : ''}
          </div>
          <button type="button" class="btn-secondary btn-xs no-print btn-plan-edit-lib-books">📚 도서 변경·검색</button>
        </div>
        ${schoolLibBooks.length ? `
          <ul class="plan-lib-books-list">
            ${schoolLibBooks.map(b => `<li><strong>${esc(b.title)}</strong>${b.author ? ` · ${esc(b.author)}` : ''}${b.publisher ? ` (${esc(b.publisher)}${b.year ? `, ${esc(b.year)}` : ''})` : ''}${b.callNo ? ` — <strong style="color:#1e3a8a">[청구기호: ${esc(b.callNo)}]</strong>` : ''}${b.available ? ` <small>(${esc(b.available)})</small>` : ''}${b.matchReason ? ` <span class="plan-lib-reason">(${esc(b.matchReason)})</span>` : ''}</li>`).join('')}
          </ul>
        ` : `
          <div style="font-size:13px;color:#475569">
            📭 연결된 장서 목록(${schoolLibRes.totalBooks.toLocaleString()}권)에서 ‘${esc(plan.topic)}’ 주제와 직접 일치하는 도서를 찾지 못했습니다.${schoolLibTopKdc ? ` 추천 서가 <strong>KDC ${esc(schoolLibTopKdc.code)} (${esc(schoolLibTopKdc.name)})</strong>를 확인하거나 아래 외부 서점 검색을 활용해 보세요.` : ''}
          </div>
        `}
      </div>` : '';

    return `
      <article class="doc-sheet reading-sheet" id="reading-text-sheet" ${STATE.editableMode ? 'contenteditable="true"' : ''}>
        <div class="reading-header">
          <div class="reading-kdc-bar">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <span class="reading-genre-pill">수업용 읽기 텍스트 · ${esc(text.genreName)} ${text.isAiGenerated ? '· ✨ Gemini AI 맞춤 집필' : ''}</span>
              ${renderReviewBadge(text.reviewStatus || (isTemplate ? '교사 작성 필요' : '검토 전 초안'), text.sources, text.reviewedAt, { reviewed: text.reviewed === true })}
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              ${headerRightBadge}
              <button type="button" class="btn-secondary btn-xs no-print" id="btn-toggle-reading-editor" contenteditable="false">✏️ ${STATE.readingEditorOpen ? '편집 닫기' : (isTemplate ? '지문 채우기' : '고치기')}</button>
              ${text.isCustom ? `<button type="button" class="btn-secondary btn-xs no-print" id="btn-reset-reading-inline" contenteditable="false">🔄 원래대로</button>` : ''}
            </div>
          </div>
          <h2 class="reading-title">${esc(text.title)}</h2>
          <p class="reading-sub">${esc(text.subtitle)} &nbsp;|&nbsp; 핵심 개념 렌즈: <strong>${esc(plan.conceptualFrame.macroConcepts.join(' · '))}</strong></p>
        </div>

        ${isTemplate && !STATE.readingEditorOpen ? `
          <div class="template-teacher-guide-banner no-print" contenteditable="false">
            <div>
              <strong>📝 교사 작성 안내:</strong> 이 주제의 내장 지문이 없어 임의로 내용을 지어내지 않고 작성 틀을 제시했습니다. <strong>[✏️ 지문 채우기]</strong>를 눌러 교과서나 도서관 자료 내용으로 채우면 활동지까지 자동으로 연결됩니다. (이 안내 문구는 학생용 인쇄물에 나오지 않습니다.)
            </div>
            <button type="button" class="btn-primary btn-xs" id="btn-open-template-fill">✏️ 지금 바로 지문 채우기</button>
          </div>` : ''}

        ${inlineEditorHtml}
        ${lengthInfoBar}

        <div class="reading-body-box ${gradeTypographyClass} ${isTemplate ? 'is-template-box' : ''}">
          ${(Array.isArray(text.passages) && text.passages.length >= 2)
            ? text.passages.map(p => `
                <div class="multi-passage-card">
                  <div class="multi-passage-head">
                    <span class="multi-passage-badge">${esc(p.label)} · ${esc(p.genreName)}</span>
                    <strong>${esc(p.title)}</strong>
                  </div>
                  ${p.paragraphs.map(para => `<p class="reading-para ${p.needsTeacherText ? 'no-print' : ''}">${esc(para)}</p>`).join('')}
                </div>`).join('')
            : text.paragraphs.map(p => `<p class="reading-para ${isTemplate ? 'no-print' : ''}">${esc(p)}</p>`).join('')}
          ${isTemplate ? `<div class="template-print-blank print-only-block"><p style="color:#475569;font-size:12px">(교사가 수업 전 읽기 자료를 채워 넣는 공간입니다)</p><div style="min-height:220px;border:1px dashed #94a3b8;border-radius:6px"></div></div>` : ''}
        </div>

        ${sourceVal ? `<div class="reading-source-footer"><strong>📌 자료 출처:</strong> ${esc(sourceVal)}</div>` : ''}

        <div class="reading-bottom-grid">
          <div class="reading-subcard">
            <h4>📖 쏙쏙 핵심 어휘 사전</h4>
            <ul class="vocab-list">
              ${text.vocab.map(v => `<li><strong>${esc(v.word)}</strong>: ${esc(v.meaning)}</li>`).join('')}
            </ul>
          </div>
          <div class="reading-subcard">
            <h4>💬 읽고 함께 생각 나누기 (3단계 발문)</h4>
            <ol class="reading-q-list">
              <li>${esc(text.questions.factual)}</li>
              <li>${esc(text.questions.inferential)}</li>
              <li>${esc(text.questions.critical)}</li>
            </ol>
          </div>
        </div>

        ${schoolLibBooksBox}
        ${bookstoreSearchBox}
      </article>`;
  }

  function syncWorksheetControlBar() {
    const bar = document.getElementById('ws-control-bar');
    if (!bar) return;
    const opts = STATE.worksheetOptions || { mode: 'student', fontSize: 'normal', boxHeight: 'normal' };
    bar.style.display = (STATE.activeOutputTab === 'worksheet') ? 'flex' : 'none';
    bar.querySelectorAll('[data-ws-mode]').forEach(b => b.classList.toggle('active', b.getAttribute('data-ws-mode') === opts.mode));
    bar.querySelectorAll('[data-ws-font]').forEach(b => b.classList.toggle('active', b.getAttribute('data-ws-font') === opts.fontSize));
    bar.querySelectorAll('[data-ws-height]').forEach(b => b.classList.toggle('active', b.getAttribute('data-ws-height') === opts.boxHeight));
  }

  /** Prompt 6-5: A4 한 쪽(약 1040px) 넘치는 활동지 경고 표시 */
  function checkWorksheetPageOverflow() {
    const container = document.getElementById('output-tab-worksheet');
    if (!container || STATE.activeOutputTab !== 'worksheet') return;
    const A4_CONTENT_MAX_PX = 1040;
    container.querySelectorAll('.ws-overflow-alert').forEach(el => el.remove());
    container.querySelectorAll('.worksheet-page').forEach(page => {
      const h = page.scrollHeight || page.getBoundingClientRect().height;
      if (h > A4_CONTENT_MAX_PX) {
        const warn = document.createElement('div');
        warn.className = 'ws-overflow-alert no-print';
        warn.innerHTML = `⚠️ <strong>인쇄 쪽 넘침 주의:</strong> 이 활동지의 높이(약 ${Math.round(h)}px)가 A4 한 쪽 기준을 다소 넘습니다. 글자 크기를 ‘보통’으로 줄이거나 필기칸 높이를 조절한 뒤 인쇄 미리보기를 확인해 주세요.`;
        page.insertBefore(warn, page.firstChild);
      }
    });
  }

  function regenerateAll() {
    CURRENT_TEXT = generateReadingText(KB, STATE);
    CURRENT_PLAN = generateLessonPlan(KB, STATE, CURRENT_TEXT);
    CURRENT_WORKSHEETS = generateWorksheets(CURRENT_PLAN, CURRENT_TEXT, null, STATE.worksheetOptions);

    const planContainer = document.getElementById('output-tab-plan');
    const textContainer = document.getElementById('output-tab-text');
    const wsContainer = document.getElementById('output-tab-worksheet');
    const allPrintContainer = document.getElementById('all-print-bundle');

    const planHtml = renderLessonPlanDocument(CURRENT_PLAN);
    const textHtml = renderReadingTextDocument(CURRENT_PLAN, CURRENT_TEXT);
    const wsHtml = CURRENT_WORKSHEETS.map(w => w.html).join('');

    if (planContainer) planContainer.innerHTML = planHtml;
    if (textContainer) textContainer.innerHTML = textHtml;
    if (wsContainer) wsContainer.innerHTML = `<div class="ws-bundle-wrap">${wsHtml}</div>`;
    if (allPrintContainer) {
      allPrintContainer.innerHTML = `
        <div>
          <div class="print-section-plan">${planHtml}</div>
          <div class="print-section-text" style="page-break-before:always;break-before:page">${textHtml}</div>
          <div class="print-section-worksheet">${wsHtml}</div>
        </div>`;
    }

    const wsCountBadge = document.getElementById('ws-count-badge');
    if (wsCountBadge) wsCountBadge.textContent = CURRENT_WORKSHEETS.length;

    // 협력수업 전용 사전 협의표 · 일정표 버튼 표시
    const consultBtn = document.getElementById('btn-open-coop-consult');
    const schedBtn = document.getElementById('btn-open-coop-schedule');
    const showCoopBtns = STATE.track === 'A';
    if (consultBtn) consultBtn.style.display = showCoopBtns ? 'inline-flex' : 'none';
    if (schedBtn) schedBtn.style.display = showCoopBtns ? 'inline-flex' : 'none';

    syncVerificationLockUI();
    syncWorksheetControlBar();
    updateStepperSummary();
    requestAnimationFrame(checkWorksheetPageOverflow);
  }

  function syncVerificationLockUI() {
    const verified = !!STATE.teacherVerified;
    const chk = document.getElementById('chk-teacher-verified');
    if (chk && chk.checked !== verified) chk.checked = verified;

    const banner = document.getElementById('teacher-verify-banner') || document.querySelector('.teacher-verify-banner');
    if (banner) banner.classList.toggle('verified', verified);

    const iconEl = document.getElementById('verify-status-icon');
    if (iconEl) iconEl.textContent = verified ? '✅' : '🔒';

    const titleEl = document.getElementById('verify-status-title');
    if (titleEl) {
      titleEl.textContent = verified
        ? '[검수 완료] 교사 최종 확인이 완료되어 저장 · 다운로드 · 인쇄 기능이 활성화되었습니다'
        : '[필수 확인] 교육과정 성취기준 · 읽기 자료 · 활동지 교사 최종 검수 (우측 체크 후 저장·다운로드 가능)';
    }

    const labelTextEl = document.getElementById('verify-check-label-text');
    if (labelTextEl) {
      labelTextEl.textContent = verified ? '✅ 교사 최종 확인 완료됨' : '교사 최종 확인 완료 (체크 시 잠금 해제)';
    }

    const lockTargets = [
      { id: 'btn-save-my-lesson', unlockedText: '💾 내 자료함에 수업 저장', lockedText: '🔒 내 자료함에 수업 저장' },
      { id: 'btn-export-hwp', unlockedText: '⬇ 한글/워드(.doc)', lockedText: '🔒 한글/워드(.doc)' },
      { id: 'btn-export-md', unlockedText: '⬇ MD', lockedText: '🔒 MD' },
      { id: 'btn-print-all', unlockedText: '🖨️ 전체 인쇄 / PDF', lockedText: '🔒 전체 인쇄 / PDF' },
      { id: 'btn-modal-save-lesson', unlockedText: '💾 현재 수업 저장하기', lockedText: '🔒 현재 수업 저장하기 (5단계 검수 필요)' },
    ];
    lockTargets.forEach(t => {
      const btn = document.getElementById(t.id);
      if (!btn) return;
      btn.classList.toggle('locked-until-verified', !verified);
      btn.setAttribute('aria-disabled', verified ? 'false' : 'true');
      btn.textContent = verified ? t.unlockedText : t.lockedText;
    });
  }

  function requireTeacherVerification(actionLabel) {
    if (STATE.teacherVerified) return true;
    if (CURRENT_STEP !== 5) {
      goToStep(5);
    }
    const banner = document.getElementById('teacher-verify-banner') || document.querySelector('.teacher-verify-banner');
    if (banner) {
      banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
      banner.classList.remove('verify-shake');
      void banner.offsetWidth;
      banner.classList.add('verify-shake');
    }
    showToast(`🔒 상단의 [☑ 교사 최종 확인 완료]에 먼저 체크해 주셔야 ${actionLabel || '저장 및 다운로드'}가 가능합니다.`);
    return false;
  }

  function updateOutputTabVisibility() {
    if (!['plan', 'text', 'worksheet'].includes(STATE.activeOutputTab)) {
      STATE.activeOutputTab = 'plan';
    }
    document.querySelectorAll('.output-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === STATE.activeOutputTab);
    });
    document.querySelectorAll('.output-pane').forEach(pane => {
      pane.classList.toggle('active', pane.getAttribute('data-pane') === STATE.activeOutputTab);
    });
    syncWorksheetControlBar();
    if (STATE.activeOutputTab === 'worksheet') {
      requestAnimationFrame(checkWorksheetPageOverflow);
    }
  }

  /* =====================================================================
   *  교사 개별 로그인(인증코드 가입) 및 개인별 수업 자료함 렌더링/액션
   * ===================================================================== */
  let pendingSaveAfterAuth = false;

  function buildCurrentLessonEntry() {
    return {
      id: 'lesson_' + uid(),
      title: CURRENT_PLAN.topic,
      track: CURRENT_PLAN.track,
      grade: CURRENT_PLAN.grade,
      subjectName: CURRENT_PLAN.subjectShort,
      createdAt: new Date().toLocaleString('ko-KR'),
      state: JSON.parse(JSON.stringify(STATE)),
      markdown: toMarkdown(CURRENT_PLAN, CURRENT_TEXT, CURRENT_WORKSHEETS),
    };
  }

  async function updateAuthHeaderUI() {
    const user = Auth.getCurrentUser();
    const gateOverlay = document.getElementById('entry-gate-overlay');
    const outBar = document.getElementById('auth-logged-out-bar');
    const inBar = document.getElementById('auth-logged-in-bar');
    const badge = document.getElementById('header-user-badge');
    const guestBadge = document.getElementById('header-guest-badge');
    const countBadge = document.getElementById('my-lesson-count-badge');

    const homeNameEl = document.getElementById('home-profile-name');
    const homeRoleEl = document.getElementById('home-profile-role');
    const homeAvatarEl = document.getElementById('home-profile-avatar');
    const trackNames = { A: '교과×사서교사 협력수업', B: '초등교사 단독수업', C: '사서교사 단독수업' };

    if (Auth.isAuthorized() && user) {
      if (gateOverlay) gateOverlay.classList.add('hidden');
      const isLibRole = user.role === '사서교사';
      if (homeAvatarEl) homeAvatarEl.textContent = isLibRole ? '📖' : '🏫';
      if (user.isGuest) {
        if (outBar) outBar.style.display = 'flex';
        if (inBar) inBar.style.display = 'none';
        if (guestBadge) {
          guestBadge.textContent = `비회원 · ${user.role}`;
        }
        if (homeNameEl) {
          const cleanName = (user.name && !/^비회원/.test(user.name)) ? user.name : (user.role || '선생님');
          homeNameEl.textContent = cleanName.endsWith('선생님') ? cleanName : `${cleanName} 선생님`;
        }
        if (homeRoleEl) homeRoleEl.textContent = `${user.role} · ${trackNames[STATE.track] || ''}`;
        if (countBadge) countBadge.textContent = '0';
      } else {
        if (outBar) outBar.style.display = 'none';
        if (inBar) inBar.style.display = 'flex';
        const schoolTxt = user.school ? ` · ${user.school}` : '';
        if (badge) badge.textContent = `${user.name} 선생님`;
        if (homeNameEl) homeNameEl.textContent = `${user.name} 선생님`;
        if (homeRoleEl) homeRoleEl.textContent = `${user.role}${schoolTxt}`;
        const lessons = await Auth.getMyLessons();
        if (countBadge) countBadge.textContent = lessons.length;
      }
    } else {
      if (gateOverlay) gateOverlay.classList.remove('hidden');
      if (outBar) outBar.style.display = 'flex';
      if (inBar) inBar.style.display = 'none';
      if (countBadge) countBadge.textContent = '0';
    }
  }

  function renderMyLessonCards(list) {
    const el = document.getElementById('my-lessons-list');
    const countBadge = document.getElementById('my-lesson-count-badge');
    if (countBadge) countBadge.textContent = (list && list.length) || 0;
    if (!el) return;

    if (!list || !list.length) {
      el.innerHTML = `<div class="empty-saved">아직 저장된 수업 자료가 없습니다. 위 <strong>[💾 현재 수업 저장하기]</strong> 버튼을 눌러 첫 수업을 보관해 보세요!</div>`;
      return;
    }

    const trackLabelMap = { A: '교과×사서교사 협력수업', B: '초등교사 단독수업', C: '사서교사 단독수업' };
    el.innerHTML = list.map((item, idx) => `
      <div class="saved-lesson-card" data-idx="${idx}">
        <div>
          <span class="sample-badge">${esc(trackLabelMap[item.track] || '수업')} · ${esc(item.grade)}학년 ${esc(item.subjectName)}</span>
          <strong style="margin-left:6px">${esc(item.title)}</strong>
          <div style="font-size:12px;color:#64748b;margin-top:3px">저장 일시: ${esc(item.createdAt)}</div>
        </div>
        <div style="display:flex;gap:6px">
          <button type="button" class="btn-secondary btn-load-saved" data-idx="${idx}">📂 이 수업 불러오기</button>
          <button type="button" class="btn-secondary btn-del-saved" data-id="${esc(item.id)}" style="color:#dc2626">삭제</button>
        </div>
      </div>
    `).join('');

    el.querySelectorAll('.btn-load-saved').forEach(btn => {
      btn.onclick = () => {
        const item = list[+btn.getAttribute('data-idx')];
        if (!item || !item.state) return;
        const saved = item.state;
        const savedSubj = KB && KB.subjectByKey ? KB.subjectByKey[saved.subjectKey] : null;
        const areaMissing = saved.track !== 'C' && saved.areaId && savedSubj
          && !savedSubj.areas.some(a => a.id === saved.areaId);
        let stdMissing = false;
        if (saved.track !== 'C' && saved.subjStdCode && savedSubj) {
          const checkArea = savedSubj.areas.find(a => a.id === saved.areaId) || savedSubj.areas[0];
          const validStds = recommendSubjectStandards(KB, saved.grade || 4, savedSubj, checkArea, saved.topic || '', [], []);
          if (!validStds.some(s => s.code === saved.subjStdCode)) stdMissing = true;
        }
        Object.assign(STATE, saved);
        normalizeState(false);
        refreshUI();
        document.getElementById('my-lessons-modal').classList.remove('open');
        if (areaMissing || stdMissing) {
          goToStep(2, true);
          showToast('⚠️ 저장된 수업의 영역 또는 성취기준 코드가 변경되었습니다. 2단계에서 성취기준을 다시 선택해 주세요.');
        } else {
          goToStep(5);
          showToast(`📂 「${item.title}」 수업을 불러왔습니다!`);
        }
      };
    });

    el.querySelectorAll('.btn-del-saved').forEach(btn => {
      btn.onclick = async () => {
        const updated = await Auth.deleteMyLesson(btn.getAttribute('data-id'));
        renderMyLessonCards(updated);
        showToast('내 수업 자료함에서 삭제되었습니다.');
      };
    });
  }

  function switchAuthTab(tabName) {
    document.querySelectorAll('[data-auth-tab]').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-auth-tab') === tabName);
    });
    document.querySelectorAll('[data-auth-pane]').forEach(p => {
      p.classList.toggle('active', p.getAttribute('data-auth-pane') === tabName);
    });
    const loginErr = document.getElementById('login-error-msg');
    const regErr = document.getElementById('register-error-msg');
    if (loginErr) loginErr.textContent = '';
    if (regErr) regErr.textContent = '';
  }

  function openAuthModal(promptText, defaultTab = 'login') {
    const modal = document.getElementById('auth-modal');
    const banner = document.getElementById('auth-prompt-banner');
    const user = Auth.getCurrentUser();
    const regCodeInput = document.getElementById('reg-invite-code');
    if (regCodeInput && !regCodeInput.value && user && user.inviteCodeUsed) {
      regCodeInput.value = user.inviteCodeUsed;
    }
    if (banner) {
      if (promptText) {
        banner.textContent = promptText;
        banner.style.display = 'block';
      } else {
        banner.style.display = 'none';
      }
    }
    switchAuthTab(defaultTab);
    modal.classList.add('open');
  }

  async function openMyLessonsModal() {
    const user = Auth.getCurrentUser();
    if (!user || user.isGuest) {
      openAuthModal('내 수업 자료함을 열려면 개인 회원 로그인이 필요합니다.');
      return;
    }
    const titleEl = document.getElementById('my-lessons-title');
    const subEl = document.getElementById('my-lessons-sub');
    if (titleEl) titleEl.textContent = `📁 ${user.name} 선생님의 개인 수업 자료함`;
    if (subEl) subEl.textContent = `${user.role}${user.school ? ' · ' + user.school : ''} | 선생님 계정으로 저장된 지도안·텍스트·활동지 목록입니다.`;

    const list = await Auth.getMyLessons();
    renderMyLessonCards(list);
    document.getElementById('my-lessons-modal').classList.add('open');
  }

  async function handleSaveCurrentLesson() {
    if (!requireTeacherVerification('내 자료함 수업 저장')) return;
    if (CURRENT_TEXT && CURRENT_TEXT.needsTeacherText) {
      if (!global.confirm("읽기 자료가 아직 '[교사 작성 필요]' 틀 상태입니다.\n그래도 내 자료함에 저장하시겠습니까?")) return;
    }
    const user = Auth.getCurrentUser();
    if (!user || user.isGuest) {
      pendingSaveAfterAuth = true;
      openAuthModal('💡 현재 비회원(인증코드 입장) 상태입니다. 내 수업 자료함에 수업을 보관하려면 개별 회원 로그인 또는 10초 회원가입을 진행해 주세요!');
      return;
    }
    const list = await Auth.saveMyLesson(buildCurrentLessonEntry());
    renderMyLessonCards(list);
    await openMyLessonsModal();
    showToast(`💾 ${user.name} 선생님의 수업 자료함에 안전하게 저장되었습니다!`);
  }

  async function renderAdminCodeChips() {
    const wrap = document.getElementById('admin-active-codes');
    if (wrap) {
      const codes = Auth.getValidCodes();
      wrap.innerHTML = codes.map(c => `
        <span class="chip active" style="cursor:default">
          🔑 ${esc(c)}
        </span>
      `).join('');
    }

    // 베타테스터 전달 의견 목록 로드 및 렌더링
    const fbEl = document.getElementById('admin-feedback-list');
    const fbCountEl = document.getElementById('admin-feedback-count');
    if (fbEl && Auth.listAllFeedbackForAdmin) {
      fbEl.innerHTML = `<div class="empty-saved">베타테스터 의견을 불러오는 중입니다...</div>`;
      const feedbacks = await Auth.listAllFeedbackForAdmin();
      if (fbCountEl) fbCountEl.textContent = feedbacks.length;
      if (!feedbacks.length) {
        fbEl.innerHTML = `<div class="empty-saved">아직 전달된 베타테스터 의견이 없습니다.</div>`;
      } else {
        fbEl.innerHTML = feedbacks.map(fb => {
          const stars = '⭐'.repeat(Math.max(1, Math.min(5, +fb.rating || 5)));
          return `
            <div class="feedback-admin-card">
              <div class="feedback-admin-head">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                  <span class="feedback-cat-badge">${esc(fb.category || '의견')}</span>
                  <span class="feedback-stars-tag">${stars} (${fb.rating || 5}점)</span>
                  <strong>${esc(fb.authorName || '익명 교사')}</strong>
                  <span style="font-size:11.5px;color:#64748b">(${esc(fb.authorRole || '교사')}${fb.inviteCodeUsed ? ' · ' + esc(fb.inviteCodeUsed) : ''})</span>
                </div>
                <span style="font-size:11px;color:#64748b">${esc(fb.createdAt || '')}</span>
              </div>
              ${fb.lessonSummary ? `<div class="feedback-lesson-meta">📌 테스트 수업: ${esc(fb.lessonSummary)}</div>` : ''}
              <div class="feedback-comment-body">${esc(fb.comment || '')}</div>
            </div>
          `;
        }).join('');
      }
    }

    const usersEl = document.getElementById('admin-users-list');
    if (usersEl) {
      const users = await Auth.listAllUsersForAdmin();
      if (!users.length) {
        usersEl.innerHTML = `<div class="empty-saved">아직 생성된 이용자 기록이 없습니다.</div>`;
      } else {
        usersEl.innerHTML = users.map(u => `
          <div class="saved-lesson-card" style="padding:8px 12px">
            <div>
              <span class="sample-badge" style="background:${u.userType === 'guest' ? '#fef3c7;color:#92400e' : '#dbeafe;color:#1e40af'}">
                ${u.userType === 'guest' ? '비회원(인증코드 입장)' : '정회원(개별계정)'}
              </span>
              <strong style="margin-left:6px">${esc(u.name || u.userId)}</strong>
              <span style="font-size:12px;color:#475569">(${esc(u.role || '교사')}${u.school ? ' · ' + esc(u.school) : ''})</span>
              <div style="font-size:11px;color:#64748b;margin-top:2px">
                ID: <code>${esc(u.userId)}</code> · 사용 코드: <strong>${esc(u.inviteCodeUsed || '-')}</strong> · 최근 접속: ${esc(u.lastActiveAt || u.createdAt || '')}
              </div>
            </div>
          </div>
        `).join('');
      }
    }
  }

  /* =====================================================================
   *  💬 4단계 베타테스터 의견 전달 모달 컨트롤러
   * ===================================================================== */
  function buildCurrentLessonSummaryText() {
    const trackMap = { A: '교과×사서 협력수업', B: '초등교사 단독수업', C: '사서교사 단독수업' };
    const subj = KB && KB.subjectByKey ? KB.subjectByKey[STATE.subjectKey] : null;
    const subjName = STATE.track === 'C' ? '도서관과 정보생활' : (subj ? subj.short : '');
    const stratNames = getCombinedSelectedStrategyIds()
      .map(id => (global.StrategyCatalog.byId[id] || {}).name)
      .filter(Boolean)
      .join(', ');
    return `${STATE.grade}학년 · ${subjName} · ${trackMap[STATE.track] || '수업'} | 주제: ${STATE.topic || getSuggestedTopicSample()} | 전략: ${stratNames || '자동 추천'}`;
  }

  function openBetaFeedbackModal() {
    const modal = document.getElementById('beta-feedback-modal');
    if (!modal) return;
    const user = Auth && Auth.getCurrentUser ? Auth.getCurrentUser() : null;
    const nameEl = document.getElementById('fb-author-name');
    const ctxEl = document.getElementById('beta-feedback-context-pill');
    const errEl = document.getElementById('fb-error-msg');
    if (nameEl && !nameEl.value && user && user.name) {
      nameEl.value = user.name;
    }
    if (ctxEl) {
      ctxEl.textContent = `📌 현재 확인 중인 수업: ${buildCurrentLessonSummaryText()}`;
    }
    if (errEl) errEl.textContent = '';
    modal.classList.add('open');
  }

  function initBetaFeedbackModal() {
    const modal = document.getElementById('beta-feedback-modal');
    const openBtn = document.getElementById('btn-open-beta-feedback');
    const closeBtn = document.getElementById('btn-close-beta-feedback');
    const laterBtn = document.getElementById('btn-later-beta-feedback');
    const submitBtn = document.getElementById('btn-submit-beta-feedback');
    const ratingRow = document.getElementById('beta-rating-row');

    const closeModal = () => { if (modal) modal.classList.remove('open'); };
    if (openBtn) openBtn.onclick = () => openBetaFeedbackModal();
    if (closeBtn) closeBtn.onclick = closeModal;
    if (laterBtn) laterBtn.onclick = closeModal;
    if (modal) {
      modal.addEventListener('click', e => {
        if (e.target === modal) closeModal();
      });
    }

    if (ratingRow) {
      ratingRow.addEventListener('click', e => {
        const btn = e.target.closest('[data-rating]');
        if (!btn) return;
        selectedBetaRating = +btn.getAttribute('data-rating') || 5;
        ratingRow.querySelectorAll('.beta-star-btn').forEach(b => {
          b.classList.toggle('active', +b.getAttribute('data-rating') === selectedBetaRating);
        });
      });
    }

    if (submitBtn) {
      submitBtn.onclick = async () => {
        const errEl = document.getElementById('fb-error-msg');
        const nameEl = document.getElementById('fb-author-name');
        const catEl = document.getElementById('fb-category');
        const commentEl = document.getElementById('fb-comment');
        if (errEl) errEl.textContent = '';

        try {
          submitBtn.disabled = true;
          const user = Auth.getCurrentUser() || {};
          const res = await Auth.submitBetaFeedback({
            authorName: nameEl ? nameEl.value : '',
            authorRole: user.role || '베타테스터 교사',
            rating: selectedBetaRating,
            category: catEl ? catEl.value : '전반적 의견',
            comment: commentEl ? commentEl.value : '',
            lessonSummary: buildCurrentLessonSummaryText(),
          });
          if (commentEl) commentEl.value = '';
          closeModal();
          showToast(
            res.syncedToCloud
              ? '📨 소중한 의견이 개발자에게 안전하게 전달되었습니다! 감사합니다.'
              : '📨 소중한 의견이 저장되었습니다! 관리자 페이지에서 확인할 수 있습니다.'
          );
        } catch (err) {
          if (errEl) errEl.textContent = '⚠️ ' + err.message;
        } finally {
          submitBtn.disabled = false;
        }
      };
    }
  }

  function initAuthAndStorage() {
    const authModal = document.getElementById('auth-modal');
    const myLessonsModal = document.getElementById('my-lessons-modal');

    // 1. 첫 화면 입장 게이트 (비회원 인증코드 즉시 입장 & 회원 로그인/가입 버튼)
    const gateGuestBtn = document.getElementById('btn-gate-guest-enter');
    const gateCodeInput = document.getElementById('gate-invite-code');
    const handleGuestEnter = async () => {
      const errEl = document.getElementById('gate-error-msg');
      if (errEl) errEl.textContent = '';
      try {
        const code = gateCodeInput ? gateCodeInput.value : '';
        const role = document.getElementById('gate-guest-role').value;
        const name = document.getElementById('gate-guest-name').value;
        await Auth.enterAsGuest({ inviteCode: code, role, name });
        if (global.LibraryCatalog) global.LibraryCatalog.clearCatalog();
        STATE.selectedLibraryBooks = [];
        HOLDINGS_SYNC_UI.pendingPrompt = null;
        await updateAuthHeaderUI();
        await syncHoldingsForSession({ silent: true });
        applyRolePriorityOnEntry(true);
        showToast('🔑 인증코드 확인 완료! 선생님 맞춤형 활용 안내를 확인해 보세요.');
      } catch (err) {
        if (errEl) errEl.textContent = '⚠️ ' + err.message;
      }
    };
    if (gateGuestBtn) gateGuestBtn.onclick = handleGuestEnter;
    if (gateCodeInput) {
      gateCodeInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') handleGuestEnter();
      });
    }

    const gateLoginBtn = document.getElementById('btn-gate-open-login');
    if (gateLoginBtn) {
      gateLoginBtn.onclick = () => {
        pendingSaveAfterAuth = false;
        openAuthModal('', 'login');
      };
    }

    const gateRegBtn = document.getElementById('btn-gate-open-register');
    if (gateRegBtn) {
      gateRegBtn.onclick = () => {
        pendingSaveAfterAuth = false;
        const regCodeInput = document.getElementById('reg-invite-code');
        if (regCodeInput && gateCodeInput && gateCodeInput.value.trim()) {
          regCodeInput.value = gateCodeInput.value.trim();
        }
        openAuthModal('', 'register');
      };
    }

    // 2. 헤더 버튼들
    const openAuthBtn = document.getElementById('btn-open-auth');
    if (openAuthBtn) {
      openAuthBtn.onclick = () => {
        pendingSaveAfterAuth = false;
        openAuthModal('');
      };
    }

    const guestExitBtn = document.getElementById('btn-guest-exit');
    if (guestExitBtn) {
      guestExitBtn.onclick = () => {
        Auth.logoutTeacher();
        if (Auth.clearAdminAuth) Auth.clearAdminAuth();
        if (global.LibraryCatalog) global.LibraryCatalog.clearCatalog();
        STATE.selectedLibraryBooks = [];
        HAS_SELECTED_GRADE_SUBJECT = false;
        HOLDINGS_SYNC_UI.pendingPrompt = null;
        renderLibraryCatalogMatches();
        updateAuthHeaderUI();
        updateStepperSummary();
      };
    }

    const closeAuthBtn = document.getElementById('btn-close-auth');
    if (closeAuthBtn) closeAuthBtn.onclick = () => authModal.classList.remove('open');

    const openMyLessonsBtn = document.getElementById('btn-open-my-lessons');
    if (openMyLessonsBtn) openMyLessonsBtn.onclick = () => openMyLessonsModal();

    const closeMyLessonsBtn = document.getElementById('btn-close-my-lessons');
    if (closeMyLessonsBtn) closeMyLessonsBtn.onclick = () => myLessonsModal.classList.remove('open');

    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
      logoutBtn.onclick = () => {
        Auth.logoutTeacher();
        if (Auth.clearAdminAuth) Auth.clearAdminAuth();
        if (global.LibraryCatalog) global.LibraryCatalog.clearCatalog();
        STATE.selectedLibraryBooks = [];
        HAS_SELECTED_GRADE_SUBJECT = false;
        HOLDINGS_SYNC_UI.pendingPrompt = null;
        renderLibraryCatalogMatches();
        updateAuthHeaderUI();
        updateStepperSummary();
        showToast('로그아웃되어 초기 입장 화면으로 이동했습니다.');
      };
    }

    // Step 4 툴바 저장 버튼 & 자료함 내부 저장 버튼
    const saveToolbarBtn = document.getElementById('btn-save-my-lesson');
    if (saveToolbarBtn) saveToolbarBtn.onclick = () => handleSaveCurrentLesson();

    const saveModalBtn = document.getElementById('btn-modal-save-lesson');
    if (saveModalBtn) {
      saveModalBtn.onclick = async () => {
        if (!requireTeacherVerification('내 자료함 수업 저장')) {
          myLessonsModal.classList.remove('open');
          return;
        }
        const list = await Auth.saveMyLesson(buildCurrentLessonEntry());
        renderMyLessonCards(list);
        showToast('💾 현재 수업이 내 자료함에 저장되었습니다!');
      };
    }

    // 로그인/회원가입 탭 전환
    document.querySelectorAll('[data-auth-tab]').forEach(btn => {
      btn.onclick = () => switchAuthTab(btn.getAttribute('data-auth-tab'));
    });

    const gotoRegBtn = document.getElementById('btn-goto-register');
    if (gotoRegBtn) gotoRegBtn.onclick = () => switchAuthTab('register');

    // 로그인 실행
    const doLoginBtn = document.getElementById('btn-do-login');
    const handleLoginSubmit = async () => {
      const errEl = document.getElementById('login-error-msg');
      errEl.textContent = '';
      try {
        const userId = document.getElementById('login-userid').value;
        const pw = document.getElementById('login-password').value;
        const user = await Auth.loginTeacher(userId, pw);
        authModal.classList.remove('open');
        if (global.LibraryCatalog) global.LibraryCatalog.clearCatalog();
        STATE.selectedLibraryBooks = [];
        HOLDINGS_SYNC_UI.pendingPrompt = null;
        await updateAuthHeaderUI();
        if (pendingSaveAfterAuth) {
          pendingSaveAfterAuth = false;
          await handleSaveCurrentLesson();
          await syncHoldingsForSession({ silent: false });
        } else {
          applyRolePriorityOnEntry(true);
          showToast(`🎉 환영합니다, ${user.name} 선생님! 이제 내 수업 자료함을 이용하실 수 있습니다.`);
          await syncHoldingsForSession({ silent: false });
        }
      } catch (err) {
        errEl.textContent = '⚠️ ' + err.message;
      }
    };
    if (doLoginBtn) doLoginBtn.onclick = handleLoginSubmit;
    const loginPwInput = document.getElementById('login-password');
    if (loginPwInput) {
      loginPwInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') handleLoginSubmit();
      });
    }

    // 인증코드 회원가입 실행
    const doRegBtn = document.getElementById('btn-do-register');
    if (doRegBtn) {
      doRegBtn.onclick = async () => {
        const errEl = document.getElementById('register-error-msg');
        errEl.textContent = '';
        try {
          const user = await Auth.registerTeacher({
            inviteCode: document.getElementById('reg-invite-code').value,
            userId: document.getElementById('reg-userid').value,
            password: document.getElementById('reg-password').value,
            name: document.getElementById('reg-name').value,
            role: document.getElementById('reg-role').value,
            school: document.getElementById('reg-school').value,
          });
          authModal.classList.remove('open');
          if (global.LibraryCatalog) global.LibraryCatalog.clearCatalog();
          STATE.selectedLibraryBooks = [];
          HOLDINGS_SYNC_UI.pendingPrompt = null;
          await updateAuthHeaderUI();
          if (pendingSaveAfterAuth) {
            pendingSaveAfterAuth = false;
            await handleSaveCurrentLesson();
            await syncHoldingsForSession({ silent: false });
          } else {
            applyRolePriorityOnEntry(true);
            showToast(`🎉 인증코드 확인 완료! ${user.name} 선생님 계정으로 로그인되었습니다.`);
            await syncHoldingsForSession({ silent: false });
          }
        } catch (err) {
          errEl.textContent = '⚠️ ' + err.message;
        }
      };
    }

    // 관리자 인증코드 관리 탭
    const adminVerifyBtn = document.getElementById('btn-admin-verify');
    if (adminVerifyBtn) {
      adminVerifyBtn.onclick = async () => {
        const pass = document.getElementById('admin-pass-input').value;
        const msgEl = document.getElementById('admin-status-msg');
        const mgr = document.getElementById('admin-code-manager');
        if (Auth && Auth.verifyAdminPasscode ? Auth.verifyAdminPasscode(pass) : (pass === ((global.ADMIN_CONFIG && global.ADMIN_CONFIG.adminPasscode) || 'admin2026'))) {
          msgEl.textContent = '';
          mgr.style.display = 'block';
          await renderAdminCodeChips();
          showToast('🔓 관리자 인증 완료 — 2단계 핵심역량 팝업에서도 역량 편집이 활성화됩니다.');
        } else {
          mgr.style.display = 'none';
          msgEl.textContent = '⚠️ 관리자 비밀번호가 올바르지 않습니다.';
        }
      };
    }

    const adminAddCodeBtn = document.getElementById('btn-admin-add-code');
    if (adminAddCodeBtn) {
      adminAddCodeBtn.onclick = async () => {
        const pass = document.getElementById('admin-pass-input').value;
        const newCodeInput = document.getElementById('admin-new-code');
        const msgEl = document.getElementById('admin-status-msg');
        try {
          await Auth.addInviteCode(newCodeInput.value, pass);
          newCodeInput.value = '';
          msgEl.textContent = '';
          await renderAdminCodeChips();
          showToast('새 교사 인증코드가 추가되었습니다.');
        } catch (err) {
          msgEl.textContent = '⚠️ ' + err.message;
        }
      };
    }

    const adminRefreshFbBtn = document.getElementById('btn-admin-refresh-feedback');
    if (adminRefreshFbBtn) {
      adminRefreshFbBtn.onclick = async () => {
        await renderAdminCodeChips();
        showToast('🔄 베타테스터 의견 및 이용자 현황을 새로고침했습니다.');
      };
    }

    updateAuthHeaderUI();
    initGeminiModal();
    initBetaFeedbackModal();
  }

  function initGeminiModal() {
    const modal = document.getElementById('gemini-modal');
    const openBtn = document.getElementById('btn-open-gemini');
    const closeBtn = document.getElementById('btn-close-gemini');
    const keyInput = document.getElementById('gemini-api-key');
    const modelSelect = document.getElementById('gemini-model-select');
    const extraInput = document.getElementById('gemini-extra-req');
    const statusBox = document.getElementById('gemini-status-box');

    const setStatus = (msg, isError = false) => {
      if (!statusBox) return;
      if (!msg) {
        statusBox.style.display = 'none';
        return;
      }
      statusBox.style.display = 'block';
      statusBox.className = 'gemini-status-box ' + (isError ? 'err' : 'ok');
      statusBox.textContent = msg;
    };

    if (openBtn) {
      openBtn.onclick = () => {
        if (keyInput) keyInput.value = Gemini.getApiKey();
        if (modelSelect) modelSelect.value = Gemini.getPreferredModel();
        setStatus('');
        modal.classList.add('open');
      };
    }
    if (closeBtn) closeBtn.onclick = () => modal.classList.remove('open');

    const saveKeyBtn = document.getElementById('btn-save-gemini-key');
    if (saveKeyBtn) {
      saveKeyBtn.onclick = () => {
        const k = Gemini.saveApiKey(keyInput.value);
        Gemini.savePreferredModel(modelSelect.value);
        setStatus(k ? '✅ 내 Gemini API 키가 브라우저에 안전하게 저장되었습니다.' : 'API 키가 삭제되었습니다.', false);
        showToast(k ? '🔑 Gemini API 키가 저장되었습니다.' : 'Gemini API 키가 초기화되었습니다.');
      };
    }

    if (modelSelect) {
      modelSelect.onchange = () => Gemini.savePreferredModel(modelSelect.value);
    }

    const fullBtn = document.getElementById('btn-gemini-full');
    if (fullBtn) {
      fullBtn.onclick = async () => {
        try {
          if (keyInput && keyInput.value.trim()) Gemini.saveApiKey(keyInput.value);
          if (modelSelect) Gemini.savePreferredModel(modelSelect.value);
          fullBtn.disabled = true;
          setStatus('⏳ Gemini AI가 학년·교과·주제·전략에 맞춘 새로운 읽기 지문과 차시 지도안을 작성하고 있습니다... (약 5~10초 소요)', false);
          const result = await Gemini.generateAiFullPackage(CURRENT_PLAN, CURRENT_TEXT, extraInput ? extraInput.value : '');
          if (result.readingText) STATE.aiReadingText = result.readingText;
          if (result.lessonPlan) STATE.aiLessonPlan = result.lessonPlan;
          regenerateAll();
          setStatus('');
          modal.classList.remove('open');
          showToast('✨ Gemini AI 맞춤 지문·지도안·활동지 생성이 완료되었습니다!');
        } catch (err) {
          setStatus('⚠️ ' + err.message, true);
        } finally {
          fullBtn.disabled = false;
        }
      };
    }

    const textOnlyBtn = document.getElementById('btn-gemini-text-only');
    if (textOnlyBtn) {
      textOnlyBtn.onclick = async () => {
        try {
          if (keyInput && keyInput.value.trim()) Gemini.saveApiKey(keyInput.value);
          if (modelSelect) Gemini.savePreferredModel(modelSelect.value);
          textOnlyBtn.disabled = true;
          setStatus('⏳ Gemini AI가 수업용 읽기 지문과 어휘·발문을 새로 집필하고 있습니다... (약 4~8초 소요)', false);
          const aiText = await Gemini.generateAiReadingText(CURRENT_PLAN, CURRENT_TEXT, extraInput ? extraInput.value : '');
          STATE.aiReadingText = aiText;
          regenerateAll();
          STATE.activeOutputTab = 'text';
          updateOutputTabVisibility();
          setStatus('');
          modal.classList.remove('open');
          showToast('📖 Gemini AI가 새로운 수업용 읽기 지문과 활동지를 완성했습니다!');
        } catch (err) {
          setStatus('⚠️ ' + err.message, true);
        } finally {
          textOnlyBtn.disabled = false;
        }
      };
    }

    const resetBtn = document.getElementById('btn-gemini-reset');
    if (resetBtn) {
      resetBtn.onclick = () => {
        STATE.aiReadingText = null;
        STATE.aiLessonPlan = null;
        regenerateAll();
        modal.classList.remove('open');
        showToast('🔄 기본 생성본으로 복원되었습니다.');
      };
    }

    const copyPromptBtn = document.getElementById('btn-copy-prompt');
    if (copyPromptBtn) {
      copyPromptBtn.onclick = () => {
        navigator.clipboard.writeText(buildDynamicPrompt(CURRENT_PLAN, CURRENT_TEXT));
        setStatus('📋 현재 수업 조건이 담긴 AI 프롬프트가 복사되었습니다! Gemini나 ChatGPT 웹사이트에 붙여넣어 활용하세요.', false);
        showToast('📋 AI 프롬프트가 클립보드에 복사되었습니다!');
      };
    }
  }

  function showToast(msg) {
    const t = document.getElementById('toast-msg');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2800);
  }

  /* =====================================================================
   *  ❓ 단계별 · 카드별 · 성취기준별 · 전략별 도움말 팝업 모달 컨트롤러
   * ===================================================================== */
  function openContextHelpModal(tag, title, bodyHtml) {
    const modal = document.getElementById('context-help-modal');
    const tagEl = document.getElementById('context-help-tag');
    const titleEl = document.getElementById('context-help-title');
    const bodyEl = document.getElementById('context-help-body');
    if (!modal || !titleEl || !bodyEl) return;
    if (tagEl) tagEl.textContent = tag || '💡 상세 안내';
    titleEl.textContent = title || '도움말 안내';
    bodyEl.innerHTML = bodyHtml || '';
    modal.classList.add('open');
  }

  function closeContextHelpModal() {
    const modal = document.getElementById('context-help-modal');
    if (modal) modal.classList.remove('open');
  }

  function showStrategyHelpPopup(stratId) {
    const s = global.StrategyCatalog.byId[stratId];
    if (!s) return;
    const curGrade = +STATE.grade || 4;
    const isSuitable = global.StrategyCatalog.isGradeSuitable(s, curGrade);
    const scored = scoreStrategies(KB, STATE);
    const matched = scored.find(x => x.id === stratId) || s;
    const depthText = s.depth === 'deep'
      ? '🔥 고난도 심화 전략 (한 차시 1개 단독 적용 권장)'
      : s.depth === 'core'
        ? '⭐ 핵심 대표 전략 (2~3개 조합 권장)'
        : '📌 일반 수업 전략 (2~3개 조합 권장)';

    openContextHelpModal(
      `📘 수업 전략 상세 안내 · ${s.cat}`,
      s.name,
      `
        <div class="help-pop-section">
          <div class="help-pop-badges">
            <span class="help-pop-badge">${esc(s.cat)}</span>
            <span class="help-pop-badge">${esc(depthText)}</span>
            <span class="help-pop-badge" style="${isSuitable ? 'background:#dcfce7;color:#166534' : 'background:#fee2e2;color:#b91c1c'}">
              🎓 적합 학년: ${esc(s.levelLabel || '전학년')}
            </span>
          </div>
          ${!isSuitable ? `
          <div class="help-pop-highlight" style="background:#fef2f2;border-color:#fca5a5;color:#991b1b;margin-top:8px">
            ⛔ <strong>현재 ${curGrade}학년 지도안에는 선택할 수 없습니다.</strong> 이 전략은 <strong>${esc(s.levelLabel)}</strong>에 적합한 전략입니다.
          </div>` : ''}
          <p class="help-pop-lead">${esc(s.desc)}</p>
          ${isSuitable && matched.reason ? `<div class="help-pop-highlight">🎯 <strong>현재 2단계 단원 추천 사유:</strong> ${esc(matched.reason)}</div>` : ''}
        </div>

        <div class="help-pop-section">
          <h4>📋 수업 진행 3단계 흐름</h4>
          <ol class="help-pop-list">
            ${(s.steps || []).map(st => `<li>${esc(st)}</li>`).join('')}
          </ol>
        </div>

        <div class="help-pop-section">
          <h4>💬 교사 핵심 발문 예시</h4>
          <ul class="help-pop-list">
            ${(s.prompts || []).map(pr => `<li>"${esc(pr)}"</li>`).join('')}
          </ul>
        </div>

        <div class="help-pop-section">
          <h4>📝 연결되는 학생 활동지 과제</h4>
          <div class="help-pop-box">${esc(s.act || '')}</div>
          ${s.tip ? `<div style="margin-top:6px;font-size:12.5px;color:#0f766e">💡 <strong>지도 팁:</strong> ${esc(s.tip)}</div>` : ''}
        </div>
      `
    );
  }

  function showPackageHelpPopup(pkg, isStep2Custom) {
    if (!pkg) return;
    const strats = pkg.ids.map(id => global.StrategyCatalog.byId[id]).filter(Boolean);
    openContextHelpModal(
      isStep2Custom ? '🎯 2단계 학년·교과 맞춤형 추천 코스' : '📦 수업 모형별 추천 코스 안내',
      pkg.name,
      `
        <div class="help-pop-section">
          <div class="help-pop-badges">
            <span class="help-pop-badge">${esc(pkg.badge || `${pkg.ids.length}종 구성`)}</span>
            <span class="help-pop-badge">생성되는 학생 활동지: 총 ${pkg.ids.length}장</span>
          </div>
          <p class="help-pop-lead">${esc(pkg.desc)}</p>
        </div>
        <div class="help-pop-section">
          <h4>📚 포함된 단계별 수업 전략 (${strats.length}종)</h4>
          <ol class="help-pop-list">
            ${strats.map((s, i) => `
              <li style="margin-bottom:8px">
                <strong>[${strats.length === 1 ? '본시 단독 집중' : `${i + 1}단계`}] ${esc(s.name)}</strong> <small>(${esc(s.cat)})</small><br>
                <span style="color:#475569;font-size:13px">${esc(s.desc)}</span>
              </li>
            `).join('')}
          </ol>
        </div>
      `
    );
  }

  function showStandardHelpPopup(spec) {
    const [kind, code] = String(spec || '').split(':');
    const subj = KB.subjectByKey[STATE.subjectKey] || KB.subjects[0];
    const area = subj ? (subj.areas.find(a => a.id === STATE.areaId) || subj.areas[0]) : null;
    if (kind === 'subj' && subj && area) {
      const recSubjStds = recommendSubjectStandards(KB, STATE.grade, subj, area, STATE.topic, STATE.knowledge, STATE.skills);
      const std = recSubjStds.find(s => s.code === code) || recSubjStds[0];
      if (!std) return;
      openContextHelpModal(
        `📘 2022 개정 ${subj.name} 성취기준 해설`,
        `${std.code} (${std.areaName})`,
        `
          <div class="help-pop-section">
            <div class="help-pop-highlight"><strong>${esc(std.code)}</strong> ${esc(std.text)}</div>
          </div>
          <div class="help-pop-section">
            <h4>💡 성취기준 해설 및 지도 중점</h4>
            <p class="help-pop-lead">${esc(std.desc)}</p>
          </div>
          ${std.linkedKnowledge && std.linkedKnowledge.length ? `
          <div class="help-pop-section">
            <h4>📌 연계된 단원 지식·이해 요소</h4>
            <div class="help-pop-badges">
              ${std.linkedKnowledge.map(k => `<span class="help-pop-badge">${esc(k)}</span>`).join('')}
            </div>
          </div>` : ''}
        `
      );
      return;
    }

    const libStd = (KB.library.standards || []).find(s => s.code === code);
    if (libStd) {
      openContextHelpModal(
        `📖 2022 도서관과 정보생활 성취기준 해설`,
        `${libStd.code} (${libStd.areaName})`,
        `
          <div class="help-pop-section">
            <div class="help-pop-highlight"><strong>${esc(libStd.code)}</strong> ${esc(libStd.text)}</div>
          </div>
          <div class="help-pop-section">
            <h4>💡 성취기준 해설 및 도서관 수업 포인트</h4>
            <p class="help-pop-lead">${esc(libStd.desc)}</p>
          </div>
        `
      );
    }
  }

  function showNamedHelpPopup(key) {
    const subj = KB.subjectByKey[STATE.subjectKey] || KB.subjects[0];
    const area = subj ? (subj.areas.find(a => a.id === STATE.areaId) || subj.areas[0]) : null;
    const CE = global.CooperationEngine;

    const HELP_CONTENT = {
      gate_intro: {
        tag: '🚪 시작 화면 안내',
        title: '비회원 바로 이용 vs 개인 회원 로그인 안내',
        html: `
          <ul class="help-pop-list">
            <li><strong>🔑 비회원 바로 이용:</strong> 별도의 회원가입이나 로그인 없이 관리자에게 안내받은 <strong>인증코드</strong>만 입력하면 즉시 지도안·읽기 지문·활동지를 제작하고 다운로드(한글·MD·PDF)할 수 있습니다.</li>
            <li><strong>👩‍🏫 개인 회원 로그인:</strong> 10초 만에 개인 아이디를 만들면 선생님이 만든 수업을 <strong>[내 수업 자료함]</strong>에 클라우드로 영구 보관하고 언제든 다시 불러와 수정할 수 있습니다.</li>
          </ul>
        `,
      },
      gate_guest: {
        tag: '🔑 비회원 이용 안내',
        title: '인증코드만 입력하고 바로 시작하기',
        html: `
          <p class="help-pop-lead">아이디·비밀번호 없이 <strong>관리자 발급 인증코드</strong>만 입력하면 모든 수업 자동 설계 기능과 한글(.doc)·PDF 인쇄 기능을 즉시 이용하실 수 있습니다.</p>
          <div class="help-pop-box">💡 비회원으로 입장한 뒤에도 화면 우측 상단의 <strong>[개인 회원 로그인·가입]</strong> 버튼을 눌러 언제든 내 수업 자료함에 저장할 수 있습니다.</div>
        `,
      },
      gate_member: {
        tag: '👩‍🏫 정회원 자료함 혜택',
        title: '개별 로그인으로 내 수업 자료함 이용하기',
        html: `
          <ul class="help-pop-list">
            <li>선생님 개인별 독립된 <strong>[📁 내 수업 자료함]</strong>이 제공됩니다.</li>
            <li>제작한 차시 지도안·읽기 텍스트·맞춤 활동지가 클라우드(Firebase)에 안전하게 보관됩니다.</li>
            <li>다음 학기나 다른 학급 수업에서도 클릭 한 번으로 이전 수업을 불러와 재편집할 수 있습니다.</li>
          </ul>
        `,
      },
      step1_overview: {
        tag: 'STEP 1 · 수업 형태 선택 안내',
        title: '어떤 수업 형태를 고르면 좋을까요?',
        html: `
          <ul class="help-pop-list">
            <li><strong>🤝 교과×사서교사 협력수업:</strong> 교과 성취기준과 도서관과 정보생활 성취기준을 결합하여, <strong>교과교사와 사서교사의 교수·학습 활동이 나란히 표시되는 2열 코티칭 지도안</strong>을 생성합니다.</li>
            <li><strong>🏫 초등교사 단독수업:</strong> 국어·수학·사회·과학 등 <strong>11개 초등 교과</strong>의 교과 핵심역량과 성취기준을 바탕으로 개념기반 탐구 지도안과 활동지를 생성합니다.</li>
            <li><strong>📖 사서교사 단독수업:</strong> 2022 개정 『도서관과 정보생활』 교육과정 성취기준과 역량만을 적용하여 Big6 정보활용 지도안과 도서관 활동지를 생성합니다.</li>
          </ul>
        `,
      },
      track_A: {
        tag: '🤝 수업 형태 상세 안내',
        title: '교과×사서교사 협력수업 (2열 코티칭 지도안)',
        html: `
          <p class="help-pop-lead">교과 단원 학습과 학교도서관의 풍부한 장서·정보탐색 전략을 결합하는 협력수업 트랙입니다.</p>
          <ul class="help-pop-list">
            <li><strong>자동 생성 지도안:</strong> 도입~전개~정리 전 과정에서 <strong>[교과교사 활동]</strong>과 <strong>[사서교사 활동]</strong>이 대등하게 분리된 2열 코티칭 과정안이 작성됩니다.</li>
            <li><strong>함양 역량 표기:</strong> 선택한 해당 교과의 <strong>교과 핵심역량</strong>을 중심으로 매핑됩니다.</li>
            <li><strong>맞춤 활동지:</strong> KDC 서가 탐색, 정보 신뢰성 판별, 교과 개념 구조화 활동지가 함께 생성됩니다.</li>
          </ul>
        `,
      },
      track_B: {
        tag: '🏫 수업 형태 상세 안내',
        title: '초등교사 단독수업 (개념기반 탐구 지도안)',
        html: `
          <p class="help-pop-lead">초등 11개 교과(국어, 수학, 바슬즐, 사회, 과학, 도덕, 실과, 영어, 체육, 음악, 미술) 교실 수업을 위한 트랙입니다.</p>
          <ul class="help-pop-list">
            <li><strong>자동 생성 지도안:</strong> 사실적·개념적·논쟁적 탐구 질문과 일반화 문장이 포함된 40분 차시 지도안이 생성됩니다.</li>
            <li><strong>함양 역량 표기:</strong> 선택한 교과의 공식 <strong>교과 핵심역량</strong>만 정확히 표출됩니다.</li>
          </ul>
        `,
      },
      track_C: {
        tag: '📖 수업 형태 상세 안내',
        title: '사서교사 단독수업 (2022 도서관과 정보생활)',
        html: `
          <p class="help-pop-lead">학교도서관에서 사서교사가 진행하는 독서교육 및 정보활용교육(Big6) 전용 트랙입니다.</p>
          <ul class="help-pop-list">
            <li><strong>교육과정 기준:</strong> 2022 개정 『도서관과 정보생활』 학년군별 성취기준과 <strong>도서관과 정보생활 교과 역량</strong>만 엄격하게 표출됩니다.</li>
            <li><strong>맞춤 활동지:</strong> KDC 서가 탐색 미션지, 핵심 낱말로 자료 찾기, 사실과 의견 구분표, 믿을 만한 자료 확인표, 출처 적기 실습지 등이 학년 눈높이에 맞게 생성됩니다.</li>
          </ul>
        `,
      },
      step1_samples: {
        tag: '⚡ 원클릭 대표 수업 예시 안내',
        title: '1초 만에 완성본 체험하기',
        html: `
          <p class="help-pop-lead">대표 수업 예시 버튼을 클릭하면 2·3단계를 일일이 거치지 않고 곧바로 <strong>4단계 최종 결과 화면(지도안 · 읽기 텍스트 · 학생용 활동지)</strong>으로 이동합니다.</p>
          <div class="help-pop-box">예시 화면을 확인한 뒤에도 상단 탭의 <strong>[2. 학년·교과·주제]</strong>나 <strong>[3. 수업 전략 고르기]</strong>를 눌러 언제든 우리 반에 맞게 변경할 수 있습니다.</div>
        `,
      },
      step2_overview: {
        tag: 'STEP 2 · 학년·교과·주제 선택 안내',
        title: '2단계에서는 무엇을 설정하나요?',
        html: `
          <ol class="help-pop-list">
            <li><strong>학년 · 교과 · 단원 영역:</strong> 대상 학년(1~6학년)과 교과, 단원 영역을 고르면 해당 단원의 성취기준과 핵심 개념이 자동으로 세팅됩니다.</li>
            <li><strong>성취기준 선택:</strong> 추천된 성취기준 중 본시 수업에 적용할 기준을 클릭하세요. (각 성취기준의 <code>? 해설</code>을 누르면 상세 해설을 볼 수 있습니다.)</li>
            <li><strong>3단계 자동 연동:</strong> 2단계에서 선택한 학년·교과·단원에 맞춰 <strong>3단계의 맞춤형 추천 전략(2~3종 또는 심화 1종)</strong>이 자동으로 선택됩니다!</li>
          </ol>
        `,
      },
      step2_grade_subject: {
        tag: '📘 학년 · 교과 · 단원 선택 안내',
        title: '대상 학년과 교과·단원 영역 고르기',
        html: `
          <ul class="help-pop-list">
            <li><strong>1~2학년군:</strong> 국어, 수학, 통합교과(바른 생활·슬기로운 생활·즐거운 생활) 중심으로 편제되어 있습니다.</li>
            <li><strong>3~6학년군:</strong> 국어, 수학, 사회, 과학, 도덕, 영어, 체육, 음악, 미술 및 실과(5~6학년)를 선택할 수 있습니다.</li>
            <li>단원 영역을 변경하면 아래의 <strong>성취기준, 오늘 수업 주제, 3단계 추천 수업 전략</strong>이 해당 단원에 맞게 즉시 갱신됩니다.</li>
          </ul>
        `,
      },
      step2_core_idea: (() => {
        const isLibOnly = STATE.track === 'C';
        const targetKey = isLibOnly ? 'library' : (subj ? subj.key : 'korean');
        const targetName = isLibOnly ? '도서관과 정보생활' : (subj ? subj.name : '교과');
        const compList = normalizeCompetencies(
          isLibOnly
            ? (KB && KB.library ? KB.library.competencies : [])
            : (subj ? subj.competencies : [])
        );
        const isOverridden = Boolean(COMPETENCY_OVERRIDES && COMPETENCY_OVERRIDES[targetKey]);
        const isAdmin = Boolean(Auth && Auth.isAdminAuthenticated && Auth.isAdminAuthenticated());
        const compHtml = compList.length
          ? `<div class="comp-card-list">
              ${compList.map(c => `
                <div class="comp-card-item">
                  <div class="comp-card-name">${esc(competencyName(c))}</div>
                  ${competencyDesc(c) ? `<div class="comp-card-desc">${esc(competencyDesc(c))}</div>` : ''}
                </div>`).join('')}
            </div>`
          : `<div class="comp-empty-notice">이 교과의 핵심역량 정보가 없습니다</div>`;
        return {
          tag: `💡 ${targetName} · 단원 교육과정 정보`,
          title: `${isLibOnly ? '도서관과 정보생활' : (area ? area.name : '단원')} 핵심 아이디어 및 교과 핵심역량`,
          html: `
            ${!isLibOnly ? `
            <div class="help-pop-section">
              <h4>📌 단원 핵심 아이디어 (Big Idea)</h4>
              <ul class="help-pop-list">
                ${(area && area.coreIdeas ? area.coreIdeas : []).map(ci => `<li>${esc(ci.text)}</li>`).join('')}
              </ul>
            </div>` : ''}
            <div class="help-pop-section" id="comp-popup-section" data-comp-subject-key="${esc(targetKey)}">
              <div class="comp-head-bar">
                <h4 style="margin:0">🏆 ${esc(targetName)} 공식 교과 핵심역량 ${isOverridden ? '<span class="lib-sync-badge local_only">관리자 수정값 적용 중</span>' : ''}</h4>
                ${isAdmin ? `<button type="button" class="btn-secondary btn-xs" id="btn-open-comp-editor" data-comp-key="${esc(targetKey)}">✏️ 역량 고치기</button>` : ''}
              </div>
              <div id="comp-popup-content">${compHtml}</div>
              <p style="font-size:12.5px;color:#64748b;margin-top:8px">* 5단계 최종 지도안과 내보내기 문서(한글/워드·MD·AI 프롬프트)에 위 핵심역량이 동일하게 반영됩니다.</p>
            </div>
          `,
        };
      })(),
      step2_subj_std: {
        tag: '📘 교과 성취기준 안내',
        title: '2022 개정 교과 성취기준 선택',
        html: `
          <p class="help-pop-lead">선택한 학년·교과·단원 영역에 해당하는 2022 개정 교육과정 성취기준 목록입니다.</p>
          <ul class="help-pop-list">
            <li>성취기준을 선택하면 해당 성취기준의 핵심 내용 요소가 <strong>오늘 수업 주제</strong>와 <strong>3단계 맞춤 추천 전략</strong>에 자동으로 반영됩니다.</li>
            <li>각 성취기준 우측의 <strong>[? 해설]</strong> 버튼을 누르면 교육과정 성취기준 해설과 연계 지식 요소를 팝업으로 확인할 수 있습니다.</li>
          </ul>
        `,
      },
      step2_lib_std: {
        tag: '📖 도서관과 정보생활 성취기준 안내',
        title: '2022 도서관과 정보생활 성취기준 및 추천 KDC 서가',
        html: `
          <p class="help-pop-lead">학년군(1~2학년군 / 3~4학년군 / 5~6학년군)과 단원 특성에 맞춰 자동 추천된 『2022 도서관과 정보생활』 성취기준입니다.</p>
          <ul class="help-pop-list">
            <li><strong>협력수업(Track A):</strong> 교과 성취기준과 도서관 성취기준이 함께 지도안에 매핑됩니다.</li>
            <li><strong>사서교사 단독수업(Track C):</strong> 도서관과 정보생활 성취기준과 도서관 교과 핵심역량만 지도안에 표출됩니다.</li>
          </ul>
        `,
      },
      step2_kdc_detail: {
        tag: '🏛️ 한국십진분류법(KDC) 추천 서가 안내',
        title: '본시 수업 연계 추천 학교도서관 KDC 서가',
        html: (() => {
          const kdcs = recommendKDC(STATE.subjectKey, area ? area.name : '', `${STATE.topic} ${STATE.knowledge.join(' ')}`);
          return `
            <p class="help-pop-lead">수업 주제와 관련하여 학교도서관에서 탐색하기 좋은 한국십진분류법(KDC) 서가 분류입니다.</p>
            <ul class="help-pop-list">
              ${kdcs.map((k, i) => `
                <li>
                  <strong>${i === 0 ? '★ 1순위 추천: ' : ''}KDC ${esc(k.code)} (${esc(k.name)})</strong><br>
                  <span style="font-size:13px;color:#475569">세부 분류: ${esc(k.sub)}</span>
                </li>
              `).join('')}
            </ul>
          `;
        })(),
      },
      step2_coop_binding: {
        tag: '📚 도서관 탐구활동 · 디지털 도구 연계 안내',
        title: '도서관 탐구활동 8종 및 협력수업 기대 효과',
        html: (() => {
          if (!CE) return '';
          const bound = CE.bindEntitiesForCurriculum(KB, STATE);
          const curPicrat = CE.PICRAT_MATRIX[STATE.picratCode] || bound.picratRecommendation;
          return `
            <div class="help-pop-section">
              <h4>① 학교도서관 탐구활동 8대 유형</h4>
              <ul class="help-pop-list">
                ${Object.values(CE.INFO_ACTIVITIES_8).map(a => `<li><strong>${a.icon} ${esc(a.label)}:</strong> ${esc(a.shortDesc)}</li>`).join('')}
              </ul>
            </div>
            <div class="help-pop-section">
              <h4>② 현재 선택된 도서관·디지털 도구 효과 ([${esc(curPicrat.code)}] ${esc(curPicrat.surfaceLabel)})</h4>
              <div class="help-pop-box">
                • <strong>추천 활용 도구:</strong> ${esc(curPicrat.toolExamples.join(', '))}<br>
                • <strong>교수·학습 효과:</strong> ${esc(curPicrat.pedagogicalEffect)}
              </div>
            </div>
            ${STATE.track === 'A' ? `
            <div class="help-pop-section">
              <h4>③ 교과×사서교사 협력수업 기대 효과</h4>
              <ul class="help-pop-list">
                <li><strong>교과교사:</strong> ${esc(bound.mutualBenefitSummary.forSubjectTeacher)}</li>
                <li><strong>사서교사:</strong> ${esc(bound.mutualBenefitSummary.forLibrarianTeacher)}</li>
                <li><strong>학생 배움:</strong> ${esc(bound.mutualBenefitSummary.forStudents)}</li>
              </ul>
            </div>` : ''}
          `;
        })(),
      },
      step2_topic_genre: {
        tag: '✍️ 수업 주제 및 읽기 자료 설정 안내',
        title: '오늘 수업 주제와 읽기 글의 종류 설정',
        html: `
          <ul class="help-pop-list">
            <li><strong>오늘 수업 주제:</strong> 선택한 성취기준에 맞춰 자동 입력되며, 선생님이 원하는 문구로 자유롭게 수정할 수 있습니다.</li>
            <li><strong>수업에 쓸 읽기 글의 종류:</strong> 설명글, 논설·토론글, 이야기(문학), 비교·대조글, 원인·결과글, 기사문 중 선택하면 4단계의 <strong>수업용 읽기 텍스트</strong>와 <strong>3단계 추천 독서 전략</strong>이 해당 글 갈래에 맞게 자동 구성됩니다.</li>
            <li><strong>⚙️ 세부 설정 열기:</strong> 선생님이 직접 준비한 지문 텍스트를 붙여넣거나 핵심 개념어·성취요소를 세부 조정하고 싶을 때만 펼쳐서 사용하세요.</li>
          </ul>
        `,
      },
      step3_inquiry_overview: {
        tag: 'STEP 3 · 개념기반 탐구 6단계 안내',
        title: '개념기반 탐구 6단계(관계 맺기 ~ 전이하기) 활용법',
        html: `
          <p class="help-pop-lead">개념기반 탐구학습의 6단계(<strong>관계 맺기 → 집중하기 → 조사하기 → 조직하기 → 일반화하기 → 전이하기</strong>) 중 오늘 수업에서 강조하고 싶은 단계를 누르면 간단한 설명과 해당 단계의 전략이 나타납니다.</p>
          <ul class="help-pop-list">
            <li>원하는 탐구 전략을 1~3개 고른 뒤 <strong>4단계(정보활용·독서 전략)</strong>로 넘어가 도서관·독서 전략과 함께 조합할 수 있습니다.</li>
            <li>개념기반 탐구 전략을 따로 쓰지 않을 경우 선택하지 않고 바로 4단계로 이동하셔도 됩니다.</li>
          </ul>
        `,
      },
      step3_overview: {
        tag: 'STEP 3 · 수업 전략 선택 가이드',
        title: '한 차시(40분)에 몇 개의 전략이 적당할까요?',
        html: `
          <div class="help-pop-highlight">
            한 수업에 너무 많은 활동지가 제시되지 않도록 <strong>2~3가지 전략 조합</strong>을 기본으로 권장하며, <strong>난이도가 있는 심화 전략은 1개만 단독 적용</strong>해도 훌륭한 한 차시 수업이 완성됩니다.
          </div>
          <ul class="help-pop-list" style="margin-top:10px">
            <li><strong>🎯 2단계 학년·교과·단원 맞춤형 추천 탭:</strong> 2단계에서 고른 학년·교과·성취기준에 가장 잘 어울리는 맞춤 전략 코스와 개별 추천 전략 TOP 6를 바로 적용할 수 있습니다.</li>
            <li><strong>🔥 고난도 심화 전략 1개 단독 코스:</strong> 믿을 만한 자료 확인하기, 여러 사례 조사하기, 역할 수행 과제, 질문 분류하기, 월드카페, 미니북 제작 등은 1개만 선택하면 활동지 1장으로 40분 수업 전체를 깊이 있게 운영합니다.</li>
            <li><strong>🎓 학년 적합성 자동 검증:</strong> 온톨로지에 정의된 대상 학년군(전학년 · 저 · 저·중 · 중·고 · 고)에 따라 현재 학년에 적합하지 않은 전략은 자동으로 잠금 표기됩니다.</li>
            <li>각 전략 카드의 <strong>[?]</strong> 버튼을 누르면 해당 전략의 <strong>진행 단계, 교사 발문 예시, 활동지 과제</strong>를 팝업으로 미리 확인할 수 있습니다.</li>
          </ul>
        `,
      },
      step3_coop_guide: {
        tag: '🤝 교사 간 협력수업 사전협의 가이드',
        title: '1수업 2교사 협력 형태(6종) 및 역할 분담 상세 안내',
        html: (() => {
          if (!CE) return '';
          return `
            <div class="help-pop-section">
              <h4>① 6가지 협력수업 형태별 교사 역할</h4>
              <ul class="help-pop-list">
                ${Object.values(CE.CO_TEACHING_APPROACHES).map(ap => `
                  <li style="margin-bottom:8px">
                    <strong>${ap.icon} ${esc(ap.label)} (교과 ${ap.defaultBalance.subject} : 사서 ${ap.defaultBalance.librarian})</strong> — ${esc(ap.summary)}<br>
                    <span style="font-size:12.5px;color:#334155">• 교과교사: ${esc(ap.subjectTeacherRole)} / • 사서교사: ${esc(ap.librarianTeacherRole)}</span>
                  </li>
                `).join('')}
              </ul>
            </div>
            <div class="help-pop-section">
              <h4>② 학생 심리적 위축 없는 맞춤형 배려 팁</h4>
              <div class="help-pop-box">기초학력·느린학습자 지원을 포함할 때 특정 학생만 따로 분리해 지도하면 위축될 수 있으므로, <strong>학급 2개 조 순환 수업이나 전체 모둠 순회 지도</strong> 속에서 자연스럽게 그림책·핵심 낱말 카드 등의 읽기 도움 자료를 제공하는 것을 권장합니다.</div>
            </div>
          `;
        })(),
      },
      step3_rec_tabs: {
        tag: '🎯 추천 전략 탭 활용 안내',
        title: '2단계 맞춤형 추천 탭 vs 범용 추천 코스 탭',
        html: `
          <ul class="help-pop-list">
            <li><strong>🎯 2단계 학년·교과·단원 맞춤형 추천 탭 (기본):</strong> 2단계에서 선택한 학년, 교과, 단원 영역, 성취기준, 과정·기능 동사를 실시간 분석하여 최적화된 <strong>맞춤 코스 4종(2~3종 표준 / 2종 핵심 / 1종 심화 단독 / 2종 독서·정보)</strong>과 <strong>개별 추천 전략 TOP 6</strong>를 제시합니다.</li>
            <li><strong>📦 범용 수업 모형별 추천 코스 탭:</strong> 교과와 무관하게 자주 쓰이는 10가지 대표 전략 조합(2~3종 조합 및 1종 심화 코스)을 한눈에 고를 수 있습니다.</li>
          </ul>
        `,
      },
      step3_step2_context: {
        tag: '📌 2단계 선택 연계 상세 정보',
        title: '현재 3단계 자동 추천에 반영된 2단계 교육과정 정보',
        html: (() => {
          const step2Rec = buildStep2TailoredRecommendations(KB, STATE);
          const cs = step2Rec.contextSummary;
          return `
            <ul class="help-pop-list">
              <li><strong>대상 학년:</strong> 초등 ${cs.grade}학년 (${cs.band}학년군)</li>
              <li><strong>교과 및 단원 영역:</strong> ${esc(cs.subjectLabel)} &gt; ${esc(cs.areaLabel)}</li>
              ${cs.subjStdCode ? `<li><strong>교과 성취기준:</strong> ${esc(cs.subjStdCode)} ${esc(cs.subjStdText)}</li>` : ''}
              ${cs.libStdCode && cs.track !== 'B' ? `<li><strong>도서관 성취기준:</strong> ${esc(cs.libStdCode)} ${esc(cs.libStdText)}</li>` : ''}
              <li><strong>적용된 과정·기능:</strong> ${esc(cs.skillsLabel)}</li>
              <li><strong>오늘 수업 주제:</strong> ${esc(cs.topic)}</li>
            </ul>
          `;
        })(),
      },
      step3_selected_tray: {
        tag: '📋 담긴 전략 흐름 및 활동지 연동 안내',
        title: '선택한 전략 개수만큼 맞춤형 활동지가 생성됩니다',
        html: `
          <ul class="help-pop-list">
            <li><strong>🎯 전략 1개 선택 (심화 1종 집중):</strong> 고난도 심화 전략 1개로 40분 수업 전체(탐색→분석→정리)를 깊이 있게 운영하며, <strong>학생 활동지 1장</strong>이 생성됩니다.</li>
            <li><strong>✨ 전략 2개 선택 (2종 균형 구성):</strong> 전반부 탐색·읽기(활동지 ①)와 후반부 구조화·성찰(활동지 ②)로 진행되며, <strong>학생 활동지 2장</strong>이 생성됩니다.</li>
            <li><strong>📚 전략 3개 선택 (3종 단계별 구성):</strong> 도입 탐색 → 전개 구조화 → 정리 일반화·성찰로 진행되며, <strong>학생 활동지 3장</strong>이 생성됩니다. (한 차시 최대 3개까지 선택 가능)</li>
          </ul>
        `,
      },
      step3_catalog: {
        tag: '🔎 전략 도감 직접 고르기 안내',
        title: '난이도·호흡 배지 및 전략 도감 활용법',
        html: `
          <ul class="help-pop-list">
            <li><strong>⭐ 2단계 학년·교과 맞춤 추천 필터:</strong> 현재 2단계에서 선택한 학년·교과·단원에 적합도가 높은 추천 전략들만 모아 보여줍니다.</li>
            <li><strong>🔥 심화 배지:</strong> 호흡이 길고 깊이 있는 전략입니다. 한 차시에 <strong>1개만 단독 적용</strong>하거나 가벼운 루틴과 2개 이내로 조합하는 것이 좋습니다.</li>
            <li><strong>📌 핵심 / 🌱 루틴 배지:</strong> 한 차시에 <strong>2~3개를 조합</strong>하여 단계별로 운영하기 좋은 전략입니다.</li>
            <li>각 카드의 <strong>[?]</strong> 버튼을 클릭하면 전략의 상세 설명, 수업 진행 단계, 교사 발문 예시를 팝업으로 확인할 수 있습니다.</li>
          </ul>
        `,
      },
      step4_verify: {
        tag: '⚠️ 교사 최종 검수 필수 안내',
        title: '수업 활용 전 교사 최종 확인 및 편집 안내',
        html: `
          <p class="help-pop-lead">본 시스템이 생성한 <strong>교과 내용 체계(핵심 아이디어·내용 요소·교과 핵심역량), 성취기준 코드 및 진술문, 수업용 읽기 텍스트 및 학생용 활동지</strong>는 온톨로지 기반 자동 매핑·생성 결과이므로 실제 교육과정 고시 원문이나 학교 현장 여건과 다를 수 있습니다.</p>
          <ul class="help-pop-list">
            <li>수업에 활용하시기 전 반드시 <strong>지도 교사(교과교사·사서교사)의 최종 확인</strong>을 거쳐 주시기 바랍니다.</li>
            <li>툴바의 <strong>[✏️ 문서 직접 편집]</strong>에 체크하면 화면의 지도안·읽기 텍스트·활동지 문구를 워드프로세서처럼 마우스로 클릭해 즉시 수정할 수 있습니다.</li>
            <li>학생용 활동지에는 학생의 자기주도적 사고를 위해 예시 답안이 일절 표시되지 않으며, A4 인쇄 시 필기 공간이 넉넉하게 유지됩니다.</li>
          </ul>
        `,
      },
      step4_text_length_guide: {
        tag: '📏 학년별(1~6학년) 적정 읽기 텍스트 분량 및 수준 기준표',
        title: '연령별·학년별 맞춤형 읽기 텍스트 글자 수 및 단락 설계 기준',
        html: (() => {
          const specs = (global.Generators && global.Generators.GRADE_TEXT_SPECS) || {};
          const curSt = CURRENT_TEXT && CURRENT_TEXT.stats;
          return `
            ${curSt ? `
            <div class="help-pop-highlight" style="margin-bottom:12px">
              📌 <strong>현재 생성된 ${STATE.grade}학년 텍스트 실측치:</strong>
              공백 포함 <strong>${curSt.charCountWithSpaces.toLocaleString()}자</strong> (공백 제외 ${curSt.charCountNoSpaces.toLocaleString()}자) ·
              <strong>${curSt.paragraphCount}단락 (${curSt.sentenceCount}문장)</strong> · 예상 읽기 시간 <strong>${esc(curSt.estimatedReadTime)}</strong>
            </div>` : ''}
            <table class="doc-table" style="font-size:12.5px">
              <thead>
                <tr>
                  <th style="width:14%">대상 학년</th>
                  <th style="width:26%">권장 글자 수 (공백 포함)</th>
                  <th style="width:22%">단락 · 문장 수</th>
                  <th>문장 호흡 및 발달 수준 특징</th>
                </tr>
              </thead>
              <tbody>
                ${Object.values(specs).map(sp => `
                  <tr style="${+sp.grade === +STATE.grade ? 'background:#eff6ff;font-weight:700' : ''}">
                    <th style="text-align:center">${sp.grade}학년 ${+sp.grade === +STATE.grade ? '★' : ''}</th>
                    <td>${sp.targetCharsMin.toLocaleString()} ~ ${sp.targetCharsMax.toLocaleString()}자</td>
                    <td>${esc(sp.paragraphCountLabel)}</td>
                    <td>${esc(sp.sentenceStyle)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <div class="help-pop-box" style="margin-top:10px">
              💡 <strong>저학년(1~2학년)</strong>은 짧은 단락과 큰 글씨·넓은 줄간격으로 읽기 부담을 낮추고, <strong>고학년(5~6학년)</strong>은 다각적 근거와 심층 개념이 담긴 5~6단락 장문으로 자동 생성됩니다.
            </div>
          `;
        })(),
      },
    };

    const item = HELP_CONTENT[key];
    if (item) {
      openContextHelpModal(item.tag, item.title, item.html);
    }
  }

  /* =====================================================================
   *  이벤트 리스너 바인딩
   * ===================================================================== */
  function bindEvents() {
    // 0) 전역 ? 도움말 팝업 버튼 이벤트 (카드 선택이나 라디오 변경이 실행되지 않도록 최우선 캡처)
    document.body.addEventListener('click', e => {
      const helpKeyBtn = e.target.closest('[data-help-key]');
      if (helpKeyBtn) {
        e.preventDefault();
        e.stopPropagation();
        showNamedHelpPopup(helpKeyBtn.getAttribute('data-help-key'));
        return;
      }
      const stratHelpBtn = e.target.closest('[data-strat-help]');
      if (stratHelpBtn) {
        e.preventDefault();
        e.stopPropagation();
        showStrategyHelpPopup(stratHelpBtn.getAttribute('data-strat-help'));
        return;
      }
      const pkgHelpBtn = e.target.closest('[data-pkg-help]');
      if (pkgHelpBtn) {
        e.preventDefault();
        e.stopPropagation();
        const pkgId = pkgHelpBtn.getAttribute('data-pkg-help');
        const step2Rec = buildStep2TailoredRecommendations(KB, STATE);
        const pkg = step2Rec.packages.find(x => x.id === pkgId);
        showPackageHelpPopup(pkg, true);
        return;
      }
      const presetHelpBtn = e.target.closest('[data-preset-help]');
      if (presetHelpBtn) {
        e.preventDefault();
        e.stopPropagation();
        const presetId = presetHelpBtn.getAttribute('data-preset-help');
        const p = STRATEGY_PRESETS.find(x => x.id === presetId);
        showPackageHelpPopup(p, false);
        return;
      }
      const stdHelpBtn = e.target.closest('[data-std-help]');
      if (stdHelpBtn) {
        e.preventDefault();
        e.stopPropagation();
        showStandardHelpPopup(stdHelpBtn.getAttribute('data-std-help'));
        return;
      }
    }, true);

    const closeHelpBtn = document.getElementById('btn-close-context-help');
    if (closeHelpBtn) closeHelpBtn.addEventListener('click', closeContextHelpModal);
    const okHelpBtn = document.getElementById('btn-ok-context-help');
    if (okHelpBtn) okHelpBtn.addEventListener('click', closeContextHelpModal);
    const helpModalEl = document.getElementById('context-help-modal');
    if (helpModalEl) {
      helpModalEl.addEventListener('click', e => {
        if (e.target === helpModalEl) closeContextHelpModal();
      });
    }

    // 홈 버튼 및 상단 브랜드 클릭 → 1단계 처음 화면으로 이동
    const goHomeBtn = document.getElementById('btn-go-home');
    if (goHomeBtn) {
      goHomeBtn.addEventListener('click', () => {
        goToStep(1, true);
        showToast('🏠 처음 화면(1단계 수업 형태 선택)으로 이동했습니다.');
      });
    }
    const brandHomeEl = document.getElementById('brand-home-trigger');
    if (brandHomeEl) {
      brandHomeEl.addEventListener('click', () => goToStep(1, true));
      brandHomeEl.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goToStep(1, true);
        }
      });
    }

    // 스텝 이동 버튼들 (상단 탭 + 하단 이전/다음 버튼)
    document.body.addEventListener('click', e => {
      const stepBtn = e.target.closest('[data-goto-step]');
      if (stepBtn) {
        goToStep(+stepBtn.getAttribute('data-goto-step'));
      }
    });

    const reopenGuideBtn = document.getElementById('btn-reopen-role-guide');
    if (reopenGuideBtn) {
      reopenGuideBtn.addEventListener('click', () => {
        showEntryRoleGuidePopup(getEntryCodeProfile());
      });
    }

    // 1) 원클릭 샘플 수업 클릭 → 즉시 Step 5 결과 화면으로 이동!
    document.getElementById('quick-sample-bar').addEventListener('click', e => {
      const btn = e.target.closest('[data-sample-id]');
      if (!btn) return;
      const sample = QUICK_SAMPLES.find(s => s.id === btn.getAttribute('data-sample-id'));
      if (!sample) return;
      Object.assign(STATE, {
        unitTitle: '', factualQ: '', conceptualQ: '', debatableQ: '', generalization: '',
        customText: '', customTextTitle: '', teacherVerified: false,
        aiReadingText: null, aiLessonPlan: null, activeCourseId: '',
        scheduleModel: 'fixed_40', selectedInquiryStrategies: [], selectedStrategies: [],
        selectedLibraryBooks: [],
        genres: ['expository'],
      }, JSON.parse(JSON.stringify(sample.state)));
      normalizeState(false);
      refreshUI();
      goToStep(5, true);
      showToast(`⚡ 「${sample.title}」 완성본이 생성되었습니다!`);
    });

    // 2) Step 1: 트랙 카드 클릭 → 선택 후 Step 2로 부드럽게 이동
    document.querySelectorAll('.track-card').forEach(card => {
      card.addEventListener('click', () => {
        STATE.track = card.getAttribute('data-track');
        STATE.topic = '';
        STATE.concept1 = '';
        STATE.concept2 = '';
        normalizeState(true);
        refreshUI();
        goToStep(2);
      });
    });

    document.querySelectorAll('[name="inquiryMode"]').forEach(r => {
      r.addEventListener('change', e => {
        STATE.inquiryMode = e.target.value;
        regenerateAll();
      });
    });

    // 3) 학년 선택
    document.querySelectorAll('.grade-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextGrade = +btn.getAttribute('data-grade');
        if (nextGrade === +STATE.grade) {
          if (!HAS_SELECTED_GRADE_SUBJECT) {
            HAS_SELECTED_GRADE_SUBJECT = true;
            updateStepperSummary();
          }
          return;
        }
        if (!confirmDiscardCustomTextIfNeeded('학년을')) return;
        HAS_SELECTED_GRADE_SUBJECT = true;
        STATE.grade = nextGrade;
        if (STATE.worksheetOptions) STATE.worksheetOptions._userPickedFont = false;
        if (STATE.grade <= 2 && !['korean', 'math', 'integrated'].includes(STATE.subjectKey)) {
          STATE.subjectKey = 'integrated';
          STATE.areaId = '';
          STATE.topic = '';
        } else if (STATE.grade >= 3 && STATE.subjectKey === 'integrated') {
          STATE.subjectKey = 'social';
          STATE.areaId = '';
          STATE.topic = '';
        } else if (STATE.grade <= 4 && STATE.subjectKey === 'practical') {
          STATE.subjectKey = 'science';
          STATE.areaId = '';
          STATE.topic = '';
        }
        STATE.subjStdCode = '';
        STATE.concept1 = '';
        STATE.concept2 = '';
        saveLastPrefs();
        normalizeState(true);
        refreshUI();
      });
    });

    // 4) 교과 선택
    document.getElementById('subject-grid').addEventListener('click', e => {
      const btn = e.target.closest('[data-subj-key]');
      if (!btn) return;
      const newKey = btn.getAttribute('data-subj-key');
      if (newKey !== STATE.subjectKey && !confirmDiscardCustomTextIfNeeded('교과를')) return;
      HAS_SELECTED_GRADE_SUBJECT = true;
      const targetSubj = KB.subjectByKey[newKey];
      if (targetSubj && !targetSubj.grades.includes(+STATE.grade)) {
        STATE.grade = targetSubj.grades[0];
        if (STATE.worksheetOptions) STATE.worksheetOptions._userPickedFont = false;
        showToast(`📌 『${targetSubj.short}』 교과 편제에 맞추어 ${STATE.grade}학년으로 자동 전환되었습니다.`);
      }
      STATE.subjectKey = newKey;
      STATE.areaId = '';
      STATE.subjStdCode = '';
      STATE.topic = '';
      STATE.concept1 = '';
      STATE.concept2 = '';
      STATE.selectedLibraryBooks = [];
      saveLastPrefs();
      normalizeState(true);
      refreshUI();
    });

    // 5) 영역 선택
    document.getElementById('area-select').addEventListener('change', e => {
      if (!confirmDiscardCustomTextIfNeeded('단원 영역을')) {
        e.target.value = STATE.areaId;
        return;
      }
      STATE.areaId = e.target.value;
      STATE.knowledge = [];
      STATE.skills = [];
      STATE.subjStdCode = '';
      STATE.topic = '';
      STATE.concept1 = '';
      STATE.concept2 = '';
      STATE.selectedLibraryBooks = [];
      normalizeState(true);
      refreshUI();
    });

    // 6) 지식·이해 / 과정·기능 칩 (교사가 직접 입력한 주제는 덮어쓰지 않음)
    document.getElementById('knowledge-chips').addEventListener('click', e => {
      const btn = e.target.closest('[data-k]');
      if (!btn) return;
      const k = btn.getAttribute('data-k');
      if (STATE.knowledge.includes(k)) {
        if (STATE.knowledge.length > 1) STATE.knowledge = STATE.knowledge.filter(x => x !== k);
      } else {
        STATE.knowledge.push(k);
      }
      STATE.unitTitle = '';
      STATE.aiReadingText = null;
      STATE.aiLessonPlan = null;
      const fK = suggestConceptualFrame(KB, { ...STATE, concept1: '', concept2: '' });
      STATE.concept1 = fK.concept1;
      STATE.concept2 = fK.concept2;
      renderCurriculumControls();
      renderStrategyBank();
      regenerateAll();
    });

    document.getElementById('skill-chips').addEventListener('click', e => {
      const btn = e.target.closest('[data-s]');
      if (!btn) return;
      const s = btn.getAttribute('data-s');
      if (STATE.skills.includes(s)) {
        if (STATE.skills.length > 1) STATE.skills = STATE.skills.filter(x => x !== s);
      } else {
        STATE.skills.push(s);
      }
      renderCurriculumControls();
      renderStrategyBank();
      regenerateAll();
    });

    // 7-1) 교과 성취기준 선택 (코드 순서·추천 배지 고정, 교사 주제 입력 보존)
    const subjStdListEl = document.getElementById('subject-std-list');
    if (subjStdListEl) {
      subjStdListEl.addEventListener('change', e => {
        if (e.target.name === 'subjStd') {
          STATE.subjStdCode = e.target.value;
          STATE.unitTitle = '';
          STATE.aiReadingText = null;
          STATE.aiLessonPlan = null;
          const subj = KB.subjectByKey[STATE.subjectKey] || KB.subjects[0];
          const area = subj ? (subj.areas.find(a => a.id === STATE.areaId) || subj.areas[0]) : null;
          const recSubjStds = recommendSubjectStandards(KB, STATE.grade, subj, area, STATE.topic, STATE.knowledge, STATE.skills);
          const picked = recSubjStds.find(s => s.code === STATE.subjStdCode);
          if (picked) {
            if (picked.linkedKnowledge && picked.linkedKnowledge.length) {
              STATE.knowledge = [...picked.linkedKnowledge];
            }
            if (STATE.track === 'A') {
              const recLib = recommendLibraryStandards(KB, STATE.grade, subj, area, STATE.topic, STATE.skills);
              const bestLib = recLib.find(s => s.isRecommended) || recLib[0];
              if (bestLib) STATE.libStdCode = bestLib.code;
            }
          }
          const fSubj = suggestConceptualFrame(KB, { ...STATE, concept1: '', concept2: '' });
          STATE.concept1 = fSubj.concept1;
          STATE.concept2 = fSubj.concept2;
          renderCurriculumControls();
          renderStrategyBank();
          regenerateAll();
        }
      });
    }

    // 7-2) 2022 도서관과 정보생활 성취기준 선택 (교사 주제 입력 보존)
    document.getElementById('library-std-list').addEventListener('change', e => {
      if (e.target.name === 'libStd') {
        STATE.libStdCode = e.target.value;
        STATE.unitTitle = '';
        STATE.aiReadingText = null;
        STATE.aiLessonPlan = null;
        if (STATE.track === 'C') {
          const fLib = suggestConceptualFrame(KB, { ...STATE, concept1: '', concept2: '' });
          STATE.concept1 = fLib.concept1;
          STATE.concept2 = fLib.concept2;
        }
        renderCurriculumControls();
        renderStrategyBank();
        regenerateAll();
      }
    });

    // 8) 주제·핵심 개념·다중 글 종류·직접 입력 텍스트
    let prevTopicVal = STATE.topic;
    const bindInput = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', e => {
        if (key === 'topic' && STATE.customText && STATE.customText.trim() && e.target.value !== prevTopicVal) {
          if (!confirmDiscardCustomTextIfNeeded('수업 주제를')) {
            e.target.value = prevTopicVal;
            return;
          }
        }
        STATE[key] = e.target.value;
        if (key === 'topic') {
          prevTopicVal = e.target.value;
          STATE.unitTitle = '';
          STATE.selectedLibraryBooks = [];
          STATE.aiReadingText = null;
          STATE.aiLessonPlan = null;
          renderCurriculumControls();
          renderAreaSwitchSuggestion();
          renderLibraryCatalogMatches();
        }
        regenerateAll();
      });
    };
    bindInput('input-topic', 'topic');
    bindInput('input-concept1', 'concept1');
    bindInput('input-concept2', 'concept2');
    bindInput('input-custom-text', 'customText');

    // Prompt 6-1: 성취기준 전체 영역 검색 및 영역 전환 제안 이벤트
    const stdSearchInput = document.getElementById('subj-std-search');
    const stdSearchClearBtn = document.getElementById('btn-clear-subj-std-search');
    const stdSearchResEl = document.getElementById('subj-std-search-results');
    if (stdSearchInput) {
      stdSearchInput.addEventListener('input', e => {
        renderSubjStdSearchResults(e.target.value);
      });
    }
    if (stdSearchClearBtn) {
      stdSearchClearBtn.addEventListener('click', () => {
        if (stdSearchInput) stdSearchInput.value = '';
        renderSubjStdSearchResults('');
      });
    }
    if (stdSearchResEl) {
      stdSearchResEl.addEventListener('click', e => {
        const item = e.target.closest('[data-pick-std-code]');
        if (!item) return;
        const code = item.getAttribute('data-pick-std-code');
        const areaId = item.getAttribute('data-pick-area-id');
        if (areaId) STATE.areaId = areaId;
        if (code) STATE.subjStdCode = code;
        STATE.knowledge = [];
        STATE.skills = [];
        STATE.concept1 = '';
        STATE.concept2 = '';
        if (stdSearchInput) stdSearchInput.value = '';
        renderSubjStdSearchResults('');
        normalizeState(false);
        refreshUI();
        showToast(`✅ 성취기준 ${code} 및 해당 영역이 선택되었습니다.`);
      });
    }
    document.body.addEventListener('click', e => {
      const sugBtn = e.target.closest('.btn-apply-area-suggest');
      if (!sugBtn) return;
      const newAreaId = sugBtn.getAttribute('data-suggest-area-id');
      const sugCode = sugBtn.getAttribute('data-suggest-std-code');
      if (!newAreaId) return;
      STATE.areaId = newAreaId;
      STATE.knowledge = [];
      STATE.skills = [];
      STATE.subjStdCode = sugCode || '';
      STATE.concept1 = '';
      STATE.concept2 = '';
      normalizeState(false);
      refreshUI();
      showToast('📂 제안된 단원 영역과 성취기준으로 변경했습니다.');
    });

    // Prompt 6-3 + 계정 연동: 학교도서관 장서 CSV 업로드(교체) · 열 연결 · 동기화 · 삭제
    const persistCurrentLibraryCatalog = async (toastPrefix) => {
      if (!global.LibraryCatalog || !Auth || typeof Auth.saveMemberHoldings !== 'function') return;
      const compact = global.LibraryCatalog.exportCompactRecord();
      const user = Auth.getCurrentUser();
      const isMember = Boolean(user && !user.isGuest);

      HOLDINGS_SYNC_UI.busy = true;
      HOLDINGS_SYNC_UI.pendingPrompt = null;
      HOLDINGS_SYNC_UI.progressText = isMember ? '장서를 내 계정에 저장하는 중...' : '이 기기에 저장하는 중...';
      global.LibraryCatalog.setSyncMeta({ syncStatus: 'syncing', syncError: '' });
      renderLibraryCatalogMatches();

      const res = await Auth.saveMemberHoldings(compact, (done, total) => {
        HOLDINGS_SYNC_UI.progressText = `계정에 저장 중... (${done}/${total} 조각)`;
        renderLibraryCatalogMatches();
      });

      HOLDINGS_SYNC_UI.busy = false;
      HOLDINGS_SYNC_UI.progressText = '';
      global.LibraryCatalog.setSyncMeta({
        syncStatus: res.syncStatus,
        syncError: res.syncError || '',
        uploadedAt: res.record.uploadedAt,
        uploadedAtMs: res.record.uploadedAtMs,
        fingerprint: res.record.fingerprint,
      });
      renderLibraryCatalogMatches();
      regenerateAll();

      if (res.syncStatus === 'synced') {
        showToast(`☁️ ${toastPrefix || '장서'} ${compact.totalBooks.toLocaleString()}권이 내 계정에 저장되었습니다 (다른 컴퓨터에서도 자동 연동).`);
      } else if (res.syncStatus === 'failed') {
        showToast(`⚠️ ${res.syncError || '이 기기에만 저장되었습니다.'}`);
      } else {
        showToast(`💻 ${toastPrefix || '장서'} ${compact.totalBooks.toLocaleString()}권을 이 기기에 저장했습니다. (로그인 시 다른 컴퓨터에서도 사용 가능)`);
      }
    };

    const handleLibFileLoad = async file => {
      if (!file || !global.LibraryCatalog) return;
      try {
        const info = await global.LibraryCatalog.loadFromFile(file);
        STATE.selectedLibraryBooks = [];
        renderLibraryCatalogMatches();
        regenerateAll();
        await persistCurrentLibraryCatalog(`장서(${info.encoding})`);
      } catch (err) {
        HOLDINGS_SYNC_UI.busy = false;
        HOLDINGS_SYNC_UI.progressText = '';
        showToast(`⚠️ CSV 파일을 읽지 못했습니다: ${err.message || err}`);
      }
    };
    const handleLibMappingChange = async e => {
      const sel = e.target.closest('.lib-map-select');
      if (!sel || !global.LibraryCatalog) return;
      const key = sel.getAttribute('data-map-key');
      const colIdx = parseInt(sel.value, 10);
      global.LibraryCatalog.updateMapping({ [key]: isNaN(colIdx) ? -1 : colIdx });
      STATE.selectedLibraryBooks = [];
      renderLibraryCatalogMatches();
      regenerateAll();
      await persistCurrentLibraryCatalog('열 연결 수정 장서');
    };
    const handleLibBookCheck = (e, customQuery) => {
      const chk = e.target.closest('.chk-lib-book');
      if (!chk || !global.LibraryCatalog) return;
      const bookId = chk.getAttribute('data-lib-book-id');
      const subj = KB && KB.subjectByKey ? KB.subjectByKey[STATE.subjectKey] : null;
      const area = subj ? (subj.areas.find(a => a.id === STATE.areaId) || subj.areas[0]) : null;
      const qStr = (customQuery !== undefined && String(customQuery).trim())
        ? String(customQuery).trim()
        : (STATE.topic || (STATE.knowledge && STATE.knowledge[0]) || '');
      const res = global.LibraryCatalog.searchMatchingBooks(
        qStr, STATE.subjectKey, area ? area.name : '', customQuery ? [] : (STATE.knowledge || []), 10
      );
      const found = res.matches.find(b => b.id === bookId);
      const cur = Array.isArray(STATE.selectedLibraryBooks) ? [...STATE.selectedLibraryBooks] : [];
      if (chk.checked && found) {
        if (!cur.some(b => b.id === found.id)) cur.push(found);
        STATE.selectedLibraryBooks = cur;
        showToast(`📚 「${found.title}」이(가) 지도안·활동지에 반영되었습니다.`);
      } else {
        STATE.selectedLibraryBooks = cur.filter(b => b.id !== bookId);
      }
      renderLibraryCatalogMatches();
      regenerateAll();
    };
    const executeLibDelete = async scope => {
      if (!global.LibraryCatalog) return;
      const msg = scope === 'both'
        ? '이 기기와 내 계정(클라우드)에 저장된 학교도서관 장서 목록을 모두 지울까요?\n(다른 컴퓨터에서도 사라집니다.)'
        : '이 기기에 저장된 학교도서관 장서 목록을 지울까요?';
      if (!global.confirm(msg)) return;
      HOLDINGS_SYNC_UI.busy = true;
      HOLDINGS_SYNC_UI.pendingPrompt = null;
      HOLDINGS_SYNC_UI.progressText = scope === 'both' ? '이 기기와 계정에서 장서를 지우는 중...' : '이 기기에서 장서를 지우는 중...';
      renderLibraryCatalogMatches();
      const delRes = (Auth && Auth.deleteMemberHoldings) ? await Auth.deleteMemberHoldings(scope) : { ok: true };
      HOLDINGS_SYNC_UI.busy = false;
      HOLDINGS_SYNC_UI.progressText = '';
      global.LibraryCatalog.clearCatalog();
      STATE.selectedLibraryBooks = [];
      const f1 = document.getElementById('lib-catalog-file-input');
      const f2 = document.getElementById('modal-lib-catalog-file-input');
      if (f1) f1.value = '';
      if (f2) f2.value = '';
      renderLibraryCatalogMatches();
      regenerateAll();
      if (scope === 'both' && delRes && !delRes.ok) {
        showToast(`⚠️ 이 기기에서는 지웠지만 계정 삭제에 실패했습니다: ${delRes.error || ''}`);
      } else {
        showToast(scope === 'both' ? '🗑️ 이 기기와 계정에서 장서 목록을 모두 지웠습니다.' : '🗑️ 이 기기에서 장서 목록을 지웠습니다.');
      }
    };
    const handleLibClear = async () => {
      if (!global.LibraryCatalog) return;
      const user = Auth && Auth.getCurrentUser ? Auth.getCurrentUser() : null;
      const isMember = Boolean(user && !user.isGuest);
      if (!isMember) {
        await executeLibDelete('local');
        return;
      }
      // 로그인 회원은 이 기기만 / 계정 포함 모두 지우기 선택 UI 표시
      HOLDINGS_SYNC_UI.pendingPrompt = { type: 'delete_choice' };
      renderLibraryCatalogMatches();
    };

    ['lib-catalog-file-input', 'modal-lib-catalog-file-input'].forEach(id => {
      const inp = document.getElementById(id);
      if (inp) {
        inp.addEventListener('change', e => {
          const f = e.target.files && e.target.files[0];
          if (f) handleLibFileLoad(f);
          e.target.value = '';
        });
      }
    });
    ['lib-catalog-mapping-box', 'modal-lib-catalog-mapping-box'].forEach(id => {
      const box = document.getElementById(id);
      if (box) box.addEventListener('change', handleLibMappingChange);
    });
    const libMatchesBox = document.getElementById('lib-catalog-matches-box');
    if (libMatchesBox) libMatchesBox.addEventListener('change', e => handleLibBookCheck(e, undefined));
    const modalLibMatchesBox = document.getElementById('modal-lib-catalog-matches-box');
    if (modalLibMatchesBox) {
      modalLibMatchesBox.addEventListener('change', e => {
        const mq = document.getElementById('modal-lib-catalog-query');
        handleLibBookCheck(e, mq ? mq.value : undefined);
      });
    }
    const modalLibQueryInput = document.getElementById('modal-lib-catalog-query');
    if (modalLibQueryInput) {
      modalLibQueryInput.addEventListener('input', e => {
        renderLibraryCatalogInto('modal-', e.target.value);
      });
    }
    ['btn-clear-lib-catalog', 'btn-modal-clear-lib-catalog'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', handleLibClear);
    });
    const resyncLibBtn = document.getElementById('btn-modal-resync-lib-catalog');
    if (resyncLibBtn) {
      resyncLibBtn.addEventListener('click', () => syncHoldingsForSession({ silent: false }));
    }

    // 장서 동기화 액션 버튼 (계정 저장 · 충돌 선택 · 삭제 범위 선택 · 재동기화)
    document.body.addEventListener('click', async e => {
      const actBtn = e.target.closest('[data-lib-sync-action]');
      if (!actBtn) return;
      const action = actBtn.getAttribute('data-lib-sync-action');
      if (action === 'dismiss_prompt') {
        HOLDINGS_SYNC_UI.pendingPrompt = null;
        renderLibraryCatalogMatches();
      } else if (action === 'upload_local' || action === 'use_local' || action === 'retry_sync') {
        await persistCurrentLibraryCatalog('장서');
      } else if (action === 'use_remote') {
        const user = Auth && Auth.getCurrentUser ? Auth.getCurrentUser() : null;
        const p = HOLDINGS_SYNC_UI.pendingPrompt;
        if (!user || user.isGuest || !p || !p.remoteMeta) return;
        HOLDINGS_SYNC_UI.busy = true;
        HOLDINGS_SYNC_UI.progressText = '계정 장서를 불러오는 중...';
        renderLibraryCatalogMatches();
        try {
          const downloaded = await Auth.downloadRemoteHoldings(user.userId, p.remoteMeta, (done, total) => {
            HOLDINGS_SYNC_UI.progressText = `계정 장서를 불러오는 중... (${done}/${total} 조각)`;
            renderLibraryCatalogMatches();
          });
          if (downloaded) {
            await Auth.saveLocalHoldings(downloaded, user);
            global.LibraryCatalog.loadFromCompactRecord(downloaded, { syncStatus: 'synced', syncError: '' });
            STATE.selectedLibraryBooks = [];
            HOLDINGS_SYNC_UI.pendingPrompt = null;
            showToast(`☁️ 장서 ${downloaded.totalBooks.toLocaleString()}권을 불러왔습니다 (올린 날: ${downloaded.uploadedAt || '기록 없음'})`);
          }
        } catch (err) {
          global.LibraryCatalog.setSyncMeta({ syncStatus: 'failed', syncError: (err && err.message) || '불러오기 실패' });
          showToast(`⚠️ 계정 장서를 불러오지 못했습니다: ${(err && err.message) || ''}`);
        } finally {
          HOLDINGS_SYNC_UI.busy = false;
          HOLDINGS_SYNC_UI.progressText = '';
          renderLibraryCatalogMatches();
          regenerateAll();
        }
      } else if (action === 'delete_local') {
        await executeLibDelete('local');
      } else if (action === 'delete_both') {
        await executeLibDelete('both');
      }
    });

    // 오프라인 복구 시 자동 재동기화
    global.addEventListener('online', async () => {
      const user = Auth && Auth.getCurrentUser ? Auth.getCurrentUser() : null;
      if (!user || user.isGuest || !global.LibraryCatalog) return;
      const sum = global.LibraryCatalog.getSummary();
      if (sum.loaded && sum.syncStatus === 'failed') {
        await persistCurrentLibraryCatalog('오프라인 복구 장서');
      } else {
        await syncHoldingsForSession({ silent: true });
      }
    });

    // 2단계 핵심역량 팝업 내부: 관리자 전용 인라인 편집기 이벤트
    let compEditorDraft = [];
    let compEditorTargetKey = '';
    const renderCompEditorIntoModal = () => {
      const box = document.getElementById('comp-popup-content');
      if (!box) return;
      const isOverridden = Boolean(COMPETENCY_OVERRIDES && COMPETENCY_OVERRIDES[compEditorTargetKey]);
      box.innerHTML = `
        <div class="comp-editor-list">
          ${compEditorDraft.length ? compEditorDraft.map((item, idx) => `
            <div class="comp-editor-row" data-comp-idx="${idx}">
              <div class="comp-editor-row-head">
                <strong style="font-size:12.5px;color:#4053df">역량 ${idx + 1}</strong>
                <div class="comp-editor-row-btns">
                  <button type="button" class="btn-secondary btn-xs" data-comp-act="up" data-comp-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>▲</button>
                  <button type="button" class="btn-secondary btn-xs" data-comp-act="down" data-comp-idx="${idx}" ${idx === compEditorDraft.length - 1 ? 'disabled' : ''}>▼</button>
                  <button type="button" class="btn-secondary btn-xs" style="color:#b91c1c" data-comp-act="del" data-comp-idx="${idx}">삭제</button>
                </div>
              </div>
              <input type="text" class="text-input comp-edit-name" data-comp-idx="${idx}" value="${esc(item.name || '')}" placeholder="핵심역량 이름 (필수)">
              <textarea class="textarea-input comp-edit-desc" data-comp-idx="${idx}" rows="2" placeholder="역량 설명 (선택)">${esc(item.desc || '')}</textarea>
            </div>
          `).join('') : '<div class="comp-empty-notice">등록된 역량이 없습니다. 아래 [+ 역량 추가]를 눌러 입력하세요.</div>'}
        </div>
        <div class="comp-editor-actions">
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn-secondary btn-xs" data-comp-act="add">+ 역량 추가</button>
            <button type="button" class="btn-secondary btn-xs" style="color:#b45309;border-color:#fde68a" data-comp-act="reset" ${!isOverridden ? 'title="현재 TTL 기본값입니다"' : ''}>🔄 원래대로 (TTL 기본값)</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn-secondary btn-xs" data-comp-act="cancel">취소</button>
            <button type="button" class="btn-primary btn-xs" data-comp-act="save">💾 저장 (전체 이용자 적용)</button>
          </div>
        </div>
      `;
    };
    const syncCompDraftFromInputs = () => {
      document.querySelectorAll('#comp-popup-content .comp-edit-name').forEach(inp => {
        const idx = +inp.getAttribute('data-comp-idx');
        if (compEditorDraft[idx]) compEditorDraft[idx].name = inp.value;
      });
      document.querySelectorAll('#comp-popup-content .comp-edit-desc').forEach(ta => {
        const idx = +ta.getAttribute('data-comp-idx');
        if (compEditorDraft[idx]) compEditorDraft[idx].desc = ta.value;
      });
    };
    document.body.addEventListener('click', async e => {
      const openEdBtn = e.target.closest('#btn-open-comp-editor');
      if (openEdBtn) {
        if (!Auth || !Auth.isAdminAuthenticated || !Auth.isAdminAuthenticated()) {
          showToast('⚠️ 관리자 인증이 필요합니다.');
          return;
        }
        compEditorTargetKey = openEdBtn.getAttribute('data-comp-key') || STATE.subjectKey;
        const curList = compEditorTargetKey === 'library'
          ? (KB && KB.library ? KB.library.competencies : [])
          : ((KB && KB.subjectByKey && KB.subjectByKey[compEditorTargetKey]) ? KB.subjectByKey[compEditorTargetKey].competencies : []);
        compEditorDraft = normalizeCompetencies(curList).map(c => ({ ...c }));
        openEdBtn.style.display = 'none';
        renderCompEditorIntoModal();
        return;
      }
      const actBtn = e.target.closest('[data-comp-act]');
      if (!actBtn) return;
      const act = actBtn.getAttribute('data-comp-act');
      const idx = +(actBtn.getAttribute('data-comp-idx') || 0);
      syncCompDraftFromInputs();

      if (act === 'up' && idx > 0) {
        const tmp = compEditorDraft[idx - 1];
        compEditorDraft[idx - 1] = compEditorDraft[idx];
        compEditorDraft[idx] = tmp;
        renderCompEditorIntoModal();
      } else if (act === 'down' && idx < compEditorDraft.length - 1) {
        const tmp = compEditorDraft[idx + 1];
        compEditorDraft[idx + 1] = compEditorDraft[idx];
        compEditorDraft[idx] = tmp;
        renderCompEditorIntoModal();
      } else if (act === 'del') {
        compEditorDraft.splice(idx, 1);
        renderCompEditorIntoModal();
      } else if (act === 'add') {
        compEditorDraft.push({ name: '', desc: '' });
        renderCompEditorIntoModal();
      } else if (act === 'cancel') {
        showNamedHelpPopup('step2_core_idea');
      } else if (act === 'save') {
        const cleaned = normalizeCompetencies(compEditorDraft);
        if (!cleaned.length) {
          showToast('⚠️ 최소 1개 이상의 역량 이름을 입력해 주세요.');
          return;
        }
        try {
          const res = await Auth.saveCompetencyOverride(compEditorTargetKey, cleaned);
          const nextMap = Auth.getLocalCompetencyOverrides();
          applyCompetencyOverridesToKB(nextMap);
          regenerateAll();
          showNamedHelpPopup('step2_core_idea');
          showToast(res.syncedToCloud
            ? '☁️ 핵심역량 수정값이 저장되어 전체 이용자 지도안에 반영되었습니다.'
            : `💻 핵심역량 수정값이 이 기기에 저장되었습니다.${res.error ? ` (${res.error})` : ''}`);
        } catch (err) {
          showToast(`⚠️ 저장 실패: ${(err && err.message) || err}`);
        }
      } else if (act === 'reset') {
        if (!global.confirm('이 교과의 핵심역량을 TTL 원래 기본값으로 되돌릴까요?')) return;
        try {
          const res = await Auth.resetCompetencyOverride(compEditorTargetKey);
          const nextMap = Auth.getLocalCompetencyOverrides();
          applyCompetencyOverridesToKB(nextMap);
          regenerateAll();
          showNamedHelpPopup('step2_core_idea');
          showToast(res.syncedToCloud
            ? '🔄 TTL 기본 핵심역량으로 복원되었습니다.'
            : '🔄 이 기기에서 TTL 기본 핵심역량으로 복원되었습니다.');
        } catch (err) {
          showToast(`⚠️ 복원 실패: ${(err && err.message) || err}`);
        }
      }
    });

    // 상단 헤더 & 5단계 툴바 → 학교도서관 장서 연결 모달 열기/닫기
    const libCatModal = document.getElementById('lib-catalog-modal');
    const openLibCatalogModal = () => {
      if (!libCatModal) return;
      renderLibraryCatalogMatches();
      libCatModal.classList.add('open');
      // 장서 화면을 열 때 로그인 회원이면 서버 동기화 확인
      const u = Auth && Auth.getCurrentUser ? Auth.getCurrentUser() : null;
      if (u && !u.isGuest && !HOLDINGS_SYNC_UI.busy) {
        syncHoldingsForSession({ silent: false });
      }
    };
    const headerLibBtn = document.getElementById('btn-open-lib-catalog-modal');
    if (headerLibBtn) headerLibBtn.addEventListener('click', openLibCatalogModal);
    ['btn-home-open-lib-catalog', 'btn-home-lib-strip'].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.addEventListener('click', openLibCatalogModal);
    });
    const sidebarEl = document.getElementById('app-sidebar');
    const sidebarBg = document.getElementById('sidebar-backdrop');
    const toggleSidebar = forceOpen => {
      if (!sidebarEl) return;
      const next = typeof forceOpen === 'boolean' ? forceOpen : !sidebarEl.classList.contains('open');
      sidebarEl.classList.toggle('open', next);
      if (sidebarBg) sidebarBg.classList.toggle('open', next);
    };
    const btnToggleSb = document.getElementById('btn-toggle-sidebar');
    const btnCloseSb = document.getElementById('btn-close-sidebar');
    if (btnToggleSb) btnToggleSb.addEventListener('click', () => toggleSidebar(true));
    if (btnCloseSb) btnCloseSb.addEventListener('click', () => toggleSidebar(false));
    if (sidebarBg) sidebarBg.addEventListener('click', () => toggleSidebar(false));
    const btnSbGuide = document.getElementById('btn-sidebar-guide');
    if (btnSbGuide) {
      btnSbGuide.addEventListener('click', () => {
        toggleSidebar(false);
        const gm = document.getElementById('guide-modal');
        if (gm) gm.classList.add('open');
      });
    }
    if (sidebarEl) {
      sidebarEl.addEventListener('click', e => {
        if (e.target.closest('#btn-open-lib-catalog-modal, #btn-header-coop-schedule')) {
          toggleSidebar(false);
        }
      });
    }
    const step5LibBtn = document.getElementById('btn-step5-open-lib-catalog');
    if (step5LibBtn) step5LibBtn.addEventListener('click', openLibCatalogModal);
    document.body.addEventListener('click', e => {
      if (e.target.closest('.btn-plan-edit-lib-books')) openLibCatalogModal();
    });
    const closeLibCatBtn = document.getElementById('btn-close-lib-catalog-modal');
    if (closeLibCatBtn && libCatModal) closeLibCatBtn.onclick = () => libCatModal.classList.remove('open');
    const okLibCatBtn = document.getElementById('btn-ok-lib-catalog-modal');
    if (okLibCatBtn && libCatModal) okLibCatBtn.onclick = () => libCatModal.classList.remove('open');

    // Prompt 6-8: Step 1 최근 수업 열기 · 복제 · 모두 지우기
    const recentListEl = document.getElementById('recent-lessons-list');
    if (recentListEl) {
      recentListEl.addEventListener('click', e => {
        const openBtn = e.target.closest('[data-recent-open]');
        const cloneBtn = e.target.closest('[data-recent-clone]');
        const list = getRecentLessons();
        if (openBtn) {
          const item = list[+openBtn.getAttribute('data-recent-open')];
          if (item) openSavedStateSafely(item.state, false, item.topic);
        } else if (cloneBtn) {
          const item = list[+cloneBtn.getAttribute('data-recent-clone')];
          if (item) openSavedStateSafely(item.state, true, item.topic);
        }
      });
    }
    const clearRecentBtn = document.getElementById('btn-clear-recent-lessons');
    if (clearRecentBtn) {
      clearRecentBtn.addEventListener('click', () => {
        if (!global.confirm('이 기기에 저장된 최근 수업 기록과 마지막 선택 기록을 모두 지우시겠습니까?')) return;
        recentLessonsMem = [];
        safeStorageRemove(RECENT_LESSONS_KEY);
        safeStorageRemove(LAST_PREFS_KEY);
        renderRecentLessonsBox();
        showToast('🗑️ 이 기기의 최근 수업 기록을 모두 지웠습니다.');
      });
    }

    // Prompt 6-6: 검토 상태 배지 클릭 시 근거 문서·확인 날짜 팝업
    document.body.addEventListener('click', e => {
      const badge = e.target.closest('.review-badge-chip');
      if (!badge) return;
      e.preventDefault();
      e.stopPropagation();
      openReviewBadgeModal(
        badge.getAttribute('data-review-status'),
        badge.getAttribute('data-review-source'),
        badge.getAttribute('data-review-at')
      );
    });
    const revModal = document.getElementById('review-badge-modal');
    const closeRevBtn = document.getElementById('btn-close-review-badge');
    const okRevBtn = document.getElementById('btn-ok-review-badge');
    if (closeRevBtn && revModal) closeRevBtn.onclick = () => revModal.classList.remove('open');
    if (okRevBtn && revModal) okRevBtn.onclick = () => revModal.classList.remove('open');

    // 추천 주제 채우기 버튼 (교사가 원할 때만 입력칸 채움)
    const fillTopicBtn = document.getElementById('btn-fill-sample-topic');
    if (fillTopicBtn) {
      fillTopicBtn.addEventListener('click', () => {
        STATE.topic = getSuggestedTopicSample();
        STATE.unitTitle = '';
        STATE.aiReadingText = null;
        STATE.aiLessonPlan = null;
        const topicInput = document.getElementById('input-topic');
        if (topicInput) topicInput.value = STATE.topic;
        regenerateAll();
        showToast(`💡 추천 주제 「${STATE.topic}」을(를) 입력했습니다. 자유롭게 고쳐 쓰실 수 있습니다.`);
      });
    }

    let nextConceptSlot = 1;
    document.getElementById('concept-recommend-chips').addEventListener('click', e => {
      const btn = e.target.closest('[data-concept]');
      if (!btn) return;
      const c = btn.getAttribute('data-concept');
      if (STATE.concept1 === c || STATE.concept2 === c) return;
      if (!STATE.concept1) {
        STATE.concept1 = c;
        nextConceptSlot = 2;
      } else if (!STATE.concept2) {
        STATE.concept2 = c;
        nextConceptSlot = 1;
      } else if (nextConceptSlot === 1) {
        STATE.concept1 = c;
        nextConceptSlot = 2;
      } else {
        STATE.concept2 = c;
        nextConceptSlot = 1;
      }
      renderCurriculumControls();
      regenerateAll();
    });

    const resetConceptBtn = document.getElementById('btn-reset-concepts');
    if (resetConceptBtn) {
      resetConceptBtn.addEventListener('click', () => {
        const f = suggestConceptualFrame(KB, { ...STATE, concept1: '', concept2: '' });
        STATE.concept1 = f.concept1;
        STATE.concept2 = f.concept2;
        renderCurriculumControls();
        regenerateAll();
        showToast(`🔄 현재 단원에 맞는 핵심 개념(${f.concept1} · ${f.concept2})으로 다시 추천했습니다.`);
      });
    }

    // 글의 종류 복수 선택 칩 (1~3개 선택 가능)
    const genreChipBarEl = document.getElementById('genre-chip-bar');
    if (genreChipBarEl) {
      genreChipBarEl.addEventListener('click', e => {
        const chip = e.target.closest('[data-genre-id]');
        if (!chip) return;
        const gId = chip.getAttribute('data-genre-id');
        const cur = Array.isArray(STATE.genres) ? [...STATE.genres] : [STATE.genre || 'expository'];
        if (cur.includes(gId)) {
          if (cur.length <= 1) {
            showToast('읽기 글의 종류는 최소 1개 이상 선택해야 합니다.');
            return;
          }
          STATE.genres = cur.filter(x => x !== gId);
        } else {
          if (cur.length >= 3) {
            showToast('읽기 글의 종류는 최대 3개까지 복수 선택할 수 있습니다.');
            return;
          }
          cur.push(gId);
          STATE.genres = cur;
        }
        STATE.genre = STATE.genres[0];
        STATE.aiReadingText = null;
        renderCurriculumControls();
        renderStrategyBank();
        regenerateAll();
      });
    }

    // 8-1) Step 3: 개념기반 탐구 6단계 및 탐구 전략 선택 이벤트
    const inqPhaseGridEl = document.getElementById('inquiry-phase-grid');
    if (inqPhaseGridEl) {
      inqPhaseGridEl.addEventListener('click', e => {
        const btn = e.target.closest('[data-inq-phase]');
        if (!btn) return;
        STATE.activeInquiryPhase = +btn.getAttribute('data-inq-phase') || 1;
        renderInquiryStep();
      });
    }

    const inqStratGridEl = document.getElementById('inquiry-phase-strategies-grid');
    if (inqStratGridEl) {
      inqStratGridEl.addEventListener('click', e => {
        const card = e.target.closest('[data-inq-strat-id]');
        if (!card) return;
        const id = card.getAttribute('data-inq-strat-id');
        const stratObj = global.StrategyCatalog.byId[id];
        if (stratObj && !global.StrategyCatalog.isGradeSuitable(stratObj, STATE.grade)) {
          showToast(`⛔ 【${stratObj.name}】 전략은 ${stratObj.levelLabel} 적합 전략이므로 현재 ${STATE.grade}학년에 선택할 수 없습니다.`);
          return;
        }
        const cur = Array.isArray(STATE.selectedInquiryStrategies) ? [...STATE.selectedInquiryStrategies] : [];
        if (cur.includes(id)) {
          STATE.selectedInquiryStrategies = cur.filter(x => x !== id);
        } else {
          if (cur.length >= 3) {
            showToast('개념기반 탐구 전략은 최대 3개까지 선택할 수 있습니다.');
            return;
          }
          cur.push(id);
          STATE.selectedInquiryStrategies = cur;
        }
        renderInquiryStep();
        renderStrategyBank();
        regenerateAll();
      });
    }

    const inqTrayEl = document.getElementById('selected-inquiry-tray');
    if (inqTrayEl) {
      inqTrayEl.addEventListener('click', e => {
        const rm = e.target.closest('[data-remove-inq-id]');
        if (!rm) return;
        const id = rm.getAttribute('data-remove-inq-id');
        STATE.selectedInquiryStrategies = (STATE.selectedInquiryStrategies || []).filter(x => x !== id);
        renderInquiryStep();
        renderStrategyBank();
        regenerateAll();
      });
    }

    const clearInqBtn = document.getElementById('btn-clear-inquiry-strats');
    if (clearInqBtn) {
      clearInqBtn.addEventListener('click', () => {
        STATE.selectedInquiryStrategies = [];
        renderInquiryStep();
        renderStrategyBank();
        regenerateAll();
        showToast('🗑️ 선택한 개념기반 탐구 전략을 비웠습니다.');
      });
    }

    // 8-2) Step 2: 도서관 탐구활동(8대 유형) 및 디지털 도구(PICRAT) 이벤트 바인딩
    const coopBindEl = document.getElementById('coop-entity-binding-box');
    if (coopBindEl) {
      coopBindEl.addEventListener('click', e => {
        const actBtn = e.target.closest('[data-info-act]');
        if (!actBtn) return;
        const actId = actBtn.getAttribute('data-info-act');
        const cur = Array.isArray(STATE.infoActivities) ? [...STATE.infoActivities] : [];
        if (cur.includes(actId)) {
          if (cur.length <= 1) {
            showToast('최소 1개 이상의 도서관 탐구활동이 선택되어야 합니다.');
            return;
          }
          STATE.infoActivities = cur.filter(x => x !== actId);
        } else {
          if (cur.length >= 2) cur.shift();
          cur.push(actId);
          STATE.infoActivities = cur;
        }
        STATE.selectedStrategies = recommendStrategySet(KB, STATE);
        renderCoopEntityBindingBox();
    renderAreaSwitchSuggestion();
    renderLibraryCatalogMatches();
        renderStrategyBank();
        regenerateAll();
      });

      coopBindEl.addEventListener('change', e => {
        if (e.target.id === 'picrat-select') {
          STATE.picratCode = e.target.value;
          renderCoopEntityBindingBox();
    renderAreaSwitchSuggestion();
    renderLibraryCatalogMatches();
          regenerateAll();
        }
      });
    }

    // 8-3) Step 3: 협력수업 형태(6종), 사서교사 역할 범위, 시간표 모델, 맞춤형 배려 설정 이벤트 바인딩
    const coopConsultEl = document.getElementById('coop-consultation-card');
    if (coopConsultEl) {
      coopConsultEl.addEventListener('click', e => {
        const apBtn = e.target.closest('[data-approach-id]');
        if (apBtn) {
          STATE.coTeachingApproach = apBtn.getAttribute('data-approach-id');
          renderCoopConsultationCard();
          regenerateAll();
          return;
        }
        if (e.target.closest('#btn-fix-role-parity')) {
          STATE.librarianRoleMode = 'co_instruction_inquiry';
          renderCoopConsultationCard();
          regenerateAll();
          showToast('✨ 사서교사 협력 역할이 정보탐색 전략 및 비판적 읽기 공동 지도(5:5 균형)로 설정되었습니다.');
          return;
        }
        if (e.target.closest('#btn-fix-stigma-risk')) {
          STATE.coTeachingApproach = 'parallel_station';
          STATE.supportDeliveryMode = 'station_rotation';
          renderCoopConsultationCard();
          regenerateAll();
          showToast('🔄 학생 심리적 위축 예방을 위해 학급 2개 조 병렬·스테이션 및 모둠 순회 지도로 전환되었습니다.');
          return;
        }
      });

      coopConsultEl.addEventListener('change', e => {
        if (e.target.id === 'sel-librarian-role-mode' || e.target.name === 'librarianRoleMode') {
          STATE.librarianRoleMode = e.target.value;
          renderCoopConsultationCard();
          regenerateAll();
        } else if (e.target.id === 'sel-schedule-model' || e.target.name === 'scheduleModel') {
          STATE.scheduleModel = e.target.value;
          renderCoopConsultationCard();
          regenerateAll();
        } else if (e.target.id === 'chk-support-slow-learners') {
          STATE.supportSlowLearners = e.target.checked;
          if (STATE.supportSlowLearners && !STATE.supportDeliveryMode) {
            STATE.supportDeliveryMode = 'station_rotation';
          }
          renderCoopConsultationCard();
          regenerateAll();
        } else if (e.target.id === 'sel-support-delivery-mode' || e.target.name === 'supportDeliveryMode') {
          STATE.supportDeliveryMode = e.target.value;
          renderCoopConsultationCard();
          regenerateAll();
        }
      });
    }

    // 9) 추천 전략 탭 전환 & 2단계 학년·교과 맞춤형 추천 패널 & 범용 프리셋 & 카탈로그
    const recTabsBar = document.getElementById('rec-strategy-tabs-bar');
    if (recTabsBar) {
      recTabsBar.addEventListener('click', e => {
        const tabBtn = e.target.closest('[data-rec-tab]');
        if (!tabBtn) return;
        STATE.activeRecTab = tabBtn.getAttribute('data-rec-tab');
        renderStrategyBank();
      });
    }

    const step2RecPanel = document.getElementById('step2-custom-rec-panel');
    if (step2RecPanel) {
      step2RecPanel.addEventListener('click', e => {
        const pkgBtn = e.target.closest('[data-step2-pkg-id]');
        if (pkgBtn) {
          const pkgId = pkgBtn.getAttribute('data-step2-pkg-id');
          const step2Rec = buildStep2TailoredRecommendations(KB, STATE);
          const pkg = step2Rec.packages.find(x => x.id === pkgId);
          if (pkg) {
            if (STATE.activeCourseId === pkg.id) {
              // 이미 선택된 코스를 다시 클릭하면 선택 해제
              STATE.activeCourseId = '';
              STATE.selectedStrategies = [];
              showToast('코스 선택이 해제되었습니다. 아래 도감에서 원하는 전략을 직접 골라 보세요.');
            } else {
              STATE.activeCourseId = pkg.id;
              STATE.selectedStrategies = [...pkg.ids];
              showToast(`🎯 「${pkg.name}」 구성이 적용되었습니다.`);
            }
            renderStrategyBank();
            regenerateAll();
          }
        }
      });
    }

    document.getElementById('strategy-presets').addEventListener('click', e => {
      const btn = e.target.closest('[data-preset-id]');
      if (!btn) return;
      const p = STRATEGY_PRESETS.find(x => x.id === btn.getAttribute('data-preset-id'));
      if (!p) return;
      const unsuitable = p.ids
        .map(id => global.StrategyCatalog.byId[id])
        .filter(s => s && !global.StrategyCatalog.isGradeSuitable(s, STATE.grade));
      if (unsuitable.length) {
        showToast(`⛔ 현재 ${STATE.grade}학년에는 적합하지 않은 전략(${unsuitable.map(s => `${s.name}:${s.shortLevel}`).join(', ')})이 포함되어 있어 선택할 수 없습니다.`);
        return;
      }
      if (STATE.activeCourseId === p.id) {
        STATE.activeCourseId = '';
        STATE.selectedStrategies = [];
      } else {
        STATE.activeCourseId = p.id;
        STATE.selectedStrategies = [...p.ids];
        showToast(`✨ 「${p.name}」 (${p.ids.length}종) 구성이 적용되었습니다.`);
      }
      renderStrategyBank();
      regenerateAll();
    });

    const autoStratBtn = document.getElementById('btn-auto-strategy');
    if (autoStratBtn) {
      autoStratBtn.addEventListener('click', () => {
        STATE.activeRecTab = 'step2_custom';
        const step2Rec = buildStep2TailoredRecommendations(KB, STATE);
        const firstPkg = step2Rec.packages[0];
        STATE.activeCourseId = firstPkg ? firstPkg.id : '';
        STATE.selectedStrategies = firstPkg ? [...firstPkg.ids] : recommendStrategySet(KB, STATE, 'compact_2');
        renderStrategyBank();
        regenerateAll();
        showToast(`🪄 현재 학년·교과에 알맞은 정보활용·독서 전략 ${STATE.selectedStrategies.length}종을 채웠습니다.`);
      });
    }

    const clearAllStratBtn = document.getElementById('btn-clear-all-strategies');
    if (clearAllStratBtn) {
      clearAllStratBtn.addEventListener('click', () => {
        STATE.activeCourseId = '';
        STATE.selectedStrategies = [];
        renderStrategyBank();
        regenerateAll();
        showToast('🗑️ 4단계 선택 전략을 비웠습니다. 아래 도감에서 직접 선택하실 수 있습니다.');
      });
    }

    document.getElementById('selected-strategy-tray').addEventListener('click', e => {
      const rm = e.target.closest('[data-remove-id]');
      if (rm) {
        const id = rm.getAttribute('data-remove-id');
        STATE.activeCourseId = '';
        STATE.selectedStrategies = (STATE.selectedStrategies || []).filter(x => x !== id);
        STATE.selectedInquiryStrategies = (STATE.selectedInquiryStrategies || []).filter(x => x !== id);
        renderInquiryStep();
        renderStrategyBank();
        regenerateAll();
      }
    });

    document.querySelectorAll('.phase-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.phase-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        STATE.strategyFilterPhase = btn.getAttribute('data-phase');
        renderStrategyBank();
      });
    });

    document.getElementById('strategy-cat-bar').addEventListener('click', e => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      STATE.strategyFilterCat = btn.getAttribute('data-cat');
      renderStrategyBank();
    });

    document.getElementById('strategy-search-input').addEventListener('input', e => {
      STATE.strategySearch = e.target.value;
      renderStrategyBank();
    });

    const hideUnsuitChkEl = document.getElementById('chk-hide-unsuitable-grade');
    if (hideUnsuitChkEl) {
      hideUnsuitChkEl.addEventListener('change', e => {
        STATE.hideUnsuitableGrade = e.target.checked;
        renderStrategyBank();
      });
    }

    document.getElementById('strategy-bank-grid').addEventListener('click', e => {
      const card = e.target.closest('[data-strat-id]');
      if (!card) return;
      const id = card.getAttribute('data-strat-id');
      const stratObj = global.StrategyCatalog.byId[id];
      if (stratObj && !global.StrategyCatalog.isGradeSuitable(stratObj, STATE.grade)) {
        showToast(`⛔ 【${stratObj.name}】 전략은 ${stratObj.levelLabel} 적합 전략이므로 현재 ${STATE.grade}학년 지도안에 선택할 수 없습니다.`);
        return;
      }
      STATE.activeCourseId = '';
      const combined = getCombinedSelectedStrategyIds();
      if (combined.includes(id)) {
        STATE.selectedStrategies = (STATE.selectedStrategies || []).filter(x => x !== id);
        STATE.selectedInquiryStrategies = (STATE.selectedInquiryStrategies || []).filter(x => x !== id);
      } else {
        const maxCap = getMaxCombinedStrategies();
        if (combined.length >= maxCap) {
          showToast(`최대 ${maxCap}개까지만 전략을 담을 수 있습니다. 기존 전략을 해제한 뒤 추가해 주세요.`);
          return;
        }
        STATE.selectedStrategies.push(id);
      }
      renderInquiryStep();
      renderStrategyBank();
      regenerateAll();
    });

    // 10) Step 4: 교사 최종 확인 체크박스 (체크 전 저장/다운로드 잠금)
    const verifyChk = document.getElementById('chk-teacher-verified');
    if (verifyChk) {
      verifyChk.addEventListener('change', e => {
        STATE.teacherVerified = e.target.checked;
        syncVerificationLockUI();
        regenerateAll();
        showToast(
          STATE.teacherVerified
            ? '✅ 교사 최종 확인 완료! 이제 저장 · 한글(.doc) · MD · PDF 인쇄가 가능합니다.'
            : '🔒 교사 최종 확인 체크가 해제되어 저장 및 다운로드가 잠겼습니다.'
        );
      });
    }

    // 11) 출력 탭 전환 & 인터넷 서점 도서 검색 연동 & 내보내기
    document.querySelectorAll('.output-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.activeOutputTab = btn.getAttribute('data-tab');
        updateOutputTabVisibility();
      });
    });

    const textTabEl = document.getElementById('output-tab-text');
    if (textTabEl) {
      const syncBookstoreHref = queryStr => {
        const links = buildBookstoreLinks(queryStr);
        const aAladin = document.getElementById('link-store-aladin');
        const aYes24 = document.getElementById('link-store-yes24');
        const aKyobo = document.getElementById('link-store-kyobo');
        const aNlcy = document.getElementById('link-store-nlcy');
        if (aAladin) aAladin.href = links.aladin;
        if (aYes24) aYes24.href = links.yes24;
        if (aKyobo) aKyobo.href = links.kyobo;
        if (aNlcy) aNlcy.href = links.nlcy;
      };
      textTabEl.addEventListener('input', e => {
        if (e.target.id === 'bookstore-query-input') {
          syncBookstoreHref(e.target.value);
        }
      });
      textTabEl.addEventListener('click', e => {
        // Prompt 6-2: 읽기 자료 바로 고치기 버튼 및 편집 적용/초기화
        if (e.target.closest('#btn-toggle-reading-editor')) {
          STATE.readingEditorOpen = !STATE.readingEditorOpen;
          regenerateAll();
          return;
        }
        if (e.target.closest('#btn-open-template-fill')) {
          STATE.readingEditorOpen = true;
          regenerateAll();
          return;
        }
        if (e.target.closest('#btn-cancel-reading-edit')) {
          STATE.readingEditorOpen = false;
          regenerateAll();
          return;
        }
        if (e.target.closest('#btn-reset-reading-edit') || e.target.closest('#btn-reset-reading-inline')) {
          STATE.customText = '';
          STATE.customTextTitle = '';
          STATE.customVocab = [];
          STATE.customFacts = [];
          STATE.customOpinions = [];
          STATE.customSource = '';
          STATE.readingEditorOpen = false;
          const rawCustom = document.getElementById('input-custom-text');
          if (rawCustom) rawCustom.value = '';
          regenerateAll();
          showToast('🔄 읽기 자료를 원래 상태로 되돌렸습니다.');
          return;
        }
        if (e.target.closest('#btn-apply-reading-edit')) {
          const titleEl = document.getElementById('edit-reading-title');
          const bodyEl = document.getElementById('edit-reading-body');
          const paraInputs = textTabEl.querySelectorAll('.edit-reading-para-input');
          const vocabEl = document.getElementById('edit-reading-vocab');
          const factsEl = document.getElementById('edit-reading-facts');
          const opinionsEl = document.getElementById('edit-reading-opinions');
          const sourceEl = document.getElementById('edit-reading-source');

          let bodyText = '';
          if (paraInputs && paraInputs.length) {
            bodyText = Array.from(paraInputs).map(ta => ta.value.trim()).filter(Boolean).join('\n\n');
          } else if (bodyEl) {
            bodyText = bodyEl.value.trim();
          }
          if (bodyText.length < 12) {
            showToast('⚠️ 읽기 본문을 한 문장 이상(12자 이상) 입력해 주세요.');
            return;
          }
          const parsedVocab = (vocabEl ? vocabEl.value : '').split('\n').map(line => line.trim()).filter(Boolean).map(line => {
            const sepIdx = line.indexOf(':');
            if (sepIdx > 0) {
              return { word: line.slice(0, sepIdx).trim(), meaning: line.slice(sepIdx + 1).trim() };
            }
            return { word: line, meaning: '교사 정리 어휘' };
          });
          const parsedFacts = (factsEl ? factsEl.value : '').split('\n').map(s => s.trim()).filter(Boolean);
          const parsedOpinions = (opinionsEl ? opinionsEl.value : '').split('\n').map(s => s.trim()).filter(Boolean);

          STATE.customTextTitle = titleEl ? titleEl.value.trim() : '';
          STATE.customText = bodyText;
          STATE.customVocab = parsedVocab;
          STATE.customFacts = parsedFacts;
          STATE.customOpinions = parsedOpinions;
          STATE.customSource = sourceEl ? sourceEl.value.trim() : '';
          STATE.readingEditorOpen = false;
          const rawCustom = document.getElementById('input-custom-text');
          if (rawCustom) rawCustom.value = bodyText;
          regenerateAll();
          showToast('✅ 수정한 읽기 자료가 지도안과 활동지에 즉시 반영되었습니다.');
          return;
        }

        const chip = e.target.closest('[data-book-kw]');
        if (!chip) return;
        const kw = chip.getAttribute('data-book-kw');
        textTabEl.querySelectorAll('.bookstore-kw-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const inputEl = document.getElementById('bookstore-query-input');
        if (inputEl) inputEl.value = kw;
        syncBookstoreHref(kw);
      });
    }

    // Prompt 6-7: 활동지 보기 방식 (학생용/교사용) · 글자 크기 · 필기칸 높이
    const wsCtrlBar = document.getElementById('ws-control-bar');
    if (wsCtrlBar) {
      wsCtrlBar.addEventListener('click', e => {
        const modeBtn = e.target.closest('[data-ws-mode]');
        const fontBtn = e.target.closest('[data-ws-font]');
        const heightBtn = e.target.closest('[data-ws-height]');
        if (!STATE.worksheetOptions) {
          STATE.worksheetOptions = { mode: 'student', fontSize: 'normal', boxHeight: 'normal', _userPickedFont: false };
        }
        if (modeBtn) {
          STATE.worksheetOptions.mode = modeBtn.getAttribute('data-ws-mode');
          regenerateAll();
          showToast(STATE.worksheetOptions.mode === 'teacher' ? '👩‍🏫 교사용(예시답안) 보기로 전환되었습니다.' : '👩‍🎓 학생용 활동지 보기로 전환되었습니다.');
        } else if (fontBtn) {
          STATE.worksheetOptions.fontSize = fontBtn.getAttribute('data-ws-font');
          STATE.worksheetOptions._userPickedFont = true;
          regenerateAll();
        } else if (heightBtn) {
          STATE.worksheetOptions.boxHeight = heightBtn.getAttribute('data-ws-height');
          regenerateAll();
        }
      });
    }

    // Prompt 6-5: 인쇄·저장 대상 선택 체크박스
    const syncExportSelection = () => {
      const cL = document.getElementById('chk-export-lesson');
      const cR = document.getElementById('chk-export-reading');
      const cW = document.getElementById('chk-export-worksheet');
      STATE.exportSelection = {
        lesson: cL ? cL.checked : true,
        reading: cR ? cR.checked : true,
        worksheet: cW ? cW.checked : true,
      };
    };
    ['chk-export-lesson', 'chk-export-reading', 'chk-export-worksheet'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', syncExportSelection);
    });

    // Prompt 6-2: "[교사 작성 필요]" 틀 미작성 상태 경고
    const confirmIfReadingTemplateUnfilled = actionName => {
      if (CURRENT_TEXT && CURRENT_TEXT.needsTeacherText && STATE.exportSelection.reading !== false) {
        return global.confirm(`읽기 자료가 아직 '[교사 작성 필요]' 틀 상태입니다.\n그래도 ${actionName}을(를) 진행하시겠습니까?\n(취소를 누르면 읽기 자료 탭에서 바로 지문을 채울 수 있습니다.)`);
      }
      return true;
    };

    // Prompt 6-4: 협력수업 사전 협의표 · 학기별 일정표 모달 바인딩
    let activeConsultDraft = null;
    const consultModal = document.getElementById('coop-consult-modal');
    const scheduleModal = document.getElementById('coop-schedule-modal');

    const renderConsultForm = entry => {
      const body = document.getElementById('coop-consult-form-body');
      if (!body || !entry) return;
      const isSplit = entry.scheduleModel === 'split_2session';
      body.innerHTML = `
        <div class="cloud-form-grid">
          <div>
            <label class="field-label" for="cf-date">수업 날짜</label>
            <input type="date" id="cf-date" class="text-input" value="${esc(entry.date || '')}">
          </div>
          <div>
            <label class="field-label" for="cf-period">수업 교시</label>
            <select id="cf-period" class="select-box">
              ${['1교시', '2교시', '3교시', '4교시', '5교시', '6교시', '블록(1~2교시)', '블록(3~4교시)', '블록(5~6교시)'].map(p => `<option value="${p}" ${entry.period === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label" for="cf-class">학급 (예: 4학년 2반)</label>
            <input type="text" id="cf-class" class="text-input" value="${esc(entry.classLabel || '')}" placeholder="예: 2반">
          </div>
          <div>
            <label class="field-label" for="cf-place">수업 장소</label>
            <input type="text" id="cf-place" class="text-input" value="${esc(entry.place || '')}">
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px">
          <div><strong>${esc(entry.grade)}학년 ${esc(entry.subjectName)}</strong> · ${esc(entry.topic)} <span style="font-size:12px;color:#475569">(${isSplit ? '2차시 분리형: 1차시 교과 / 2차시 사서' : '1차시 통합형'})</span></div>
          <label class="switch-label" style="margin:0"><input type="checkbox" id="cf-lib-reserved" ${entry.libraryReserved ? 'checked' : ''}> <span>📚 학교도서관 예약 완료</span></label>
        </div>
        ${isSplit ? `
        <div class="cloud-form-grid">
          <div>
            <label class="field-label" for="cf-s1-teacher">1차시 담당 교사</label>
            <input type="text" id="cf-s1-teacher" class="text-input" value="${esc(entry.session1Teacher || '담임(교과)교사')}">
          </div>
          <div>
            <label class="field-label" for="cf-s2-teacher">2차시 담당 교사</label>
            <input type="text" id="cf-s2-teacher" class="text-input" value="${esc(entry.session2Teacher || '사서교사')}">
          </div>
        </div>` : ''}
        <div class="cloud-form-grid">
          <div>
            <label class="field-label" for="cf-subj-role">담임(교과)교사 역할</label>
            <textarea id="cf-subj-role" class="textarea-input" rows="2">${esc(entry.subjectTeacherRole || '')}</textarea>
          </div>
          <div>
            <label class="field-label" for="cf-lib-role">사서교사 역할</label>
            <textarea id="cf-lib-role" class="textarea-input" rows="2">${esc(entry.librarianRole || '')}</textarea>
          </div>
        </div>
        <div>
          <label class="field-label" for="cf-materials">준비 도서 · 기기 · 교구</label>
          <textarea id="cf-materials" class="textarea-input" rows="2">${esc(entry.materialsDevices || '')}</textarea>
        </div>
        <div class="cloud-form-grid">
          <div>
            <label class="field-label" for="cf-support">지원이 필요한 학생 배려 방법 <small style="color:#b91c1c">(※ 학생 실명은 입력하지 마세요)</small></label>
            <textarea id="cf-support" class="textarea-input" rows="2">${esc(entry.studentSupport || '')}</textarea>
          </div>
          <div>
            <label class="field-label" for="cf-assess">평가 분담</label>
            <textarea id="cf-assess" class="textarea-input" rows="2">${esc(entry.assessmentShare || '')}</textarea>
          </div>
        </div>
        <div>
          <label class="field-label" for="cf-memo">수업 후 협의 메모</label>
          <textarea id="cf-memo" class="textarea-input" rows="2" placeholder="수업 후 잘된 점과 다음 협력수업 보완점을 적어 두세요.">${esc(entry.postLessonMemo || '')}</textarea>
        </div>`;
    };

    const collectConsultForm = () => {
      if (!activeConsultDraft) return null;
      const g = id => { const el = document.getElementById(id); return el ? el.value : ''; };
      const rEl = document.getElementById('cf-lib-reserved');
      return {
        ...activeConsultDraft,
        date: g('cf-date'),
        period: g('cf-period'),
        classLabel: g('cf-class'),
        place: g('cf-place'),
        libraryReserved: rEl ? rEl.checked : true,
        session1Teacher: g('cf-s1-teacher') || activeConsultDraft.session1Teacher,
        session2Teacher: g('cf-s2-teacher') || activeConsultDraft.session2Teacher,
        subjectTeacherRole: g('cf-subj-role'),
        librarianRole: g('cf-lib-role'),
        materialsDevices: g('cf-materials'),
        studentSupport: g('cf-support'),
        assessmentShare: g('cf-assess'),
        postLessonMemo: g('cf-memo'),
      };
    };

    const renderCoopScheduleModal = () => {
      if (!global.CoopPlanner) return;
      const list = global.CoopPlanner.listSchedules();
      const conflicts = global.CoopPlanner.detectLibraryConflicts(list);
      const conflictKeys = Object.keys(conflicts);
      const conflictBox = document.getElementById('coop-schedule-conflicts');
      const listBox = document.getElementById('coop-schedule-list');

      if (conflictBox) {
        conflictBox.innerHTML = conflictKeys.length
          ? `<div class="coop-conflict-banner">⚠️ <strong>도서관 예약 중복 감지 (${conflictKeys.length}건):</strong> ${conflictKeys.map(k => {
              const [d, p] = k.split('|');
              return `${esc(d)} ${esc(p)} (${conflicts[k].length}건 겹침)`;
            }).join(', ')} — 일시를 조정해 주세요.</div>`
          : '';
      }

      if (listBox) {
        if (!list.length) {
          listBox.innerHTML = `<div class="empty-saved">아직 등록된 협력수업 일정이 없습니다. 위 <strong>[+ 현재 수업 협의표 작성]</strong>을 눌러 일정을 추가하거나, 다른 교사가 보낸 JSON 일정 파일을 가져오세요.</div>`;
        } else {
          listBox.innerHTML = `
            <div class="table-scroll-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th style="width:15%">날짜 · 교시</th>
                  <th style="width:16%">학년 · 교과</th>
                  <th style="width:27%">수업 주제</th>
                  <th style="width:16%">도서관 예약</th>
                  <th style="width:26%">관리</th>
                </tr>
              </thead>
              <tbody>
                ${list.map(item => {
                  const ck = `${String(item.date || '').trim()}|${String(item.period || '').trim()}`;
                  const isConflict = item.libraryReserved && !!conflicts[ck];
                  return `
                    <tr class="${isConflict ? 'coop-row-conflict' : ''}">
                      <td><strong>${esc(item.date || '')}</strong><br>${esc(item.period || '')}${isConflict ? '<br><span class="coop-conflict-tag">⚠ 예약 중복</span>' : ''}</td>
                      <td>${esc(item.grade)}학년 ${esc(item.classLabel || '')}<br>${esc(item.subjectName || '')}</td>
                      <td><strong>${esc(item.topic || '')}</strong><br><small style="color:#475569">${item.scheduleModel === 'split_2session' ? '2차시 분리형' : '1차시 통합형'}</small></td>
                      <td style="text-align:center">${item.libraryReserved ? '☑ 예약' : '□ 미예약'}<br><small>${esc(item.place || '')}</small></td>
                      <td>
                        <div style="display:flex;gap:4px;flex-wrap:wrap">
                          <button type="button" class="btn-secondary btn-xs" data-coop-edit="${esc(item.id)}">✏️ 협의표</button>
                          <button type="button" class="btn-secondary btn-xs" data-coop-print="${esc(item.id)}">🖨️ 인쇄</button>
                          <button type="button" class="btn-secondary btn-xs" data-coop-del="${esc(item.id)}" style="color:#dc2626">삭제</button>
                        </div>
                      </td>
                    </tr>`;
                }).join('')}
              </tbody>
            </table>
            </div>`;
        }
      }
    };

    const openConsultBtn = document.getElementById('btn-open-coop-consult');
    const openSchedBtn = document.getElementById('btn-open-coop-schedule');
    if (openConsultBtn && consultModal && global.CoopPlanner) {
      openConsultBtn.addEventListener('click', () => {
        activeConsultDraft = global.CoopPlanner.createDraftFromPlan(CURRENT_PLAN);
        renderConsultForm(activeConsultDraft);
        consultModal.classList.add('open');
      });
    }
    if (openSchedBtn && scheduleModal && global.CoopPlanner) {
      openSchedBtn.addEventListener('click', () => {
        renderCoopScheduleModal();
        scheduleModal.classList.add('open');
      });
    }
    const headerSchedBtn = document.getElementById('btn-header-coop-schedule');
    if (headerSchedBtn && scheduleModal && global.CoopPlanner) {
      headerSchedBtn.addEventListener('click', () => {
        renderCoopScheduleModal();
        scheduleModal.classList.add('open');
      });
    }
    const closeConsultBtn = document.getElementById('btn-close-coop-consult');
    if (closeConsultBtn && consultModal) closeConsultBtn.onclick = () => consultModal.classList.remove('open');
    const closeSchedBtn = document.getElementById('btn-close-coop-schedule');
    if (closeSchedBtn && scheduleModal) closeSchedBtn.onclick = () => scheduleModal.classList.remove('open');

    const saveCoopSchedBtn = document.getElementById('btn-save-coop-schedule');
    if (saveCoopSchedBtn && global.CoopPlanner) {
      saveCoopSchedBtn.addEventListener('click', () => {
        const collected = collectConsultForm();
        if (!collected) return;
        const { list } = global.CoopPlanner.saveScheduleEntry(collected);
        const conflicts = global.CoopPlanner.detectLibraryConflicts(list);
        const ck = `${String(collected.date || '').trim()}|${String(collected.period || '').trim()}`;
        if (collected.libraryReserved && conflicts[ck]) {
          showToast(`⚠️ 저장되었습니다. 단, ${collected.date} ${collected.period}에 도서관 예약이 겹치는 일정이 있습니다!`);
        } else {
          showToast('📅 학기별 협력수업 일정표에 저장되었습니다.');
        }
        renderCoopScheduleModal();
      });
    }
    const printCoopBtn = document.getElementById('btn-print-coop-consult');
    if (printCoopBtn && global.CoopPlanner) {
      printCoopBtn.addEventListener('click', () => {
        const collected = collectConsultForm();
        if (!collected) return;
        global.CoopPlanner.printConsultation(collected);
      });
    }
    const addCurSchedBtn = document.getElementById('btn-add-current-to-schedule');
    if (addCurSchedBtn && consultModal && scheduleModal && global.CoopPlanner) {
      addCurSchedBtn.addEventListener('click', () => {
        scheduleModal.classList.remove('open');
        activeConsultDraft = global.CoopPlanner.createDraftFromPlan(CURRENT_PLAN);
        renderConsultForm(activeConsultDraft);
        consultModal.classList.add('open');
      });
    }
    const exportCoopJsonBtn = document.getElementById('btn-export-coop-json');
    if (exportCoopJsonBtn && global.CoopPlanner) {
      exportCoopJsonBtn.addEventListener('click', () => {
        const json = global.CoopPlanner.exportScheduleJson();
        downloadFile(`협력수업_일정표_${new Date().toISOString().slice(0, 10)}.json`, json, 'application/json;charset=utf-8');
        showToast('⬇ 협력수업 일정표 JSON 파일을 내보냈습니다.');
      });
    }
    const importCoopJsonInput = document.getElementById('input-import-coop-json');
    if (importCoopJsonInput && global.CoopPlanner) {
      importCoopJsonInput.addEventListener('change', e => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const res = global.CoopPlanner.importScheduleJson(reader.result, false);
            renderCoopScheduleModal();
            showToast(`⬆ 일정 ${res.importedCount}건을 가져왔습니다 (총 ${res.totalCount}건).`);
          } catch (err) {
            showToast(`⚠️ 일정 파일을 가져오지 못했습니다: ${err.message || err}`);
          }
          importCoopJsonInput.value = '';
        };
        reader.readAsText(file, 'utf-8');
      });
    }
    const coopSchedListEl = document.getElementById('coop-schedule-list');
    if (coopSchedListEl && global.CoopPlanner) {
      coopSchedListEl.addEventListener('click', e => {
        const editBtn = e.target.closest('[data-coop-edit]');
        const printBtn = e.target.closest('[data-coop-print]');
        const delBtn = e.target.closest('[data-coop-del]');
        const list = global.CoopPlanner.listSchedules();
        if (editBtn) {
          const item = list.find(x => x.id === editBtn.getAttribute('data-coop-edit'));
          if (item && consultModal) {
            activeConsultDraft = item;
            renderConsultForm(activeConsultDraft);
            scheduleModal.classList.remove('open');
            consultModal.classList.add('open');
          }
        } else if (printBtn) {
          const item = list.find(x => x.id === printBtn.getAttribute('data-coop-print'));
          if (item) global.CoopPlanner.printConsultation(item);
        } else if (delBtn) {
          global.CoopPlanner.deleteScheduleEntry(delBtn.getAttribute('data-coop-del'));
          renderCoopScheduleModal();
          showToast('일정이 삭제되었습니다.');
        }
      });
    }

    document.getElementById('toggle-editable').addEventListener('change', e => {
      STATE.editableMode = e.target.checked;
      regenerateAll();
      showToast(STATE.editableMode ? '직접 편집 모드 ON: 문서의 글자를 클릭해 바로 수정하세요.' : '직접 편집 모드가 해제되었습니다.');
    });

    document.getElementById('btn-print-all').addEventListener('click', () => {
      if (!requireTeacherVerification('인쇄 및 PDF 저장')) return;
      syncExportSelection();
      const sel = STATE.exportSelection;
      if (!sel.lesson && !sel.reading && !sel.worksheet) {
        showToast('⚠️ 인쇄할 항목(지도안·읽기 자료·활동지)을 1개 이상 선택해 주세요.');
        return;
      }
      if (!confirmIfReadingTemplateUnfilled('인쇄/PDF 저장')) return;
      document.body.classList.add('print-all-mode');
      document.body.classList.toggle('print-hide-plan', !sel.lesson);
      document.body.classList.toggle('print-hide-text', !sel.reading);
      document.body.classList.toggle('print-hide-worksheet', !sel.worksheet);
      window.print();
      setTimeout(() => {
        document.body.classList.remove('print-all-mode', 'print-hide-plan', 'print-hide-text', 'print-hide-worksheet');
      }, 500);
    });

    document.getElementById('btn-export-hwp').addEventListener('click', () => {
      if (!requireTeacherVerification('한글/워드(.doc) 다운로드')) return;
      syncExportSelection();
      const sel = STATE.exportSelection;
      if (!sel.lesson && !sel.reading && !sel.worksheet) {
        showToast('⚠️ 저장할 항목(지도안·읽기 자료·활동지)을 1개 이상 선택해 주세요.');
        return;
      }
      if (!confirmIfReadingTemplateUnfilled('한글/워드(.doc) 저장')) return;
      const html = toHwpCompatibleHtml('#all-print-bundle', `${CURRENT_PLAN.grade}학년_${CURRENT_PLAN.subjectShort}_${CURRENT_PLAN.topic}`, {
        ...sel,
        worksheetMode: (STATE.worksheetOptions && STATE.worksheetOptions.mode) || 'student',
      });
      downloadFile(`${CURRENT_PLAN.grade}학년_${CURRENT_PLAN.subjectShort}_${CURRENT_PLAN.topic}_수업패키지.doc`, html, 'application/msword;charset=utf-8');
      showToast('한글(HWP)·MS 워드 호환 문서(.doc)가 다운로드되었습니다.');
    });

    document.getElementById('btn-export-md').addEventListener('click', () => {
      if (!requireTeacherVerification('Markdown(.md) 다운로드')) return;
      syncExportSelection();
      const sel = STATE.exportSelection;
      if (!sel.lesson && !sel.reading && !sel.worksheet) {
        showToast('⚠️ 저장할 항목(지도안·읽기 자료·활동지)을 1개 이상 선택해 주세요.');
        return;
      }
      if (!confirmIfReadingTemplateUnfilled('Markdown(.md) 저장')) return;
      const md = toMarkdown(CURRENT_PLAN, CURRENT_TEXT, CURRENT_WORKSHEETS, sel);
      downloadFile(`${CURRENT_PLAN.grade}학년_${CURRENT_PLAN.subjectShort}_${CURRENT_PLAN.topic}_지도안.md`, md, 'text/markdown;charset=utf-8');
      showToast('Markdown(.md) 파일이 다운로드되었습니다.');
    });

    // 가이드 모달 (좌측 사이드바 '사용 안내' 아이콘에서 열림)
    const guideModal = document.getElementById('guide-modal');
    const closeGuideBtn = document.getElementById('btn-close-guide');
    if (closeGuideBtn && guideModal) closeGuideBtn.onclick = () => guideModal.classList.remove('open');

    initAuthAndStorage();
  }

  function refreshUI() {
    renderTrackSelector();
    renderQuickSampleBar();
    renderCurriculumControls();
    renderInquiryStep();
    renderStrategyBank();
    regenerateAll();
    updateOutputTabVisibility();
  }

  /* ---------------- 초기화 ---------------- */
  function init() {
    KB = global.Ontology.buildKB(global.TTL_SOURCES || {}, global.INQUIRY_DATA || {});
    const parseBands = global.Ontology.parseSchoolLevelToBands;
    const syncStrat = (name, desc, cat, phases, info, levelStr, sourceTtl, detail) => {
      if (!name) return;
      const bands = levelStr ? parseBands(levelStr) : ['1-2', '3-4', '5-6'];
      const existing = global.StrategyCatalog.findByName(name);
      if (existing) {
        if (sourceTtl) existing.sourceTtl = sourceTtl;
        // TTL에 명시된 대상 학년군이 있으면 온톨로지 최신 값을 정본으로 동기화
        if (levelStr) {
          existing.bands = bands;
          existing.levelLabel = global.StrategyCatalog.formatLevelLabel(bands);
          existing.shortLevel = global.StrategyCatalog.formatShortLevel(bands);
        }
        return;
      }
      // TTL 전략은 URI 이름으로 ID를 고정해, 전략이 추가되어도 저장한 수업의 선택이 바뀌지 않게 함
      const id = detail ? 'ci_' + detail.id : 'onto_' + global.StrategyCatalog.list.length;
      const steps = String((detail && detail.activitySteps) || '').split(/[①②③④⑤⑥⑦⑧⑨]/).map(t => t.trim()).filter(Boolean);
      const prompts = String((detail && detail.teacherPrompt) || '').split(/(?<=\?)\s+/).map(t => t.trim()).filter(Boolean);
      const product = (detail && detail.expectedProduct) || '';
      const item = {
        id, name, aliases: [name], cat: cat || '독서전략',
        sourceTtl: sourceTtl || 'library_extra',
        phases: phases || [3, 4], info: info || [4], bands,
        levelLabel: global.StrategyCatalog.formatLevelLabel(bands),
        shortLevel: global.StrategyCatalog.formatShortLevel(bands),
        desc: desc || `${name} 전략을 활용하여 텍스트와 개념을 탐구합니다.`,
        steps: steps.length ? steps : ['핵심 주제를 확인한다', `${name} 절차에 따라 탐구한다`, '모둠과 결과를 공유한다'],
        prompts: prompts.length ? prompts : [`【${name}】 전략을 활용해 '{topic}'의 핵심을 정리해 볼까요?`],
        act: steps.length
          ? `${steps.join(' → ')}.${product ? ` (산출물: ${product})` : ''}`
          : `${name} 전략으로 자료를 분석하고 활동지에 정리한다.`,
        ws: 'generic',
        depth: 'normal',
        depthLabel: '일반 수업 전략',
      };
      global.StrategyCatalog.list.push(item);
      global.StrategyCatalog.byId[id] = item;
    };
    // 3개 전략 TTL 파일별 출처(sourceTtl)를 엄격히 태깅:
    // - Step 3: concept_inquiry.ttl
    // - Step 4: instruction_strategy.ttl + readstrategy.ttl
    global.StrategyCatalog.list.forEach(s => { if (!s.sourceTtl) s.sourceTtl = 'library_extra'; });
    (KB.inquiry.phases || []).forEach(p => (p.strategies || []).forEach(s => syncStrat(s.name, s.desc, s.routine ? '사고루틴' : s.strategyType === '그래픽 조직자' ? '그래픽조직자' : s.strategyType === '조사 활동' ? '조사활동' : '개념학습', [p.seq], [Math.min(6, p.seq)], s.level, 'concept_inquiry', s)));
    // 탐구 단계 표시는 TTL의 hasStrategy 를 기준으로 맞춤 (한 전략이 여러 단계에 연결될 수 있음)
    const ttlPhases = new Map();
    (KB.inquiry.phases || []).forEach(p => (p.strategies || []).forEach(s => {
      const item = global.StrategyCatalog.findByName(s.name);
      if (item) ttlPhases.set(item, uniq([...(ttlPhases.get(item) || []), p.seq]));
    }));
    ttlPhases.forEach((seqs, item) => { item.phases = seqs; });
    (KB.instructionStrategies || []).forEach(s => syncStrat(s.name, s.desc, '수업전략', [3, 4], [4], s.level, 'instruction_strategy'));
    (KB.readingStrategies || []).forEach(s => syncStrat(s.name, s.desc || `'${s.name}' 독서 전략을 적용합니다.`, '독서전략', [3, 4], [4], s.level, 'readstrategy'));

    const cntCi = global.StrategyCatalog.list.filter(s => s.sourceTtl === 'concept_inquiry').length;
    const cntIs = global.StrategyCatalog.list.filter(s => s.sourceTtl === 'instruction_strategy').length;
    const cntRd = global.StrategyCatalog.list.filter(s => s.sourceTtl === 'readstrategy').length;
    const statEl = document.getElementById('kb-status-pill');
    if (statEl) {
      statEl.textContent = `온톨로지 ${KB.stats.files}종 · 개념탐구 ${cntCi} · 정보·수업 ${cntIs} · 독서 ${cntRd}`;
    }
    const initProfile = getEntryCodeProfile();
    if (initProfile === 'LIB') STATE.track = 'C';
    else if (initProfile === 'DD') STATE.track = 'B';
    // Prompt 6-8: 마지막으로 사용한 학년·교과 기억 복원
    const lastPrefs = loadLastPrefs();
    if (lastPrefs) {
      if (lastPrefs.grade >= 1 && lastPrefs.grade <= 6) STATE.grade = +lastPrefs.grade;
      if (lastPrefs.subjectKey && KB.subjectByKey[lastPrefs.subjectKey]) {
        const sObj = KB.subjectByKey[lastPrefs.subjectKey];
        if (sObj.grades.includes(+STATE.grade)) STATE.subjectKey = lastPrefs.subjectKey;
      }
    }
    renderRecentLessonsBox();
    renderQuickSampleBar();
    // 1) 로컬 캐시 핵심역량 수정값 즉시 반영 + 서버 동기화 비동기 로드
    if (Auth && Auth.getLocalCompetencyOverrides) {
      applyCompetencyOverridesToKB(Auth.getLocalCompetencyOverrides());
    }
    normalizeState(true);
    bindEvents();
    refreshUI();

    if (Auth && Auth.loadAllCompetencyOverrides) {
      Auth.loadAllCompetencyOverrides().then(ovMap => {
        applyCompetencyOverridesToKB(ovMap);
        regenerateAll();
      }).catch(() => {});
    }
    if (Auth && Auth.isAuthorized && Auth.isAuthorized()) {
      syncHoldingsForSession({ silent: true });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
