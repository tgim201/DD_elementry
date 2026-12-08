/* =====================================================================
 *  내보내기 & 외부 AI 프롬프트 파이프라인 (exporters.js)
 *  - Markdown (.md) 다운로드
 *  - 한글(HWP) / MS Word 호환 문서 (.doc / .html) 다운로드
 *  - A4 인쇄 / PDF 저장 (전체 패키지 또는 현재 탭)
 *  - 3트랙 동적 시스템 프롬프트 생성 (guide.md 5.2절 명세)
 * ===================================================================== */
(function (global) {
  'use strict';
  const { esc } = global.Util;

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob(['\uFEFF' + content], { type: mimeType || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 200);
  }

  /* ---------------- 1. Markdown (.md) 변환 ---------------- */
  function toMarkdown(plan, text, worksheets, selection) {
    const sel = selection || { lesson: true, reading: true, worksheet: true };
    const lines = [];
    lines.push(`# ${plan.unitTitle} (${plan.trackTitle})`);
    lines.push('');

    if (sel.lesson !== false) {
      lines.push(`- **수업 트랙**: ${plan.trackBadge} (${plan.modelName})`);
      lines.push(`- **대상 학년**: 초등학교 ${plan.grade}학년 (${plan.gradeBand}학년군)`);
      lines.push(`- **관련 교과 / 영역**: ${plan.subjectName} — ${plan.areaName}`);
      if (plan.reviewMeta) {
        lines.push(`- **검토 상태**: 지도안(${plan.reviewMeta.planStatus}) · 읽기 자료(${plan.reviewMeta.readingStatus})`);
      }
      if (plan.subjectStandard) {
        lines.push(`- **교과 성취기준**: ${plan.subjectStandard.code} ${plan.subjectStandard.text}`);
      }
      if (plan.libraryStandard) {
        lines.push(`- **2022 도서관과 정보생활 성취기준**: ${plan.libraryStandard.code} ${plan.libraryStandard.text}`);
      }
      const compNames = (plan.competencies || []).map(c => global.Util.competencyName(c)).filter(Boolean);
      lines.push(`- **${plan.track === 'C' ? '도서관과 정보생활 교과 역량' : `${plan.subjectShort} 교과 핵심역량`}**: ${compNames.length ? compNames.join(', ') : '이 교과의 핵심역량 정보가 없습니다'}`);
      lines.push(`- **핵심 개념**: ${plan.conceptualFrame.macroConcepts.join(', ')}`);
      lines.push(`- **핵심 이해 문장(원리)**: ${plan.conceptualFrame.generalization}`);
      lines.push(`- **적용 수업 전략**: ${plan.strategies.map(s => s.name).join(' → ')}`);
      if (Array.isArray(plan.selectedLibraryBooks) && plan.selectedLibraryBooks.length) {
        const modeTag = plan.libraryCatalogResult && plan.libraryCatalogResult.mode === 'auto' ? '장서 자동 추천' : '교사 선택';
        lines.push(`- **수업용 도서 목록 (우리 학교도서관 장서 연동 · ${modeTag})**:`);
        plan.selectedLibraryBooks.forEach(b => {
          lines.push(`  - ${b.title}${b.author ? ` / ${b.author}` : ''}${b.publisher ? ` (${b.publisher}${b.year ? `, ${b.year}` : ''})` : ''}${b.callNo ? ` [청구기호: ${b.callNo}]` : ''}${b.matchReason ? ` — ${b.matchReason}` : ''}`);
        });
      } else if (plan.libraryCatalogResult && plan.libraryCatalogResult.catalogLoaded && plan.libraryCatalogResult.mode === 'none') {
        const topKdc = plan.kdcRecommendations && plan.kdcRecommendations[0];
        lines.push(`- **수업용 도서 목록 (우리 학교도서관 장서 연동)**: 연결된 장서(${plan.libraryCatalogResult.totalBooks}권)에서 본 차시 주제와 직접 일치하는 도서를 찾지 못했습니다.${topKdc ? ` 추천 서가 KDC ${topKdc.code}(${topKdc.name})을 직접 확인해 주세요.` : ''}`);
      }
      if (plan.track === 'A' && plan.cooperationDesignMeta) {
        const cm = plan.cooperationDesignMeta;
        lines.push(`- **도서관 협력수업 단계**: ${cm.cooperationLevel.label}`);
        lines.push(`- **도서관 탐구활동 유형**: ${cm.infoActivities.map(a => a.label).join(' · ')}`);
        lines.push(`- **교사 간 협력수업 형태**: ${cm.coTeachingApproach.label} (교과교사 ${cm.roleBalance.subjectTeacherRatio}% : 사서교사 ${cm.roleBalance.librarianTeacherRatio}%)`);
        lines.push(`- **시간표 운영 방식**: ${cm.scheduleModel.label} (${cm.scheduleModel.durationText})`);
        lines.push(`- **디지털·도서관 도구 활용**: ${cm.picratIntegration.surfaceLabel} — ${cm.picratIntegration.toolExamples.join(', ')}`);
        lines.push(`- **학생 맞춤형 배려**: ${cm.inclusiveSupportPlan.modeLabel}`);
      }
      lines.push('');
      lines.push(`## 1. 탐구 질문 체계`);
      lines.push(`- **사실적 질문**: ${plan.conceptualFrame.factualQ}`);
      lines.push(`- **개념적 질문**: ${plan.conceptualFrame.conceptualQ}`);
      lines.push(`- **논쟁적 질문**: ${plan.conceptualFrame.debatableQ}`);
      lines.push('');
      lines.push(`## 2. 차시 학습목표`);
      plan.objectives.forEach(o => lines.push(`- ${o}`));
      lines.push('');
      lines.push(`## 3. 교수·학습 과정안 (${plan.duration || '40분'})`);
      if (plan.track === 'A') {
        lines.push(`| 단계 (시간) | 적용 전략 | 교과교사 활동 | 사서교사 활동 | 학생 활동 | 자료 및 평가 |`);
        lines.push(`| :--- | :--- | :--- | :--- | :--- | :--- |`);
        plan.timeline.forEach(row => {
          lines.push(`| **${row.phase}**<br>${row.subPhase}<br>(${row.time}) | ${row.strategy.name} | ${(row.subjectTeacher || []).join('<br>')} | ${(row.librarianTeacher || []).join('<br>')} | ${(row.studentActivity || []).join('<br>')} | **자료**: ${(row.materials || []).join(', ')}<br>**평가**: ${row.assessment} |`);
        });
      } else {
        lines.push(`| 단계 (시간) | 적용 전략 | 교사 활동 | 학생 활동 | 자료 및 평가 |`);
        lines.push(`| :--- | :--- | :--- | :--- | :--- |`);
        plan.timeline.forEach(row => {
          lines.push(`| **${row.phase}**<br>${row.subPhase}<br>(${row.time}) | ${row.strategy.name} | ${(row.teacherActivity || []).join('<br>')} | ${(row.studentActivity || []).join('<br>')} | **자료**: ${(row.materials || []).join(', ')}<br>**평가**: ${row.assessment} |`);
        });
      }
      lines.push('');
    }

    if (sel.reading !== false) {
      lines.push(`## 4. 수업용 읽기 텍스트: 「${text.title}」`);
      lines.push(`> ${text.subtitle}${plan.track !== 'B' ? ` | 추천 서가 분류: KDC ${text.source.kdcCode} (${text.source.kdcName})` : ''}`);
      lines.push('');
      text.paragraphs.forEach(p => { lines.push(p); lines.push(''); });
      if (text.customSource || (text.source && text.source.citation)) {
        lines.push(`- **자료 출처**: ${text.customSource || text.source.citation}`);
        lines.push('');
      }
      lines.push(`### 핵심 어휘`);
      (text.vocab || []).forEach(v => lines.push(`- **${v.word}**: ${v.meaning}`));
      lines.push('');
      lines.push(`### 읽기 후 질문`);
      lines.push(`1. ${text.questions.factual}`);
      lines.push(`2. ${text.questions.inferential}`);
      lines.push(`3. ${text.questions.critical}`);
      lines.push('');
      const rawSearchCandidates = [
        ...(plan.contentElements && Array.isArray(plan.contentElements.knowledge) ? plan.contentElements.knowledge : []),
        plan.topic || '',
        plan.areaName || '',
      ].join(' ')
        .replace(/우리\s*고장/g, '우리고장')
        .replace(/지역\s*사회/g, '지역사회')
        .replace(/지역\s*문제/g, '지역문제')
        .replace(/문화\s*유산/g, '문화유산')
        .replace(/먹이\s*그물/g, '먹이그물')
        .replace(/생물\s*다양성/g, '생물다양성')
        .replace(/가짜\s*뉴스/g, '가짜뉴스')
        .replace(/\([^)]*\)/g, ' ')
        .split(/[\s·,\/\-]+/)
        .map(w => w.replace(/[^가-힣a-zA-Z0-9]/g, '').replace(/(으로부터|에서|으로|은|는|이|가|을|를|의|와|과|로|도)$/, ''))
        .filter(w => w.length >= 2 && !['초등', '어린이', '탐구', '이해', '방법', '모습', '생활', '우리', '알아보기', '찾기', '구분', '구별', '구성', '요소'].includes(w));
      const singleSearchWord = rawSearchCandidates[0] || '도서관';
      const searchQ = encodeURIComponent(singleSearchWord);
      lines.push(`### 수업 주제 연계 실제 도서 검색 (핵심 검색어: #${singleSearchWord})`);
      lines.push(`- [알라딘 '${singleSearchWord}' 도서 검색 바로가기](https://www.aladin.co.kr/search/wsearchresult.aspx?SearchTarget=Book&SearchWord=${searchQ})`);
      lines.push(`- [예스24 '${singleSearchWord}' 도서 검색 바로가기](https://www.yes24.com/Product/Search?domain=BOOK&query=${searchQ})`);
      lines.push(`- [교보문고 '${singleSearchWord}' 도서 검색 바로가기](https://search.kyobobook.co.kr/search?keyword=${searchQ})`);
      lines.push('');
    }

    if (sel.lesson !== false) {
      lines.push(`## 5. 과정중심 평가 기준표`);
      lines.push(`| 평가 요소 | 상 (매우 잘함) | 중 (잘함) | 하 (노력 요함) |`);
      lines.push(`| :--- | :--- | :--- | :--- |`);
      plan.rubric.forEach(r => {
        lines.push(`| **${r.criterion}** | ${r.high} | ${r.mid} | ${r.low} |`);
      });
      lines.push('');
    }

    if (sel.worksheet !== false) {
      lines.push(`## 6. 수록 활동지 목록`);
      (worksheets || []).forEach((w, i) => lines.push(`${i + 1}. [${w.category}] ${w.name} 활동지${w.mode === 'teacher' ? ' (교사용 예시답안본)' : ' (학생용)'}`));
    }

    if (sel.lesson !== false && plan.track === 'A' && plan.cooperationDesignMeta && plan.cooperationDesignMeta.quickConsultationChecklist) {
      const qc = plan.cooperationDesignMeta.quickConsultationChecklist;
      lines.push('');
      lines.push(`## 7. 교과교사 × 사서교사 5분 핵심 사전·사후 협의 체크리스트`);
      lines.push(`### [사전협의 (3분)]`);
      qc.preLesson3Min.forEach(item => lines.push(`- [ ] ${item}`));
      lines.push(`### [사후협의 (2분)]`);
      qc.postLesson2Min.forEach(item => lines.push(`- [ ] ${item}`));
    }
    return lines.join('\n');
  }

  /* ---------------- 2. 한글(HWP) · MS Word 호환 HTML 문서 ---------------- */
  function toHwpCompatibleHtml(containerSelector, title, selection) {
    const sel = selection || { lesson: true, reading: true, worksheet: true };
    const el = document.querySelector(containerSelector);
    let bodyHtml = '';

    if (el) {
      const clone = el.cloneNode(true);
      // 선택하지 않은 영역 제거, 선택한 영역은 모두 표시
      const sectionSelectors = {
        lesson: ['.print-section-plan', '#output-tab-plan'],
        reading: ['.print-section-text', '#output-tab-text'],
        worksheet: ['.print-section-worksheet', '#output-tab-worksheet'],
      };
      Object.entries(sectionSelectors).forEach(([key, selectors]) => {
        selectors.forEach(selector => {
          const panel = clone.querySelector(selector);
          if (!panel) return;
          if (sel[key] === false) {
            panel.remove();
          } else {
            panel.classList.remove('hidden');
            panel.style.display = 'block';
          }
        });
      });

      // 화면 전용 버튼·편집기·경고 배너·인터랙티브 요소 완전 제거
      clone.querySelectorAll('.no-print, .screen-only, .ws-overflow-alert, .reading-inline-editor, .ws-control-bar, .export-select-bar, .lib-catalog-panel, .coop-action-strip, button').forEach(node => node.remove());

      // 학생용 활동지에서는 교사 준비/검토 배지 숨김
      if (sel.worksheetMode !== 'teacher') {
        clone.querySelectorAll('.worksheet-page .review-badge-chip, .worksheet-page .ws-teacher-ans-box, .worksheet-page .ws-teacher-inline-ans').forEach(node => node.remove());
      } else {
        clone.querySelectorAll('.worksheet-page .review-badge-chip').forEach(node => node.remove());
      }

      // 첫 번째 영역이 아닌 경우 각 주요 섹션과 모든 활동지에 HWP/Word 호환 명시적 쪽 나눔 부여
      const wsPages = clone.querySelectorAll('.worksheet-page');
      wsPages.forEach((ws, idx) => {
        const forceBreak = (sel.lesson !== false || sel.reading !== false || idx > 0);
        if (forceBreak) {
          const prevStyle = ws.getAttribute('style') || '';
          ws.setAttribute('style', `${prevStyle}${prevStyle && !prevStyle.endsWith(';') ? ';' : ''}page-break-before: always; break-before: page;`);
        }
      });

      // Chromium innerHTML 직렬화가 page-break-before를 break-before로 축약할 수 있으므로 HWP/Word용 속성 보강
      bodyHtml = clone.innerHTML.replace(/break-before:\s*page;?/gi, 'page-break-before: always; break-before: page;');
    }

    const teacherCss = sel.worksheetMode === 'teacher'
      ? `.ws-teacher-ans-box { border: 1.5pt dashed #1e293b; background: #f8fafc; }\n  .ws-teacher-ans-tag { font-weight: bold; font-size: 8.5pt; color: #0f172a; margin-bottom: 3pt; }`
      : '';

    return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="ko">
<head>
<meta charset="utf-8">
<title>${esc(title || '초등 3트랙 수업설계 패키지')}</title>
<style>
  @page { size: A4 portrait; margin: 15mm 14mm 15mm 14mm; }
  * { box-sizing: border-box; }
  body {
    font-family: '맑은 고딕', 'Malgun Gothic', '함초롬바탕', sans-serif;
    font-size: 10pt;
    line-height: 1.52;
    color: #111827;
    margin: 0;
    padding: 0;
  }
  h1, h2, h3, h4 { color: #0f172a; margin: 9pt 0 5pt; page-break-after: avoid; }
  p { margin: 4pt 0; }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 7pt 0;
    table-layout: fixed;
    mso-table-lspace: 0pt;
    mso-table-rspace: 0pt;
  }
  th, td {
    border: 1px solid #334155;
    padding: 6pt 7pt;
    vertical-align: top;
    word-break: keep-all;
    overflow-wrap: break-word;
    font-size: 9.2pt;
    line-height: 1.45;
  }
  th { background-color: #f1f5f9; font-weight: bold; text-align: center; color: #0f172a; }
  .output-tab-panel { margin-bottom: 12pt; }
  #output-tab-reading { page-break-before: always; break-before: page; }
  .worksheet-page {
    page-break-before: always;
    break-before: page;
    page-break-inside: avoid;
    border: 1.5pt solid #334155;
    padding: 12pt;
    margin: 0 0 10pt;
    background: #ffffff;
  }
  .worksheet-page.ws-font-large { font-size: 11.5pt; }
  .worksheet-page.ws-font-large th, .worksheet-page.ws-font-large td { font-size: 10.5pt; }
  .ws-sheet-header { border-bottom: 1.5pt solid #334155; padding-bottom: 6pt; margin-bottom: 8pt; }
  .ws-sheet-title { font-size: 13pt; margin: 3pt 0; color: #0f172a; }
  .ws-write-box { border: 1pt dashed #64748b; padding: 6pt 8pt; min-height: 52pt; background: #ffffff; }
  .ws-student-hint { color: #64748b; font-size: 8.5pt; }
  .ws-prompt-box, .ws-lib-books-strip { border: 1pt solid #475569; background: #f8fafc; padding: 6pt 8pt; margin-bottom: 7pt; }
  .ws-card { border: 1pt solid #475569; padding: 6pt 8pt; margin-bottom: 6pt; }
  .ws-card-head { font-weight: bold; border-bottom: 1pt solid #cbd5e1; padding-bottom: 3pt; margin-bottom: 5pt; }
  ${teacherCss}
  .review-badge-print-teacher { display: inline-block; border: 1pt solid #475569; padding: 1pt 5pt; font-size: 8pt; color: #334155; }
  .no-print, .screen-only, button { display: none !important; }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
  }

  /* ---------------- 3. 3트랙 동적 LLM 시스템 프롬프트 생성기 ---------------- */
  function buildDynamicPrompt(plan, text) {
    const roleDesc = plan.track === 'A'
      ? '초등 교과교사와 사서교사의 2열(Two-column) 코티칭 협력수업 설계 전문가'
      : (plan.track === 'B'
        ? '개념기반 탐구 6단계 초등 수업 설계 전문가'
        : '2022 개정 도서관과 정보생활 교육과정 및 Big6 모형 기반 사서교사 수업 설계 전문가');

    return `[시스템 역할]
당신은 ${roleDesc}입니다.

[수업 설계 맥락 (온톨로지 매핑 정보)]
- 수업 형태: ${plan.trackBadge} (${plan.modelName})
- 대상: 초등학교 ${plan.grade}학년 (${plan.gradeBand}학년군)
- 교과 및 영역: ${plan.subjectName} > ${plan.areaName}
${plan.subjectStandard ? `- 교과 성취기준: ${plan.subjectStandard.code} ${plan.subjectStandard.text}\n` : ''}${plan.libraryStandard ? `- 2022 도서관과 정보생활 성취기준: ${plan.libraryStandard.code} ${plan.libraryStandard.text}\n` : ''}- 단원/주제: ${plan.topic}
- 내용 요소(지식·이해): ${plan.contentElements.knowledge.join(', ')}
- 과정·기능 수행동사: ${plan.contentElements.skills.join(', ')}
- 핵심 개념: ${plan.conceptualFrame.macroConcepts.join(', ')}
- 핵심 이해 문장(원리): "${plan.conceptualFrame.generalization}"
- 탐구 질문:
  1) 사실적 질문: ${plan.conceptualFrame.factualQ}
  2) 개념적 질문: ${plan.conceptualFrame.conceptualQ}
  3) 논쟁적 질문: ${plan.conceptualFrame.debatableQ}
- 선택한 수업 전략: ${plan.strategies.map(s => `【${s.name}】(${s.cat})`).join(' → ')}${plan.kdcRecommendations && plan.kdcRecommendations.length ? `\n- 추천 KDC 분류: ${plan.kdcRecommendations.map(k => `${k.code} ${k.name}`).join(', ')}` : ''}${plan.track === 'A' && plan.cooperationDesignMeta ? `\n- 도서관 탐구활동: ${plan.cooperationDesignMeta.infoActivities.map(a => a.label).join(' · ')}\n- 교사 간 협력수업 형태: ${plan.cooperationDesignMeta.coTeachingApproach.label}\n- 시간표 운영: ${plan.cooperationDesignMeta.scheduleModel.label}\n- 디지털·도서관 도구 활용: ${plan.cooperationDesignMeta.picratIntegration.surfaceLabel} (${plan.cooperationDesignMeta.picratIntegration.toolExamples.join(', ')})` : ''}

[요청 사항]
1. 위 맥락을 완벽히 반영하여 ${plan.track === 'A' ? '교과교사와 사서교사의 발문·역할이 분리된 2열 협력수업' : '단계별 발문과 도움 질문이 구체적으로 드러난 1열'} 40분 차시 지도안을 초등 ${plan.grade}학년 눈높이에 맞게 작성해 주세요. 함양 교과역량은 반드시 해당 교과의 공식 핵심역량(${(plan.competencies || []).map(c => global.Util.competencyName(c)).filter(Boolean).join(', ') || '이 교과의 핵심역량 정보가 없습니다'})으로만 한정하여 표기하세요.
2. '${text.title}' 주제의 ${plan.grade}학년 눈높이 수업용 읽기 텍스트(4문단, 사실 문장 2개·의견 문장 2개 포함, 거짓 도서명·가상 저자 표기 금지)와, 선택한 전략(${plan.strategies.map(s => s.name).join(', ')})에 맞추어 교사가 바로 인쇄해 배부할 수 있는 학생용 활동지 문항(예시 답안 표출 금지, 학생 작성 공간 확보)을 작성해 주세요.`;
  }

  global.Exporters = {
    downloadFile,
    toMarkdown,
    toHwpCompatibleHtml,
    buildDynamicPrompt,
  };
})(window);
