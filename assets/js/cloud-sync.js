/* =====================================================================
 *  인증코드 입장(비회원) & 교사 개별 로그인(회원) + Firebase 연동 모듈 (cloud-sync.js)
 *  1) 비회원 모드: 관리자에게 받은 인증코드만 입력하면 즉시 시스템 입장 & 지도안 생성 가능
 *     (비회원 입장 시 생성된 이용자 접속 정보도 Firebase Firestore 'users' 컬렉션에 자동 기록)
 *  2) 회원 모드: 필요한 경우 개별 계정(아이디/비밀번호)으로 가입·로그인하여
 *     개인별 [내 수업 자료함]에 수업을 영구 저장·불러오기 (회원 정보 역시 Firebase에 저장)
 * ===================================================================== */
(function (global) {
  'use strict';

  const LS_USERS = 'dd_elementary_users_v3';
  const LS_SESSION = 'dd_elementary_current_session_v3';
  const LS_LESSONS_PREFIX = 'dd_elementary_lessons_user_';
  const LS_CUSTOM_CODES = 'dd_elementary_custom_invite_codes_v3';
  const LS_FEEDBACK = 'dd_elementary_feedback_v3';

  function getAdminCfg() {
    return global.ADMIN_CONFIG || { firebase: {}, validInviteCodes: ['DD2026', 'LIB2026'], adminPasscode: 'admin2026' };
  }

  function isFirebaseEnabled() {
    const fb = getAdminCfg().firebase || {};
    return Boolean(fb.projectId && String(fb.projectId).trim());
  }

  function firestoreDocUrl(colName, docId) {
    const fb = getAdminCfg().firebase;
    const prefix = fb.collectionPrefix || 'dd_elementary_v3';
    const col = `${prefix}_${colName}`;
    const keyQuery = fb.apiKey ? `?key=${encodeURIComponent(fb.apiKey)}` : '';
    return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(fb.projectId)}/databases/(default)/documents/${encodeURIComponent(col)}${docId ? '/' + encodeURIComponent(docId) : ''}${keyQuery}`;
  }

  /** 간단한 비밀번호 해시 (클라이언트 비교용) */
  function simpleHash(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'h_' + (h >>> 0).toString(16);
  }

  /* ---------------- 1. 유효 인증코드 관리 ---------------- */
  function getValidCodes() {
    const base = (getAdminCfg().validInviteCodes || ['DD2026', 'LIB2026']).map(c => String(c).trim().toUpperCase());
    let custom = [];
    try { custom = JSON.parse(localStorage.getItem(LS_CUSTOM_CODES) || '[]'); } catch (_) {}
    return [...new Set([...base, ...custom.map(c => String(c).trim().toUpperCase())])].filter(Boolean);
  }

  async function addInviteCode(newCode, adminPass) {
    if (adminPass !== getAdminCfg().adminPasscode) {
      throw new Error('관리자 비밀번호가 올바르지 않습니다.');
    }
    const clean = String(newCode || '').trim().toUpperCase();
    if (!clean || clean.length < 3) throw new Error('인증코드는 3자 이상 입력해 주세요.');
    let custom = [];
    try { custom = JSON.parse(localStorage.getItem(LS_CUSTOM_CODES) || '[]'); } catch (_) {}
    if (!custom.includes(clean)) custom.push(clean);
    localStorage.setItem(LS_CUSTOM_CODES, JSON.stringify(custom));

    if (isFirebaseEnabled()) {
      try {
        await fetch(firestoreDocUrl('invite_codes', clean), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fields: {
              code: { stringValue: clean },
              createdAt: { stringValue: new Date().toLocaleString('ko-KR') },
            },
          }),
        });
      } catch (_) {}
    }

    return getValidCodes();
  }

  function removeInviteCode(code, adminPass) {
    if (adminPass !== getAdminCfg().adminPasscode) {
      throw new Error('관리자 비밀번호가 올바르지 않습니다.');
    }
    const clean = String(code || '').trim().toUpperCase();
    let custom = [];
    try { custom = JSON.parse(localStorage.getItem(LS_CUSTOM_CODES) || '[]'); } catch (_) {}
    custom = custom.filter(c => c !== clean);
    localStorage.setItem(LS_CUSTOM_CODES, JSON.stringify(custom));
    return getValidCodes();
  }

  async function verifyInviteCodeAsync(inputCode) {
    const code = String(inputCode || '').trim().toUpperCase();
    if (!code) return false;
    if (getValidCodes().includes(code)) return true;

    // Firebase에 등록된 추가 인증코드가 있는지 확인
    if (isFirebaseEnabled()) {
      try {
        const res = await fetch(firestoreDocUrl('invite_codes', code));
        if (res.ok) {
          let custom = [];
          try { custom = JSON.parse(localStorage.getItem(LS_CUSTOM_CODES) || '[]'); } catch (_) {}
          if (!custom.includes(code)) {
            custom.push(code);
            localStorage.setItem(LS_CUSTOM_CODES, JSON.stringify(custom));
          }
          return true;
        }
      } catch (_) {}
    }
    return false;
  }

  /* ---------------- 2. Firebase에 이용자 정보(회원/비회원 모두) 저장 ---------------- */
  async function syncUserRecordToFirebase(userRecord) {
    if (!userRecord || !userRecord.userId) return;
    if (!isFirebaseEnabled()) return;
    try {
      await fetch(firestoreDocUrl('users', userRecord.userId), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            userId: { stringValue: String(userRecord.userId) },
            userType: { stringValue: String(userRecord.userType || (userRecord.isGuest ? 'guest' : 'member')) },
            name: { stringValue: String(userRecord.name || '비회원 교사') },
            role: { stringValue: String(userRecord.role || '초등교사') },
            school: { stringValue: String(userRecord.school || '') },
            pwHash: { stringValue: String(userRecord.pwHash || '') },
            inviteCodeUsed: { stringValue: String(userRecord.inviteCodeUsed || '') },
            createdAt: { stringValue: String(userRecord.createdAt || new Date().toLocaleString('ko-KR')) },
            lastActiveAt: { stringValue: new Date().toLocaleString('ko-KR') },
          },
        }),
      });
    } catch (_) {
      // 네트워크 오류 시에도 로컬에서는 정상 진행
    }
  }

  /* ---------------- 3. 세션 및 로컬 이용자 관리 ---------------- */
  function getLocalUsers() {
    try { return JSON.parse(localStorage.getItem(LS_USERS) || '{}'); }
    catch (_) { return {}; }
  }

  function saveLocalUsers(usersMap) {
    localStorage.setItem(LS_USERS, JSON.stringify(usersMap));
  }

  function getCurrentUser() {
    try { return JSON.parse(localStorage.getItem(LS_SESSION) || 'null'); }
    catch (_) { return null; }
  }

  function setCurrentUser(userObj) {
    if (!userObj) localStorage.removeItem(LS_SESSION);
    else localStorage.setItem(LS_SESSION, JSON.stringify(userObj));
  }

  /**
   * 현재 이용자가 인증코드를 통과했거나(비회원) 개별 로그인한 상태(회원)인지 확인
   */
  function isAuthorized() {
    const u = getCurrentUser();
    return Boolean(u && u.userId && (u.inviteCodeVerified || !u.isGuest));
  }

  /**
   * [비회원 모드] 관리자 인증코드만 입력하여 즉시 입장 & 이용자 정보 생성·Firebase 저장
   * @param {Object} info - { inviteCode, role, name, school }
   */
  async function enterAsGuest(info) {
    const inviteCode = String((info && info.inviteCode) || '').trim().toUpperCase();
    const defaultRoleByCode = inviteCode === 'LIB2026' ? '사서교사' : '초등교사';
    const role = inviteCode === 'LIB2026'
      ? '사서교사'
      : (inviteCode === 'DD2026' ? '초등교사' : String((info && info.role) || defaultRoleByCode).trim());
    const name = String((info && info.name) || '').trim() || (inviteCode === 'LIB2026' ? '비회원 사서교사' : '비회원 초등교사');
    const school = String((info && info.school) || '').trim();

    const valid = await verifyInviteCodeAsync(inviteCode);
    if (!valid) {
      throw new Error('유효하지 않은 인증코드입니다. 관리자에게 안내받은 인증코드를 다시 확인해 주세요.');
    }

    const nowStr = new Date().toLocaleString('ko-KR');
    const guestId = 'guest_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);

    const guestRecord = {
      userId: guestId,
      userType: 'guest',
      isGuest: true,
      inviteCodeVerified: true,
      name,
      role,
      school,
      pwHash: '',
      inviteCodeUsed: inviteCode,
      createdAt: nowStr,
      lastActiveAt: nowStr,
    };

    const users = getLocalUsers();
    users[guestId] = guestRecord;
    saveLocalUsers(users);

    // 생성된 비회원 이용자 정보를 Firebase Firestore에 저장
    await syncUserRecordToFirebase(guestRecord);

    const sessionUser = {
      userId: guestId,
      userType: 'guest',
      isGuest: true,
      inviteCodeVerified: true,
      name,
      role,
      school,
      inviteCodeUsed: inviteCode,
    };
    setCurrentUser(sessionUser);
    return sessionUser;
  }

  /**
   * [회원 모드] 교사 개별 회원가입 (인증코드 필수 검증 + Firebase 저장)
   * @param {Object} info - { userId, name, role, school, password, inviteCode }
   */
  async function registerTeacher(info) {
    const userId = String(info.userId || '').trim().toLowerCase();
    const name = String(info.name || '').trim();
    const role = String(info.role || '초등교사').trim();
    const school = String(info.school || '').trim();
    const password = String(info.password || '');
    const inviteCode = String(info.inviteCode || '').trim().toUpperCase();

    const valid = await verifyInviteCodeAsync(inviteCode);
    if (!valid) {
      throw new Error('유효하지 않은 인증코드입니다. 관리자에게 발급받은 인증코드를 확인해 주세요.');
    }
    if (!userId || userId.length < 3 || userId.startsWith('guest_')) {
      throw new Error('아이디는 3자 이상 입력해 주세요. (guest_ 시작 아이디 제외)');
    }
    if (!name) {
      throw new Error('선생님 성함(또는 별칭)을 입력해 주세요.');
    }
    if (!password || password.length < 4) {
      throw new Error('비밀번호는 4자리 이상 입력해 주세요.');
    }

    const users = getLocalUsers();
    if (users[userId]) {
      throw new Error('이미 사용 중인 아이디입니다. 다른 아이디를 입력하거나 로그인을 이용해 주세요.');
    }

    // Firebase에 이미 존재하는 아이디인지 확인
    if (isFirebaseEnabled()) {
      try {
        const checkRes = await fetch(firestoreDocUrl('users', userId));
        if (checkRes.ok) {
          throw new Error('이미 클라우드에 등록된 아이디입니다. 다른 아이디를 입력하거나 로그인을 이용해 주세요.');
        }
      } catch (e) {
        if (e.message.includes('이미 클라우드에 등록된')) throw e;
      }
    }

    const nowStr = new Date().toLocaleString('ko-KR');
    const userRecord = {
      userId,
      userType: 'member',
      isGuest: false,
      inviteCodeVerified: true,
      name,
      role,
      school,
      pwHash: simpleHash(password),
      inviteCodeUsed: inviteCode,
      createdAt: nowStr,
      lastActiveAt: nowStr,
    };

    users[userId] = userRecord;
    saveLocalUsers(users);

    // 생성된 회원 정보를 Firebase Firestore에 저장
    await syncUserRecordToFirebase(userRecord);

    const sessionUser = {
      userId,
      userType: 'member',
      isGuest: false,
      inviteCodeVerified: true,
      name,
      role,
      school,
      inviteCodeUsed: inviteCode,
    };
    setCurrentUser(sessionUser);
    return sessionUser;
  }

  /**
   * [회원 모드] 교사 개별 로그인 (로컬 + Firebase 양방향 조회 및 로그인 기록 업데이트)
   */
  async function loginTeacher(userIdInput, passwordInput) {
    const userId = String(userIdInput || '').trim().toLowerCase();
    const pwHash = simpleHash(passwordInput || '');
    if (!userId || !passwordInput) {
      throw new Error('아이디와 비밀번호를 모두 입력해 주세요.');
    }

    const users = getLocalUsers();
    let user = users[userId];

    // 로컬에 없고 Firebase가 활성화된 경우 클라우드에서 계정 조회
    if (!user && isFirebaseEnabled()) {
      try {
        const res = await fetch(firestoreDocUrl('users', userId));
        if (res.ok) {
          const doc = await res.json();
          const f = doc.fields || {};
          user = {
            userId: (f.userId && f.userId.stringValue) || userId,
            userType: 'member',
            isGuest: false,
            inviteCodeVerified: true,
            name: (f.name && f.name.stringValue) || userId,
            role: (f.role && f.role.stringValue) || '초등교사',
            school: (f.school && f.school.stringValue) || '',
            pwHash: (f.pwHash && f.pwHash.stringValue) || '',
            inviteCodeUsed: (f.inviteCodeUsed && f.inviteCodeUsed.stringValue) || '',
            createdAt: (f.createdAt && f.createdAt.stringValue) || '',
          };
          users[userId] = user;
          saveLocalUsers(users);
        }
      } catch (_) {}
    }

    if (!user || user.isGuest) {
      throw new Error('등록되지 않은 회원 아이디입니다. [회원가입] 탭에서 인증코드로 먼저 계정을 만들어 주세요.');
    }
    if (user.pwHash !== pwHash) {
      throw new Error('비밀번호가 일치하지 않습니다.');
    }

    user.lastActiveAt = new Date().toLocaleString('ko-KR');
    users[userId] = user;
    saveLocalUsers(users);
    await syncUserRecordToFirebase(user);

    const sessionUser = {
      userId: user.userId,
      userType: 'member',
      isGuest: false,
      inviteCodeVerified: true,
      name: user.name,
      role: user.role,
      school: user.school || '',
      inviteCodeUsed: user.inviteCodeUsed || '',
    };
    setCurrentUser(sessionUser);
    return sessionUser;
  }

  function logoutTeacher() {
    setCurrentUser(null);
  }

  /**
   * 관리자용: 생성된 전체 이용자(회원 + 비회원) 목록 조회 (로컬 + Firebase 병합)
   */
  async function listAllUsersForAdmin() {
    const localMap = getLocalUsers();
    const merged = { ...localMap };

    if (isFirebaseEnabled()) {
      try {
        const res = await fetch(firestoreDocUrl('users'));
        if (res.ok) {
          const data = await res.json();
          (data.documents || []).forEach(doc => {
            const f = doc.fields || {};
            const str = k => (f[k] && f[k].stringValue) || '';
            const uid = str('userId');
            if (uid) {
              merged[uid] = {
                userId: uid,
                userType: str('userType') || 'member',
                name: str('name'),
                role: str('role'),
                school: str('school'),
                inviteCodeUsed: str('inviteCodeUsed'),
                createdAt: str('createdAt'),
                lastActiveAt: str('lastActiveAt'),
              };
            }
          });
        }
      } catch (_) {}
    }

    return Object.values(merged).sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  }

  /* ---------------- 4. 로그인한 회원 교사 개인별 수업 자료 저장 · 조회 · 삭제 ---------------- */
  function userLessonStorageKey(userId) {
    return LS_LESSONS_PREFIX + String(userId || 'guest').toLowerCase();
  }

  async function getMyLessons() {
    const user = getCurrentUser();
    if (!user || user.isGuest) return [];
    const key = userLessonStorageKey(user.userId);
    let localList = [];
    try { localList = JSON.parse(localStorage.getItem(key) || '[]'); } catch (_) {}

    if (isFirebaseEnabled()) {
      try {
        const res = await fetch(firestoreDocUrl('lessons'));
        if (res.ok) {
          const data = await res.json();
          const remoteDocs = (data.documents || []).map(doc => {
            const f = doc.fields || {};
            const str = k => (f[k] && f[k].stringValue) || '';
            let state = {};
            try { state = JSON.parse(str('stateJson') || '{}'); } catch (_) {}
            return {
              id: str('id'),
              ownerId: str('ownerId'),
              title: str('title'),
              track: str('track') || 'A',
              grade: +((f.grade && f.grade.integerValue) || 4),
              subjectName: str('subjectName'),
              createdAt: str('createdAt'),
              state,
              markdown: str('markdown'),
            };
          }).filter(item => item.ownerId === user.userId);

          if (remoteDocs.length) {
            const mergedMap = new Map();
            [...remoteDocs, ...localList].forEach(item => {
              if (item && item.id && !mergedMap.has(item.id)) mergedMap.set(item.id, item);
            });
            localList = Array.from(mergedMap.values());
            localStorage.setItem(key, JSON.stringify(localList));
          }
        }
      } catch (_) {}
    }
    return localList;
  }

  async function saveMyLesson(entry) {
    const user = getCurrentUser();
    if (!user || user.isGuest) {
      throw new Error('내 수업 자료함에 저장하려면 개인 회원 로그인(또는 회원가입)이 필요합니다.');
    }

    const record = {
      ...entry,
      ownerId: user.userId,
      ownerName: user.name,
      ownerRole: user.role,
    };

    const key = userLessonStorageKey(user.userId);
    let list = [];
    try { list = JSON.parse(localStorage.getItem(key) || '[]'); } catch (_) {}
    list = list.filter(x => x.id !== record.id);
    list.unshift(record);
    localStorage.setItem(key, JSON.stringify(list.slice(0, 100)));

    if (isFirebaseEnabled()) {
      try {
        await fetch(firestoreDocUrl('lessons', `${user.userId}_${record.id}`), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fields: {
              id: { stringValue: String(record.id) },
              ownerId: { stringValue: String(user.userId) },
              ownerName: { stringValue: String(user.name) },
              title: { stringValue: String(record.title || '') },
              track: { stringValue: String(record.track || 'A') },
              grade: { integerValue: String(record.grade || 4) },
              subjectName: { stringValue: String(record.subjectName || '') },
              createdAt: { stringValue: String(record.createdAt || '') },
              stateJson: { stringValue: JSON.stringify(record.state || {}) },
              markdown: { stringValue: String(record.markdown || '') },
            },
          }),
        });
      } catch (_) {}
    }

    return list;
  }

  async function deleteMyLesson(lessonId) {
    const user = getCurrentUser();
    if (!user || user.isGuest) return [];
    const key = userLessonStorageKey(user.userId);
    let list = [];
    try { list = JSON.parse(localStorage.getItem(key) || '[]'); } catch (_) {}
    list = list.filter(x => x.id !== lessonId);
    localStorage.setItem(key, JSON.stringify(list));

    if (isFirebaseEnabled()) {
      try {
        await fetch(firestoreDocUrl('lessons', `${user.userId}_${lessonId}`), { method: 'DELETE' });
      } catch (_) {}
    }
    return list;
  }

  /* ---------------- 5. 베타테스터 의견 저장 및 관리자 조회 (로컬 + Firebase Firestore) ---------------- */
  function getLocalFeedbackList() {
    try { return JSON.parse(localStorage.getItem(LS_FEEDBACK) || '[]'); }
    catch (_) { return []; }
  }

  async function submitBetaFeedback(entry) {
    const user = getCurrentUser() || {};
    const nowMs = Date.now();
    const record = {
      id: 'fb_' + nowMs.toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      authorName: String((entry && entry.authorName) || user.name || '익명 교사').trim(),
      authorRole: String((entry && entry.authorRole) || user.role || '교사').trim(),
      inviteCodeUsed: String(user.inviteCodeUsed || '').trim(),
      rating: Math.max(1, Math.min(5, +(entry && entry.rating) || 5)),
      category: String((entry && entry.category) || '전반적 의견').trim(),
      comment: String((entry && entry.comment) || '').trim(),
      lessonSummary: String((entry && entry.lessonSummary) || '').trim(),
      createdAt: new Date(nowMs).toLocaleString('ko-KR'),
      createdAtMs: nowMs,
    };
    if (!record.comment) {
      throw new Error('전달할 의견 내용을 입력해 주세요.');
    }

    const list = getLocalFeedbackList().filter(x => x && x.id !== record.id);
    list.unshift(record);
    localStorage.setItem(LS_FEEDBACK, JSON.stringify(list.slice(0, 200)));

    let syncedToCloud = false;
    if (isFirebaseEnabled()) {
      try {
        const res = await fetch(firestoreDocUrl('feedback', record.id), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fields: {
              id: { stringValue: record.id },
              authorName: { stringValue: record.authorName },
              authorRole: { stringValue: record.authorRole },
              inviteCodeUsed: { stringValue: record.inviteCodeUsed },
              rating: { integerValue: String(record.rating) },
              category: { stringValue: record.category },
              comment: { stringValue: record.comment },
              lessonSummary: { stringValue: record.lessonSummary },
              createdAt: { stringValue: record.createdAt },
              createdAtMs: { integerValue: String(record.createdAtMs) },
            },
          }),
        });
        syncedToCloud = Boolean(res && res.ok);
      } catch (_) {}
    }

    return { record, syncedToCloud };
  }

  async function listAllFeedbackForAdmin() {
    const mergedMap = new Map();
    getLocalFeedbackList().forEach(item => {
      if (item && item.id) mergedMap.set(item.id, item);
    });

    if (isFirebaseEnabled()) {
      try {
        const res = await fetch(firestoreDocUrl('feedback'));
        if (res.ok) {
          const data = await res.json();
          (data.documents || []).forEach(doc => {
            const f = doc.fields || {};
            const str = k => (f[k] && f[k].stringValue) || '';
            const num = k => +((f[k] && f[k].integerValue) || 0);
            const id = str('id');
            if (id) {
              mergedMap.set(id, {
                id,
                authorName: str('authorName') || '익명 교사',
                authorRole: str('authorRole') || '교사',
                inviteCodeUsed: str('inviteCodeUsed'),
                rating: num('rating') || 5,
                category: str('category') || '전반적 의견',
                comment: str('comment'),
                lessonSummary: str('lessonSummary'),
                createdAt: str('createdAt'),
                createdAtMs: num('createdAtMs') || 0,
              });
            }
          });
        }
      } catch (_) {}
    }

    return Array.from(mergedMap.values()).sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
  }

  /* ---------------- 6. 관리자 세션 인증 (교과 핵심역량 편집 등 관리자 전용 기능) ---------------- */
  const SS_ADMIN_AUTH = 'dd_elementary_admin_verified_v3';

  function isAdminAuthenticated() {
    try { return sessionStorage.getItem(SS_ADMIN_AUTH) === '1'; }
    catch (_) { return false; }
  }

  function verifyAdminPasscode(pass) {
    const expected = getAdminCfg().adminPasscode || 'admin2026';
    const ok = String(pass || '') === String(expected);
    try {
      if (ok) sessionStorage.setItem(SS_ADMIN_AUTH, '1');
      else sessionStorage.removeItem(SS_ADMIN_AUTH);
    } catch (_) {}
    return ok;
  }

  function clearAdminAuth() {
    try { sessionStorage.removeItem(SS_ADMIN_AUTH); } catch (_) {}
  }

  /* ---------------- 7. 로그인 계정 연동 학교도서관 장서 저장·동기화 (IndexedDB/localStorage + Firestore 500권 분할) ---------------- */
  const HOLDINGS_CHUNK_SIZE = 500;
  const HOLDINGS_IDB_NAME = 'dd_elementary_holdings_db_v1';
  const HOLDINGS_IDB_STORE = 'holdings';
  const LS_HOLDINGS_PREFIX = 'dd_elementary_holdings_local_v1_';

  function holdingsScopeKey(userOpt) {
    const u = userOpt !== undefined ? userOpt : getCurrentUser();
    if (u && u.userId && !u.isGuest) return 'member_' + String(u.userId).toLowerCase();
    return 'guest_local';
  }

  function yieldTick() {
    return new Promise(resolve => setTimeout(resolve, 0));
  }

  function openHoldingsIdb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB 미지원'));
      try {
        const req = indexedDB.open(HOLDINGS_IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(HOLDINGS_IDB_STORE)) {
            db.createObjectStore(HOLDINGS_IDB_STORE, { keyPath: 'scopeKey' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('IndexedDB 열기 실패'));
      } catch (err) {
        reject(err);
      }
    });
  }

  async function saveLocalHoldings(record, userOpt) {
    const scopeKey = holdingsScopeKey(userOpt);
    const payload = { ...record, scopeKey };
    let savedIdb = false;
    try {
      const db = await openHoldingsIdb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(HOLDINGS_IDB_STORE, 'readwrite');
        tx.objectStore(HOLDINGS_IDB_STORE).put(payload);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('IndexedDB 저장 실패'));
      });
      db.close();
      savedIdb = true;
    } catch (_) {}

    // IndexedDB 실패 시 또는 소용량(<2500권) 보조 백업으로 localStorage 저장
    if (!savedIdb || (Array.isArray(record.rows) && record.rows.length <= 2500)) {
      try {
        localStorage.setItem(LS_HOLDINGS_PREFIX + scopeKey, JSON.stringify(payload));
      } catch (_) {
        // 대용량으로 localStorage 한도 초과 시 IndexedDB만 사용
        if (savedIdb) {
          try { localStorage.removeItem(LS_HOLDINGS_PREFIX + scopeKey); } catch (__) {}
        }
      }
    } else {
      try { localStorage.removeItem(LS_HOLDINGS_PREFIX + scopeKey); } catch (_) {}
    }
    return payload;
  }

  async function loadLocalHoldings(userOpt) {
    const scopeKey = holdingsScopeKey(userOpt);
    try {
      const db = await openHoldingsIdb();
      const hit = await new Promise((resolve, reject) => {
        const tx = db.transaction(HOLDINGS_IDB_STORE, 'readonly');
        const req = tx.objectStore(HOLDINGS_IDB_STORE).get(scopeKey);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error || new Error('IndexedDB 조회 실패'));
      });
      db.close();
      if (hit && Array.isArray(hit.rows)) return hit;
    } catch (_) {}

    try {
      const raw = localStorage.getItem(LS_HOLDINGS_PREFIX + scopeKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.rows)) return parsed;
      }
    } catch (_) {}
    return null;
  }

  async function deleteLocalHoldings(userOpt) {
    const scopeKey = holdingsScopeKey(userOpt);
    try {
      const db = await openHoldingsIdb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(HOLDINGS_IDB_STORE, 'readwrite');
        tx.objectStore(HOLDINGS_IDB_STORE).delete(scopeKey);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('IndexedDB 삭제 실패'));
      });
      db.close();
    } catch (_) {}
    try { localStorage.removeItem(LS_HOLDINGS_PREFIX + scopeKey); } catch (_) {}
  }

  function holdingsMetaDocId(userId) {
    return `${String(userId).toLowerCase()}_holdings_meta`;
  }

  function holdingsChunkDocId(userId, oneBasedIdx) {
    return `${String(userId).toLowerCase()}_holdings_${String(oneBasedIdx).padStart(4, '0')}`;
  }

  function translateNetworkError(err, status) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return '오프라인 상태여서 이 기기에만 저장되었습니다. 인터넷 연결이 복구되면 자동으로 다시 동기화합니다.';
    }
    if (status === 403 || status === 401) {
      return `서버 접근 권한 오류(HTTP ${status})로 계정에 저장하지 못했습니다. 이 기기에서는 계속 사용할 수 있습니다.`;
    }
    if (status === 413 || status === 400) {
      return `장서 데이터 크기 또는 형식 오류(HTTP ${status})로 동기화에 실패했습니다.`;
    }
    if (status) {
      return `서버 응답 오류(HTTP ${status})로 동기화에 실패했습니다. 잠시 후 다시 시도해 주세요.`;
    }
    const msg = String((err && err.message) || '');
    if (/Failed to fetch|NetworkError|Load failed|AbortError/i.test(msg)) {
      return '네트워크 연결이 원활하지 않아 이 기기에만 저장되었습니다. 연결이 복구되면 자동으로 다시 동기화합니다.';
    }
    return `동기화 중 오류가 발생했습니다(${msg || '알 수 없는 오류'}). 이 기기 저장본으로 계속 작동합니다.`;
  }

  /** 원격 장서 목록 메타데이터 조회 (404이면 null 반환, 통신 실패 시 throw) */
  async function fetchRemoteHoldingsMeta(userId) {
    if (!userId || !isFirebaseEnabled()) return null;
    const res = await fetch(firestoreDocUrl('holdings', holdingsMetaDocId(userId)));
    if (res.status === 404) return null;
    if (!res.ok) {
      const e = new Error(translateNetworkError(null, res.status));
      e.httpStatus = res.status;
      throw e;
    }
    const doc = await res.json();
    const f = doc.fields || {};
    const str = k => (f[k] && f[k].stringValue) || '';
    const num = k => +((f[k] && f[k].integerValue) || 0);
    const totalBooks = num('totalBooks');
    const chunkCount = num('chunkCount');
    if (!chunkCount && !totalBooks) return null;
    return {
      ownerId: str('ownerId') || String(userId).toLowerCase(),
      fileName: str('fileName') || '장서목록.csv',
      encoding: str('encoding') || 'UTF-8',
      totalBooks,
      uploadedAt: str('uploadedAt'),
      uploadedAtMs: num('uploadedAtMs'),
      chunkCount,
      chunkSize: num('chunkSize') || HOLDINGS_CHUNK_SIZE,
      fingerprint: str('fingerprint'),
    };
  }

  /** 원격 장서 조각 전체 다운로드 및 병합 (병렬 4개씩 · UI 멈춤 방지) */
  async function downloadRemoteHoldings(userId, metaOpt, onProgress) {
    const meta = metaOpt || (await fetchRemoteHoldingsMeta(userId));
    if (!meta) return null;
    const totalChunks = Math.max(0, +meta.chunkCount || 0);
    const chunkRows = new Array(totalChunks);
    const BATCH = 4;
    let done = 0;

    for (let start = 0; start < totalChunks; start += BATCH) {
      const tasks = [];
      for (let i = start; i < Math.min(totalChunks, start + BATCH); i++) {
        const chunkNo = i + 1;
        tasks.push(
          fetch(firestoreDocUrl('holdings', holdingsChunkDocId(userId, chunkNo))).then(async res => {
            if (!res.ok) {
              const e = new Error(translateNetworkError(null, res.status));
              e.httpStatus = res.status;
              throw e;
            }
            const doc = await res.json();
            const rawJson = (doc.fields && doc.fields.rowsJson && doc.fields.rowsJson.stringValue) || '[]';
            chunkRows[i] = JSON.parse(rawJson);
            done++;
            if (typeof onProgress === 'function') onProgress(done, totalChunks);
          })
        );
      }
      await Promise.all(tasks);
      await yieldTick();
    }

    const rows = [];
    for (let i = 0; i < chunkRows.length; i++) {
      const part = chunkRows[i];
      if (Array.isArray(part)) {
        for (let j = 0; j < part.length; j++) rows.push(part[j]);
      }
    }

    return {
      fileName: meta.fileName,
      encoding: meta.encoding,
      totalBooks: rows.length,
      uploadedAt: meta.uploadedAt,
      uploadedAtMs: meta.uploadedAtMs,
      chunkCount: totalChunks,
      fingerprint: meta.fingerprint,
      syncStatus: 'synced',
      syncError: '',
      rows,
    };
  }

  /** 장서 저장 (로컬 즉시 저장 + 로그인 회원일 경우 Firestore 500권 단위 분할 저장) */
  async function saveMemberHoldings(compactRecord, onProgress) {
    const user = getCurrentUser();
    const rows = Array.isArray(compactRecord && compactRecord.rows) ? compactRecord.rows : [];
    const chunkCount = Math.ceil(rows.length / HOLDINGS_CHUNK_SIZE);
    const baseRecord = {
      fileName: compactRecord.fileName || '장서목록.csv',
      encoding: compactRecord.encoding || 'UTF-8',
      totalBooks: rows.length,
      uploadedAt: compactRecord.uploadedAt || new Date().toLocaleString('ko-KR'),
      uploadedAtMs: compactRecord.uploadedAtMs || Date.now(),
      chunkCount,
      fingerprint: compactRecord.fingerprint || '',
      syncStatus: 'local_only',
      syncError: '',
      rows,
    };

    // 1) 항상 로컬(IndexedDB/localStorage)에 먼저 저장
    await saveLocalHoldings(baseRecord, user);

    // 2) 비회원이거나 Firebase 미연결 시 로컬 저장으로 완료
    if (!user || user.isGuest) {
      return { ok: true, syncStatus: 'local_only', syncError: '', chunkCount, record: baseRecord };
    }
    if (!isFirebaseEnabled()) {
      const reason = 'Firebase 클라우드 설정이 비어 있어 이 기기에만 저장되었습니다.';
      baseRecord.syncStatus = 'failed';
      baseRecord.syncError = reason;
      await saveLocalHoldings(baseRecord, user);
      return { ok: false, syncStatus: 'failed', syncError: reason, chunkCount, record: baseRecord };
    }

    try {
      // 이전 조각 개수 확인 (줄어든 경우 잔여 조각 정리용)
      let prevChunkCount = 0;
      try {
        const prevMeta = await fetchRemoteHoldingsMeta(user.userId);
        if (prevMeta) prevChunkCount = prevMeta.chunkCount || 0;
      } catch (_) {}

      // 3) 500권 단위 조각을 병렬 4개씩 업로드 (매니페스트보다 먼저 저장해 원자성 확보)
      const BATCH = 4;
      let uploaded = 0;
      for (let start = 0; start < chunkCount; start += BATCH) {
        const tasks = [];
        for (let i = start; i < Math.min(chunkCount, start + BATCH); i++) {
          const chunkNo = i + 1;
          const slice = rows.slice(i * HOLDINGS_CHUNK_SIZE, (i + 1) * HOLDINGS_CHUNK_SIZE);
          tasks.push(
            fetch(firestoreDocUrl('holdings', holdingsChunkDocId(user.userId, chunkNo)), {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                fields: {
                  ownerId: { stringValue: String(user.userId) },
                  chunkIndex: { integerValue: String(chunkNo) },
                  totalChunks: { integerValue: String(chunkCount) },
                  uploadedAtMs: { integerValue: String(baseRecord.uploadedAtMs) },
                  rowsJson: { stringValue: JSON.stringify(slice) },
                },
              }),
            }).then(res => {
              if (!res.ok) {
                const e = new Error(translateNetworkError(null, res.status));
                e.httpStatus = res.status;
                throw e;
              }
              uploaded++;
              if (typeof onProgress === 'function') onProgress(uploaded, chunkCount);
            })
          );
        }
        await Promise.all(tasks);
        await yieldTick();
      }

      // 4) 목록 메타데이터 문서를 마지막에 저장 (커밋)
      const metaRes = await fetch(firestoreDocUrl('holdings', holdingsMetaDocId(user.userId)), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            ownerId: { stringValue: String(user.userId) },
            fileName: { stringValue: baseRecord.fileName },
            encoding: { stringValue: baseRecord.encoding },
            totalBooks: { integerValue: String(baseRecord.totalBooks) },
            uploadedAt: { stringValue: baseRecord.uploadedAt },
            uploadedAtMs: { integerValue: String(baseRecord.uploadedAtMs) },
            chunkCount: { integerValue: String(chunkCount) },
            chunkSize: { integerValue: String(HOLDINGS_CHUNK_SIZE) },
            fingerprint: { stringValue: baseRecord.fingerprint },
          },
        }),
      });
      if (!metaRes.ok) {
        const e = new Error(translateNetworkError(null, metaRes.status));
        e.httpStatus = metaRes.status;
        throw e;
      }

      // 5) 이전보다 조각 수가 줄었다면 남은 옛 조각 정리 (best-effort)
      if (prevChunkCount > chunkCount) {
        for (let k = chunkCount + 1; k <= prevChunkCount; k++) {
          fetch(firestoreDocUrl('holdings', holdingsChunkDocId(user.userId, k)), { method: 'DELETE' }).catch(() => {});
        }
      }

      baseRecord.syncStatus = 'synced';
      baseRecord.syncError = '';
      await saveLocalHoldings(baseRecord, user);
      return { ok: true, syncStatus: 'synced', syncError: '', chunkCount, record: baseRecord };
    } catch (err) {
      const reason = translateNetworkError(err, err && err.httpStatus);
      baseRecord.syncStatus = 'failed';
      baseRecord.syncError = reason;
      await saveLocalHoldings(baseRecord, user);
      return { ok: false, syncStatus: 'failed', syncError: reason, chunkCount, record: baseRecord };
    }
  }

  /**
   * 로그인 직후 / 장서 화면 열기 / 온라인 복구 시 동기화 판별
   * - 서버와 로컬이 같으면 그대로 사용
   * - 로컬에만 있고 서버에 없으면 'local_only_prompt' 반환 ("내 계정에 저장할까요?")
   * - 서버에만 있고 로컬에 없으면 자동 다운로드 후 'loaded_remote' 반환
   * - 서로 다르면 말없이 덮어쓰지 않고 'conflict' 반환 (사용자가 선택)
   */
  async function syncMemberHoldings(onProgress) {
    const user = getCurrentUser();
    const localRec = await loadLocalHoldings(user);

    if (!user || user.isGuest) {
      return {
        status: localRec ? 'guest_local' : 'none',
        record: localRec || null,
        remoteMeta: null,
        message: '',
      };
    }

    if (!isFirebaseEnabled()) {
      return {
        status: localRec ? 'offline_local' : 'none',
        record: localRec || null,
        remoteMeta: null,
        message: 'Firebase 설정이 없어 이 기기 저장본을 사용합니다.',
      };
    }

    try {
      const remoteMeta = await fetchRemoteHoldingsMeta(user.userId);

      if (!localRec && !remoteMeta) {
        return { status: 'none', record: null, remoteMeta: null, message: '' };
      }

      if (localRec && !remoteMeta) {
        // 이전에 실패해서 pending이었던 경우 온라인 복구 시 자동 재동기화 시도 가능, 그 외엔 사용자에게 질문
        return {
          status: 'local_only_prompt',
          record: { ...localRec, syncStatus: localRec.syncStatus === 'failed' ? 'failed' : 'local_only' },
          remoteMeta: null,
          message: '이 기기에만 저장된 장서 목록이 있습니다. 내 계정에 저장할까요?',
        };
      }

      if (!localRec && remoteMeta) {
        const downloaded = await downloadRemoteHoldings(user.userId, remoteMeta, onProgress);
        if (downloaded) {
          await saveLocalHoldings(downloaded, user);
          return {
            status: 'loaded_remote',
            record: downloaded,
            remoteMeta,
            message: `장서 ${downloaded.totalBooks.toLocaleString()}권을 불러왔습니다 (올린 날: ${downloaded.uploadedAt || '기록 없음'})`,
          };
        }
        return { status: 'none', record: null, remoteMeta: null, message: '' };
      }

      // 둘 다 존재하는 경우 지문(또는 올린 시각+파일명+권수) 비교
      const sameData = (localRec.fingerprint && remoteMeta.fingerprint && localRec.fingerprint === remoteMeta.fingerprint)
        || (localRec.uploadedAtMs === remoteMeta.uploadedAtMs && localRec.fileName === remoteMeta.fileName && localRec.totalBooks === remoteMeta.totalBooks);

      if (sameData) {
        const syncedRec = { ...localRec, syncStatus: 'synced', syncError: '' };
        await saveLocalHoldings(syncedRec, user);
        return { status: 'synced', record: syncedRec, remoteMeta, message: '' };
      }

      // 서로 다르면 말없이 덮어쓰지 않고 선택하게 함 (최신 쪽 표시 정보 포함)
      return {
        status: 'conflict',
        record: { ...localRec, syncStatus: 'conflict' },
        remoteMeta,
        newerSide: (remoteMeta.uploadedAtMs || 0) >= (localRec.uploadedAtMs || 0) ? 'remote' : 'local',
        message: '이 기기의 장서와 계정에 저장된 장서가 서로 다릅니다. 어느 쪽을 사용할지 선택해 주세요.',
      };
    } catch (err) {
      const reason = translateNetworkError(err, err && err.httpStatus);
      if (localRec) {
        const offRec = { ...localRec, syncStatus: 'failed', syncError: reason };
        await saveLocalHoldings(offRec, user);
        return { status: 'offline_local', record: offRec, remoteMeta: null, message: reason };
      }
      return { status: 'offline_empty', record: null, remoteMeta: null, message: reason };
    }
  }

  /** 장서 삭제 (scope: 'local' = 이 기기만 | 'both' = 이 기기 + 계정 클라우드 모두) */
  async function deleteMemberHoldings(scope) {
    const user = getCurrentUser();
    const delScope = scope === 'both' ? 'both' : 'local';
    let localRec = null;
    try { localRec = await loadLocalHoldings(user); } catch (_) {}

    await deleteLocalHoldings(user);

    if (delScope === 'both' && user && !user.isGuest && isFirebaseEnabled()) {
      try {
        let chunkCount = (localRec && localRec.chunkCount) || 0;
        try {
          const meta = await fetchRemoteHoldingsMeta(user.userId);
          if (meta && meta.chunkCount) chunkCount = Math.max(chunkCount, meta.chunkCount);
        } catch (_) {}

        const metaDel = await fetch(firestoreDocUrl('holdings', holdingsMetaDocId(user.userId)), { method: 'DELETE' });
        if (!metaDel.ok && metaDel.status !== 404) {
          throw new Error(translateNetworkError(null, metaDel.status));
        }

        const BATCH = 4;
        for (let start = 1; start <= chunkCount; start += BATCH) {
          const jobs = [];
          for (let i = start; i <= Math.min(chunkCount, start + BATCH - 1); i++) {
            jobs.push(fetch(firestoreDocUrl('holdings', holdingsChunkDocId(user.userId, i)), { method: 'DELETE' }).catch(() => {}));
          }
          await Promise.all(jobs);
        }
        return { ok: true, cloudDeleted: true, error: '' };
      } catch (err) {
        return { ok: false, cloudDeleted: false, error: translateNetworkError(err, err && err.httpStatus) };
      }
    }
    return { ok: true, cloudDeleted: false, error: '' };
  }

  /* ---------------- 8. 교과 핵심역량 관리자 편집 저장·동기화 (전체 이용자 공용 · Firestore + localStorage) ---------------- */
  const LS_COMP_OVERRIDES = 'dd_elementary_competency_overrides_v3';

  function getLocalCompetencyOverrides() {
    try {
      const parsed = JSON.parse(localStorage.getItem(LS_COMP_OVERRIDES) || '{}');
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveLocalCompetencyOverrides(map) {
    try { localStorage.setItem(LS_COMP_OVERRIDES, JSON.stringify(map || {})); } catch (_) {}
  }

  async function loadAllCompetencyOverrides() {
    const merged = { ...getLocalCompetencyOverrides() };
    if (isFirebaseEnabled()) {
      try {
        const res = await fetch(firestoreDocUrl('competencies'));
        if (res.ok) {
          const data = await res.json();
          const remoteMap = {};
          (data.documents || []).forEach(doc => {
            const f = doc.fields || {};
            const str = k => (f[k] && f[k].stringValue) || '';
            const subjKey = str('subjectKey');
            const json = str('competenciesJson');
            if (subjKey && json) {
              try {
                const list = JSON.parse(json);
                if (Array.isArray(list)) {
                  remoteMap[subjKey] = {
                    subjectKey: subjKey,
                    competencies: list,
                    updatedAt: str('updatedAt'),
                    updatedBy: str('updatedBy'),
                  };
                }
              } catch (_) {}
            }
          });
          // 서버 응답 성공 시 서버 정본을 우선 반영 (관리자가 다른 컴퓨터에서 원래대로 복구한 경우도 반영)
          saveLocalCompetencyOverrides(remoteMap);
          return remoteMap;
        }
      } catch (_) {}
    }
    return merged;
  }

  async function saveCompetencyOverride(subjectKey, competenciesList) {
    if (!isAdminAuthenticated()) {
      throw new Error('관리자 인증이 필요합니다. 먼저 관리자 비밀번호로 인증해 주세요.');
    }
    const cleanKey = String(subjectKey || '').trim();
    if (!cleanKey) throw new Error('교과 정보가 올바르지 않습니다.');
    const norm = (global.Util && global.Util.normalizeCompetencies)
      ? global.Util.normalizeCompetencies(competenciesList)
      : (competenciesList || []).filter(c => c && c.name).map(c => ({ name: String(c.name).trim(), desc: String(c.desc || '').trim() }));

    const user = getCurrentUser();
    const record = {
      subjectKey: cleanKey,
      competencies: norm,
      updatedAt: new Date().toLocaleString('ko-KR'),
      updatedBy: (user && user.name) || '관리자',
    };

    const map = getLocalCompetencyOverrides();
    map[cleanKey] = record;
    saveLocalCompetencyOverrides(map);

    let syncedToCloud = false;
    let error = '';
    if (isFirebaseEnabled()) {
      try {
        const res = await fetch(firestoreDocUrl('competencies', `subject_${cleanKey}`), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fields: {
              subjectKey: { stringValue: record.subjectKey },
              competenciesJson: { stringValue: JSON.stringify(record.competencies) },
              updatedAt: { stringValue: record.updatedAt },
              updatedBy: { stringValue: record.updatedBy },
            },
          }),
        });
        if (res.ok) syncedToCloud = true;
        else error = translateNetworkError(null, res.status);
      } catch (err) {
        error = translateNetworkError(err);
      }
    }
    return { ok: true, syncedToCloud, error, record };
  }

  async function resetCompetencyOverride(subjectKey) {
    if (!isAdminAuthenticated()) {
      throw new Error('관리자 인증이 필요합니다.');
    }
    const cleanKey = String(subjectKey || '').trim();
    const map = getLocalCompetencyOverrides();
    delete map[cleanKey];
    saveLocalCompetencyOverrides(map);

    let syncedToCloud = false;
    let error = '';
    if (isFirebaseEnabled()) {
      try {
        const res = await fetch(firestoreDocUrl('competencies', `subject_${cleanKey}`), { method: 'DELETE' });
        if (res.ok || res.status === 404) syncedToCloud = true;
        else error = translateNetworkError(null, res.status);
      } catch (err) {
        error = translateNetworkError(err);
      }
    }
    return { ok: true, syncedToCloud, error };
  }

  global.AuthStore = {
    getCurrentUser,
    isAuthorized,
    enterAsGuest,
    registerTeacher,
    loginTeacher,
    logoutTeacher,
    listAllUsersForAdmin,
    submitBetaFeedback,
    listAllFeedbackForAdmin,
    getMyLessons,
    saveMyLesson,
    deleteMyLesson,
    getValidCodes,
    addInviteCode,
    removeInviteCode,
    isFirebaseEnabled,
    // 관리자 인증
    isAdminAuthenticated,
    verifyAdminPasscode,
    clearAdminAuth,
    // 장서 동기화 (IndexedDB + Firestore 500권 분할)
    HOLDINGS_CHUNK_SIZE,
    holdingsScopeKey,
    saveLocalHoldings,
    loadLocalHoldings,
    deleteLocalHoldings,
    fetchRemoteHoldingsMeta,
    downloadRemoteHoldings,
    saveMemberHoldings,
    syncMemberHoldings,
    deleteMemberHoldings,
    // 교과 핵심역량 전체 이용자 편집 동기화
    getLocalCompetencyOverrides,
    loadAllCompetencyOverrides,
    saveCompetencyOverride,
    resetCompetencyOverride,
  };
})(window);
