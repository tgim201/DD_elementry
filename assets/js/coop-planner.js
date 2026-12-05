/* =====================================================================
 *  협력수업 사전 협의표 · 학기별 일정표 모듈 (coop-planner.js)
 *  - Track A(교과 × 사서교사 협력수업) 전용 A4 한 장 사전 협의표 생성·인쇄
 *  - 1차시·2차시 분리형 차시별 담당 교사 구분 표시
 *  - 학기별 일정표 날짜순 정렬 + 같은 날짜·교시 도서관 예약 중복 알림
 *  - 브라우저 안전 저장(localStorage 차단 시 메모리 폴백) + JSON 내보내기/가져오기
 * ===================================================================== */
(function (global) {
  'use strict';

  const { esc } = global.Util;
  const STORAGE_KEY = 'dd_elementary_coop_schedule_v1';
  let memoryFallback = [];

  function safeLoadList() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [...memoryFallback];
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memoryFallback = parsed;
        return parsed;
      }
      return [];
    } catch (_) {
      return [...memoryFallback];
    }
  }

  function safeSaveList(list) {
    memoryFallback = Array.isArray(list) ? list : [];
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryFallback));
      return true;
    } catch (_) {
      return false;
    }
  }

  /** 현재 지도안(plan)에서 기본 사전 협의표 데이터 구성 */
  function createDraftFromPlan(plan) {
    const isSplit = !!(plan && plan.scheduleModel === 'split_2session');
    const selectedBooks = Array.isArray(plan && plan.selectedLibraryBooks) ? plan.selectedLibraryBooks : [];
    const booksText = selectedBooks.length
      ? selectedBooks.map(b => `${b.title}${b.callNo ? ` (${b.callNo})` : ''}`).join(', ')
      : (plan && plan.kdcRecommendations && plan.kdcRecommendations[0]
        ? `KDC ${plan.kdcRecommendations[0].code}번대(${plan.kdcRecommendations[0].name}) 서가 도서`
        : '주제 관련 도서관 도서');

    return {
      id: `coop_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      date: new Date().toISOString().slice(0, 10),
      period: '2교시',
      grade: plan ? plan.grade : 4,
      classLabel: '',
      subjectName: plan ? plan.subjectShort : '',
      areaName: plan ? plan.areaName : '',
      topic: plan ? plan.topic : '',
      scheduleModel: isSplit ? 'split_2session' : 'single_1session',
      subjectStdCode: plan && plan.subjectStandard ? plan.subjectStandard.code : '',
      subjectStdText: plan && plan.subjectStandard ? plan.subjectStandard.text : '',
      libraryStdCode: plan && plan.libraryStandard ? plan.libraryStandard.code : '',
      libraryStdText: plan && plan.libraryStandard ? plan.libraryStandard.text : '',
      place: isSplit ? '1차시: 학급 교실 / 2차시: 학교도서관' : '학교도서관',
      libraryReserved: true,
      session1Teacher: isSplit ? '담임(교과)교사' : '담임(교과)교사 · 사서교사 공동',
      session2Teacher: isSplit ? '사서교사' : '',
      subjectTeacherRole: isSplit
        ? '1차시 수업 진행: 단원 개념 도입, 핵심 개념 탐구 전략 안내, 2차시 도서관 탐구 질문 정리'
        : '도입 동기유발, 교과 핵심 개념 설명, 모둠 순회 지도 및 교과 성취기준 관찰 평가',
      librarianRole: isSplit
        ? '2차시 수업 진행: 주제 도서·서가 안내, 정보활용·독서 전략 지도, 출처 표기 및 산출물 정리'
        : '주제 도서·KDC 서가 준비, 자료 탐색·독서 전략 시범, 출처 표기 및 정보활용 평가',
      materialsDevices: `• 준비 도서: ${booksText}\n• 활동지·교구: 수업 활동지, 색연필, 포스트잇 (필요 시 태블릿)`,
      studentSupport: '예) 읽기 속도가 느린 모둠을 위한 큰 글자 활동지 준비, 짝 읽기 배려 (※ 학생 실명 입력 금지)',
      assessmentShare: '교과교사: 교과 핵심 개념 이해 평가 / 사서교사: 자료 탐색·출처 표기 과정 평가',
      postLessonMemo: '',
      updatedAt: new Date().toISOString(),
    };
  }

  /** 날짜·교시순 정렬 */
  function sortEntries(entries) {
    return [...(entries || [])].sort((a, b) => {
      const da = String(a.date || '9999-99-99');
      const db = String(b.date || '9999-99-99');
      if (da !== db) return da.localeCompare(db);
      return String(a.period || '').localeCompare(String(b.period || ''), 'ko');
    });
  }

  /**
   * 같은 날짜·같은 교시에 도서관 예약(libraryReserved=true)이 겹치는 일정 감지
   * @returns {Map<string, Array>} key = `${date}|${period}` -> 겹치는 항목 배열
   */
  function detectLibraryConflicts(entries) {
    const groups = {};
    (entries || []).forEach(item => {
      if (!item || !item.libraryReserved || !item.date || !item.period) return;
      const key = `${String(item.date).trim()}|${String(item.period).trim()}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    const conflicts = {};
    Object.entries(groups).forEach(([k, arr]) => {
      if (arr.length >= 2) conflicts[k] = arr;
    });
    return conflicts;
  }

  function listSchedules() {
    return sortEntries(safeLoadList());
  }

  function saveScheduleEntry(entry) {
    const list = safeLoadList();
    const clean = {
      ...entry,
      id: entry.id || `coop_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: new Date().toISOString(),
    };
    const idx = list.findIndex(x => x.id === clean.id);
    if (idx >= 0) list[idx] = clean;
    else list.push(clean);
    const persisted = safeSaveList(list);
    return { entry: clean, list: sortEntries(list), persisted };
  }

  function deleteScheduleEntry(id) {
    const list = safeLoadList().filter(x => x.id !== id);
    safeSaveList(list);
    return sortEntries(list);
  }

  function clearAllSchedules() {
    safeSaveList([]);
  }

  /** 두 교사가 파일을 주고받을 수 있는 JSON 내보내기 */
  function exportScheduleJson() {
    const list = listSchedules();
    return JSON.stringify({
      format: 'dd_elementary_coop_schedule',
      version: 1,
      exportedAt: new Date().toISOString(),
      entries: list,
    }, null, 2);
  }

  /** JSON 파일 가져오기 (기존 목록과 id 기준 병합 또는 교체) */
  function importScheduleJson(jsonText, replaceAll) {
    const parsed = JSON.parse(String(jsonText || ''));
    const incoming = Array.isArray(parsed)
      ? parsed
      : (parsed && Array.isArray(parsed.entries) ? parsed.entries : null);
    if (!incoming) {
      throw new Error('올바른 협력수업 일정표 JSON 형식이 아닙니다.');
    }
    const valid = incoming.filter(it => it && typeof it === 'object' && (it.topic || it.date));
    let nextList;
    if (replaceAll) {
      nextList = valid;
    } else {
      const cur = safeLoadList();
      const map = new Map(cur.map(x => [x.id, x]));
      valid.forEach((it, idx) => {
        const id = it.id || `coop_imp_${Date.now()}_${idx}`;
        map.set(id, { ...it, id });
      });
      nextList = Array.from(map.values());
    }
    safeSaveList(nextList);
    return { importedCount: valid.length, totalCount: nextList.length, list: sortEntries(nextList) };
  }

  /** A4 한 장 인쇄용 협력수업 사전 협의표 HTML 생성 */
  function buildConsultationPrintHtml(entry) {
    const isSplit = entry.scheduleModel === 'split_2session';
    return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<title>협력수업 사전 협의표 - ${esc(entry.topic || '초등 협력수업')}</title>
<style>
  @page { size: A4 portrait; margin: 12mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Malgun Gothic', '맑은 고딕', sans-serif; font-size: 11px; color: #111; line-height: 1.48; margin: 0; padding: 0; }
  .sheet { max-width: 186mm; margin: 0 auto; }
  .header { border-bottom: 2px solid #1e293b; padding-bottom: 6px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: flex-end; }
  .header h1 { margin: 0; font-size: 16px; color: #0f172a; }
  .header .meta { font-size: 10.5px; color: #334155; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 8px; table-layout: fixed; }
  th, td { border: 1px solid #475569; padding: 5px 7px; vertical-align: top; word-break: keep-all; }
  th { background: #f1f5f9; font-weight: 700; text-align: left; color: #0f172a; }
  .section-title { font-size: 12px; font-weight: 700; margin: 7px 0 4px; color: #0f172a; }
  .badge { display: inline-block; border: 1px solid #334155; border-radius: 3px; padding: 1px 6px; font-size: 10px; font-weight: 700; }
  .note { font-size: 9.5px; color: #475569; margin-top: 4px; }
  .memo-box { min-height: 52px; white-space: pre-wrap; }
  .pre { white-space: pre-wrap; }
  @media print { .no-print { display: none !important; } }
</style>
</head>
<body>
<div class="sheet">
  <div class="header">
    <div>
      <h1>교과 × 사서교사 협력수업 사전 협의표</h1>
      <div class="meta">형태: <span class="badge">${isSplit ? '2차시 분리 협력수업 (교과 1차시 + 사서 1차시)' : '1차시 통합 협력수업'}</span></div>
    </div>
    <div class="meta">작성일: ${esc(new Date().toISOString().slice(0, 10))}</div>
  </div>

  <table>
    <tbody>
      <tr>
        <th style="width:16%">학년 · 반</th>
        <td style="width:34%">${esc(entry.grade)}학년 ${esc(entry.classLabel || '(   )반')}</td>
        <th style="width:16%">수업 일시</th>
        <td style="width:34%">${esc(entry.date || '')} · ${esc(entry.period || '')}</td>
      </tr>
      <tr>
        <th>교과 · 영역</th>
        <td>${esc(entry.subjectName || '')}${entry.areaName ? ` (${esc(entry.areaName)})` : ''}</td>
        <th>장소 · 도서관 예약</th>
        <td>${esc(entry.place || '')} / <strong>${entry.libraryReserved ? '☑ 도서관 예약 완료' : '□ 예약 필요/미예약'}</strong></td>
      </tr>
      <tr>
        <th>수업 주제</th>
        <td colspan="3"><strong>${esc(entry.topic || '')}</strong></td>
      </tr>
      <tr>
        <th>교과 성취기준</th>
        <td colspan="3">${esc(entry.subjectStdCode || '')} ${esc(entry.subjectStdText || '')}</td>
      </tr>
      <tr>
        <th>도서관 성취기준</th>
        <td colspan="3">${esc(entry.libraryStdCode || '')} ${esc(entry.libraryStdText || '')}</td>
      </tr>
      ${isSplit ? `
      <tr>
        <th>차시별 담당 교사</th>
        <td colspan="3"><strong>[1차시]</strong> ${esc(entry.session1Teacher || '담임(교과)교사')} &nbsp;|&nbsp; <strong>[2차시]</strong> ${esc(entry.session2Teacher || '사서교사')}</td>
      </tr>` : ''}
    </tbody>
  </table>

  <div class="section-title">1. 교사별 역할 및 준비 사항</div>
  <table>
    <tbody>
      <tr>
        <th style="width:22%">${isSplit ? '담임(교과)교사 역할<br><small>(1차시 담당)</small>' : '담임(교과)교사 역할'}</th>
        <td class="pre">${esc(entry.subjectTeacherRole || '')}</td>
      </tr>
      <tr>
        <th>${isSplit ? '사서교사 역할<br><small>(2차시 담당)</small>' : '사서교사 역할'}</th>
        <td class="pre">${esc(entry.librarianRole || '')}</td>
      </tr>
      <tr>
        <th>준비 도서 · 기기 · 교구</th>
        <td class="pre">${esc(entry.materialsDevices || '')}</td>
      </tr>
    </tbody>
  </table>

  <div class="section-title">2. 학생 배려 · 평가 분담 · 수업 후 협의</div>
  <table>
    <tbody>
      <tr>
        <th style="width:22%">지원이 필요한 학생<br>배려 방법<br><small>(실명 기재 금지)</small></th>
        <td class="pre">${esc(entry.studentSupport || '')}</td>
      </tr>
      <tr>
        <th>평가 분담</th>
        <td class="pre">${esc(entry.assessmentShare || '')}</td>
      </tr>
      <tr>
        <th>수업 후 협의 메모</th>
        <td class="memo-box">${esc(entry.postLessonMemo || '')}</td>
      </tr>
    </tbody>
  </table>
  <div class="note">※ 개인정보 보호를 위해 학생의 실명·개인식별 정보는 협의표에 적지 않습니다. (초등 11교과 × 학교도서관 협력수업 설계 프로그램)</div>
</div>
</body>
</html>`;
  }

  /** 새 창으로 A4 한 장 협의표 인쇄 */
  function printConsultation(entry) {
    const html = buildConsultationPrintHtml(entry);
    const win = global.open('', '_blank', 'width=860,height=980');
    if (!win) {
      alert('팝업이 차단되어 인쇄 창을 열 수 없습니다. 브라우저 팝업 허용 후 다시 눌러 주세요.');
      return false;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    setTimeout(() => {
      try { win.focus(); win.print(); } catch (_) {}
    }, 250);
    return true;
  }

  global.CoopPlanner = {
    createDraftFromPlan,
    listSchedules,
    saveScheduleEntry,
    deleteScheduleEntry,
    clearAllSchedules,
    detectLibraryConflicts,
    exportScheduleJson,
    importScheduleJson,
    buildConsultationPrintHtml,
    printConsultation,
  };
})(window);
