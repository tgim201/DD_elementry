/* =====================================================================
 *  텍스트·전략 맞춤형 활동지 생성 엔진 (worksheets.js)
 *  - 선택한 수업 전략(60여 종)과 생성된 읽기 텍스트의 핵심 어휘·문장·
 *    KDC 분류·탐구 질문·일반화 문장을 결합하여 교사가 즉시 A4 인쇄하여
 *    배부할 수 있는 학생용 활동지(예시 답안 미포함, 수기 작성 간격 확보)를 생성합니다.
 * ===================================================================== */
(function (global) {
  'use strict';
  const { esc, josa } = global.Util;

  /**
   * 학생 직접 작성란 / 교사용 예시답안란
   * - mode === 'student' (기본): 예시 답안 절대 미표출, 수기 작성용 빈칸 유지
   * - mode === 'teacher': 읽기 지문에서 실제 근거가 있는 경우에만 예시 답안 표시,
   *   근거가 없으면 '교사 작성' 빈칸으로 표시
   */
  function makeAnsHelper(opts) {
    const mode = (opts && opts.mode === 'teacher') ? 'teacher' : 'student';
    const isTall = opts && opts.boxHeight === 'tall';
    const isLarge = opts && opts.fontSize === 'large';
    const scale = (isTall ? 1.38 : 1) * (isLarge ? 1.12 : 1);

    return function ans(groundedAnswer, placeholder, lines) {
      const lineCount = Math.max(2, lines || 2);
      const baseH = Math.max(72, lineCount * 36);
      const h = Math.round(baseH * scale);
      if (mode === 'teacher') {
        const clean = (groundedAnswer && String(groundedAnswer).trim()) ? String(groundedAnswer).trim() : '';
        if (clean) {
          return `
            <div class="ws-write-box ws-teacher-ans-box" style="min-height:${Math.max(58, Math.round(h * 0.72))}px">
              <div class="ws-teacher-ans-tag">[교사용 예시답안 · 읽기 자료 근거]</div>
              <div class="ws-teacher-ans-text">${esc(clean).replace(/\n/g, '<br>')}</div>
            </div>`;
        }
        return `
          <div class="ws-write-box ws-teacher-blank-box" style="min-height:${Math.max(58, Math.round(h * 0.72))}px">
            <div class="ws-teacher-ans-tag">[교사 작성]</div>
            <div class="ws-student-hint">${esc(placeholder || '학생 활동 결과에 따라 교사가 직접 예시를 적어 주세요.')}</div>
          </div>`;
      }
      return `
        <div class="ws-write-box" style="min-height:${h}px">
          ${placeholder ? `<div class="ws-student-hint">${esc(placeholder)}</div>` : ''}
        </div>`;
    };
  }

  /** 선택된 학교도서관 소장 도서 안내 띠 (도서 선택 시에만 표시) */
  function renderSelectedBooksStrip(plan) {
    const books = Array.isArray(plan.selectedLibraryBooks) ? plan.selectedLibraryBooks : [];
    if (!books.length) return '';
    return `
      <div class="ws-lib-books-strip">
        <strong>📚 오늘 활용할 우리 학교도서관 도서:</strong>
        <ul>
          ${books.map(b => `<li><strong>${esc(b.title)}</strong>${b.author ? ` (${esc(b.author)})` : ''}${b.callNo ? ` — <span class="ws-callno-inline">청구기호: ${esc(b.callNo)}</span>` : ''}</li>`).join('')}
        </ul>
      </div>`;
  }

  /** 읽기 글에서 문항으로 쓸 만한 평서문 추출 */
  function passageSentences(text) {
    return (text.paragraphs || [])
      .join(' ')
      .replace(/[❶❷❸❹❺❻]|【[^】]*】|\[[^\]]*\]/g, '')
      .split(/(?<=[.!?])\s+/)
      .map(s => s.trim())
      .filter(s => s.length >= 15 && s.length <= 90 && /다\.$/.test(s) && !/["“”]/.test(s));
  }

  /** 공통 활동지 상단 헤더 (학년·반·번호·이름·단원·전략 배지) */
  function renderHeader(plan, strat, idx, total, opts) {
    const isTeacher = opts && opts.mode === 'teacher';
    return `
      <div class="ws-sheet-header">
        <div class="ws-sheet-top">
          <span class="ws-badge-track">${esc(plan.trackBadge)}</span>
          <span class="ws-badge-strat">활동지 ${idx}/${total} · ${esc(strat.cat)} 【${esc(strat.name)}】</span>
          ${isTeacher ? `<span class="ws-badge-teacher-mode">★ 교사용 예시답안본</span>` : ''}
        </div>
        <div class="ws-title-row">
          <div>
            <h3 class="ws-sheet-title">${esc(plan.topic)} — ${esc(strat.name)} 활동지</h3>
            <p class="ws-sheet-sub">${esc(plan.subjectShort)} · ${esc(plan.areaName)} | 핵심 개념: <strong>${esc(plan.conceptualFrame.macroConcepts.join(', '))}</strong></p>
          </div>
          <table class="ws-student-info">
            <tr>
              <th>${esc(plan.grade)}학년</th>
              <td>( &nbsp;&nbsp; )반</td>
              <th>번호</th>
              <td>( &nbsp;&nbsp; )번</td>
              <th>이름</th>
              <td style="min-width:78px">${isTeacher ? '<strong>교사용</strong>' : ''}</td>
            </tr>
          </table>
        </div>
        <div class="ws-guide-strip">
          <div class="ws-guide-desc"><strong>활동 안내:</strong> ${esc(strat.desc)}</div>
          ${strat.steps && strat.steps.length ? `<div class="ws-step-pills">${strat.steps.map((s, i) => `<span class="ws-step-item"><em>${i + 1}</em><span>${esc(s)}</span></span>`).join('<span class="ws-step-arrow">→</span>')}</div>` : ''}
        </div>
      </div>`;
  }

  /* =====================================================================
   *  전략별 전용 활동지 템플릿 렌더러
   * ===================================================================== */
  function renderBody(wsType, strat, plan, text, opts) {
    const ans = makeAnsHelper(opts);
    const isTeacher = opts && opts.mode === 'teacher';
    const topic = plan.topic;
    const [c1, c2] = plan.conceptualFrame.macroConcepts;
    const q = plan.conceptualFrame.conceptualQ;
    const gen = plan.conceptualFrame.generalization;
    const kdc = plan.kdcRecommendations[0] || { code: '000', name: '총류', sub: '' };
    const groundedSents = text.needsTeacherText ? [] : passageSentences(text);
    const v0 = (!text.needsTeacherText && text.vocab[0]) ? text.vocab[0] : null;
    const v1 = (!text.needsTeacherText && text.vocab[1]) ? text.vocab[1] : null;
    const f0 = (!text.needsTeacherText && text.factSentences[0]) ? text.factSentences[0] : (groundedSents[0] || '');
    const f1 = (!text.needsTeacherText && text.factSentences[1]) ? text.factSentences[1] : (groundedSents[1] || '');
    const o0 = (!text.needsTeacherText && text.opinionSentences[0]) ? text.opinionSentences[0] : '';
    const o1 = (!text.needsTeacherText && text.opinionSentences[1]) ? text.opinionSentences[1] : '';
    const booksStrip = renderSelectedBooksStrip(plan);

    switch (wsType) {
      /* 1. K-W-L-S 표 */
      case 'kwls':
        return `
          <div class="ws-prompt-box"><strong>탐구 질문:</strong> ${esc(q)}</div>
          <table class="ws-table">
            <thead>
              <tr>
                <th style="width:25%">K (이미 알고 있는 것)</th>
                <th style="width:25%">W (알고 싶은 것 · 질문)</th>
                <th style="width:25%">L (읽고 새로 알게 된 것)</th>
                <th style="width:25%">S (더 탐구하고 싶은 것)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>${ans('', '수업 전에 알고 있던 경험이나 지식을 적어 보세요.', 5)}</td>
                <td>${ans('', '오늘 글을 읽으며 꼭 알아내고 싶은 질문을 적어 보세요.', 5)}</td>
                <td>${ans(f0, `「${text.title}」을(를) 읽고 새롭게 알게 된 핵심 내용을 적어 보세요.`, 5)}</td>
                <td>${ans('', '수업 후 더 궁금해진 점이나 찾아볼 자료를 적어 보세요.', 5)}</td>
              </tr>
            </tbody>
          </table>`;

      /* 2. 보고-생각하고-궁금해하기 */
      case 'stw':
        return `
          <p class="ws-inst">선생님이 보여 주신 자료와 읽기 글 「${esc(text.title)}」을(를) 살펴보며 세 칸을 채워 봅시다.</p>
          <div class="ws-grid-3">
            <div class="ws-card">
              <div class="ws-card-head">👀 본 것 (자세히 관찰한 내용)</div>
              <p class="ws-card-sub">눈에 보이는 사실이나 글에 나온 내용을 그대로 적어 보세요.</p>
              ${ans('', '관찰한 내용·사실 적기', 4)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">💭 생각한 것 (내 생각과 까닭)</div>
              <p class="ws-card-sub">그것을 보고 어떤 생각이 들었나요? 왜 그렇게 생각했나요?</p>
              ${ans('', '떠오른 생각과 그 까닭 적기', 4)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">❓ 궁금한 것 (더 알고 싶은 질문)</div>
              <p class="ws-card-sub">새롭게 떠오른 궁금증을 질문 문장으로 만들어 보세요.</p>
              ${ans('', '왜 ~할까? 어떻게 ~할까?', 4)}
            </div>
          </div>`;

      /* 3. 프레이어 모델 */
      case 'frayer':
        return `
          <p class="ws-inst">오늘의 핵심 개념 <strong>【${esc(c1)}】</strong>(또는 <strong>${esc(topic)}</strong>)을 네 칸에 정리해 봅시다.</p>
          <div class="ws-frayer">
            <div class="ws-frayer-cell">
              <div class="ws-card-head">1. 뜻 (내 말로 쉽게 풀이하기)</div>
              ${ans('', '사전 뜻과 글의 내용을 참고해 내 말로 쉽게 적어 보세요.', 3)}
            </div>
            <div class="ws-frayer-cell">
              <div class="ws-card-head">2. 중요한 특징</div>
              ${ans('', '이 개념이 가진 꼭 필요한 특징 2~3가지를 적어 보세요.', 3)}
            </div>
            <div class="ws-frayer-center">핵심 개념<br><strong>${esc(c1)}</strong><br><small>(${esc(topic)})</small></div>
            <div class="ws-frayer-cell">
              <div class="ws-card-head">3. 해당하는 예</div>
              ${ans('', '글 속 사례나 우리 주변의 예를 찾아 적어 보세요.', 3)}
            </div>
            <div class="ws-frayer-cell">
              <div class="ws-card-head">4. 해당하지 않는 예</div>
              ${ans('', '헷갈리기 쉽지만 이 개념이 아닌 예를 적어 보세요.', 3)}
            </div>
          </div>`;

      /* 4. KDC 한국십진분류 서가 탐색 미션지 (초등 3~6학년 눈높이) */
      case 'kdc':
        return `
          <div class="ws-prompt-box">
            <strong>📚 학교도서관 KDC 서가 탐색 미션!</strong> 우리 모둠의 탐구 주제 <strong>'${esc(topic)}'</strong>과(와) 어울리는 책을 10가지 주제 분류표(000~900)와 책등 번호를 보고 서가에서 직접 찾아봅시다.
          </div>
          ${booksStrip}
          <div class="ws-kdc-strip">
            ${global.Recommender.KDC_TABLE.map(k => `<span class="ws-kdc-chip"><strong>${k.code}</strong> ${esc(k.name)}</span>`).join('')}
          </div>
          <table class="ws-table">
            <tbody>
              <tr>
                <th style="width:24%">1. 예상 KDC 주제 번호</th>
                <td>
                  <p style="margin:0 0 8px;font-size:12.5px;color:#475569">위 10가지 분류 중 '${esc(topic)}' 관련 책이 꽂혀 있을 번호를 고르고 그 까닭을 써 보세요.</p>
                  ${ans(`추천 분류 번호: ${kdc.code}번대 (${kdc.name}${kdc.sub ? ` · ${kdc.sub}` : ''})`, '예상 분류 번호: (         )번대 / 그렇게 생각한 까닭:', 3)}
                </td>
              </tr>
              <tr>
                <th>2. 서가에서 찾은 책등 번호</th>
                <td>
                  <div class="ws-callno-grid">
                    <div class="ws-callno-box" style="min-width:130px;min-height:76px;display:flex;flex-direction:column;justify-content:center">
                      <div class="ws-callno-label">책등 아래 번호 적기</div>
                      <div class="ws-callno-val" style="color:#64748b;font-size:13px;margin-top:8px">( &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )</div>
                    </div>
                    <div style="flex:1">
                      ${ans('', '① 이 책등 번호는 어떤 주제를 뜻하나요?\n② 책의 차례에서 찾은 궁금한 부분(쪽수):', 3)}
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <th>3. 서가에서 직접 찾은 책</th>
                <td>
                  ${ans('', '• 책 제목:\n• 지은이 / 출판사:\n• 이 책에서 새롭게 알게 된 핵심 내용:', 4)}
                </td>
              </tr>
            </tbody>
          </table>`;

      /* 5. 핵심 낱말로 자료 찾기 실습지 (책 차례·찾아보기·어린이 백과 활용) */
      case 'keyword':
        return `
          <p class="ws-inst">탐구 질문 <strong>"${esc(q)}"</strong>을(를) 해결하기 위해 질문에서 중요한 낱말을 뽑고, 책의 차례·찾아보기나 어린이 백과에서 자료를 찾아봅시다.</p>
          ${booksStrip}
          <table class="ws-table">
            <thead>
              <tr>
                <th style="width:20%">구분</th>
                <th style="width:26%">가장 중요한 핵심 낱말</th>
                <th style="width:27%">비슷한 말</th>
                <th style="width:27%">함께 찾아볼 관련 낱말</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>핵심 낱말 정리</th>
                <td style="text-align:center;vertical-align:middle"><strong>${esc(topic)}</strong></td>
                <td>${ans('', '비슷한 뜻을 가진 낱말', 2)}</td>
                <td>${ans('', '떠오르는 관련 낱말이나 사례', 2)}</td>
              </tr>
            </tbody>
          </table>
          <table class="ws-table" style="margin-top:14px">
            <thead>
              <tr>
                <th style="width:22%">찾아본 핵심 낱말</th>
                <th style="width:34%">찾은 책 제목 / 지은이</th>
                <th style="width:18%">차례·쪽수</th>
                <th style="width:26%">새롭게 알게 된 내용</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>${ans('', '차례·찾아보기에서 찾은 낱말', 3)}</td>
                <td>${ans('', '책 제목 / 지은이', 3)}</td>
                <td>${ans('', '예: 24쪽', 3)}</td>
                <td>${ans('', '읽고 알게 된 핵심 내용 정리', 3)}</td>
              </tr>
            </tbody>
          </table>`;

      /* 6. 사실과 의견 구분하기 (읽기 텍스트 문장 직접 연동) */
      case 'factOpinion':
        return `
          <p class="ws-inst">수업 읽기 자료 「${esc(text.title)}」에서 뽑은 문장입니다. <strong>사실(확인할 수 있는 것)</strong>인지 <strong>의견(글쓴이의 생각·주장)</strong>인지 구분하고 까닭을 써 봅시다.</p>
          <table class="ws-table">
            <thead>
              <tr>
                <th style="width:48%">글 속 문장</th>
                <th style="width:16%">구분</th>
                <th style="width:36%">그렇게 판단한 까닭</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>① ${esc(f0 || '(교사가 문장을 적어 주세요)')}</td>
                <td style="text-align:center;vertical-align:middle;line-height:2">${isTeacher && f0 ? '<strong>☑ 사실</strong><br>□ 의견' : '□ 사실<br>□ 의견'}</td>
                <td>${ans(f0 ? '읽기 자료에 사실로 확인되는 문장입니다.' : '', '판단한 까닭을 적어 보세요.', 2)}</td>
              </tr>
              <tr>
                <td>② ${esc(o0 || '(교사가 문장을 적어 주세요)')}</td>
                <td style="text-align:center;vertical-align:middle;line-height:2">${isTeacher && o0 ? '□ 사실<br><strong>☑ 의견</strong>' : '□ 사실<br>□ 의견'}</td>
                <td>${ans(o0 ? '글쓴이의 생각이나 주장이 담긴 의견 문장입니다.' : '', '판단한 까닭을 적어 보세요.', 2)}</td>
              </tr>
              <tr>
                <td>③ ${esc(f1 || '(교사가 문장을 적어 주세요)')}</td>
                <td style="text-align:center;vertical-align:middle;line-height:2">${isTeacher && f1 ? '<strong>☑ 사실</strong><br>□ 의견' : '□ 사실<br>□ 의견'}</td>
                <td>${ans(f1 ? '읽기 자료에 사실로 확인되는 문장입니다.' : '', '판단한 까닭을 적어 보세요.', 2)}</td>
              </tr>
              <tr>
                <td>④ 내가 글에서 직접 찾은 문장:<br>${ans(o1 || '', '글에서 사실 또는 의견 문장 하나를 찾아 옮겨 적어 보세요.', 2)}</td>
                <td style="text-align:center;vertical-align:middle;line-height:2">${isTeacher && o1 ? '□ 사실<br><strong>☑ 의견</strong>' : '□ 사실<br>□ 의견'}</td>
                <td>${ans('', '판단한 까닭을 적어 보세요.', 2)}</td>
              </tr>
            </tbody>
          </table>`;

      /* 7. 믿을 만한 자료 확인하기 (초등 5~6학년 눈높이 4가지 점검표) */
      case 'trustCheck':
      case 'sourceTrace':
        return `
          <p class="ws-inst">수업 읽기 자료 「${esc(text.title)}」 또는 도서관·인터넷에서 찾은 자료가 <strong>믿을 만한 자료</strong>인지 4가지 질문으로 꼼꼼히 확인해 봅시다.</p>
          ${booksStrip}
          <table class="ws-table">
            <thead>
              <tr>
                <th style="width:20%">확인 항목</th>
                <th style="width:38%">스스로 물어볼 질문</th>
                <th style="width:28%">내가 확인한 내용</th>
                <th style="width:14%">확인 표시</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>① 누가 썼나요?</th>
                <td>지은이·출판사·기관 이름이 분명하게 적혀 있나요? 믿을 만한 곳인가요?</td>
                <td>${ans('', '지은이·출판사·기관 이름 적기', 2)}</td>
                <td style="text-align:center;vertical-align:middle">□ 예<br>□ 아니오</td>
              </tr>
              <tr>
                <th>② 언제 썼나요?</th>
                <td>언제 만들어진 자료인가요? 지금 상황에도 맞는 최근 내용인가요?</td>
                <td>${ans('', '발행 연도·작성 날짜 적기', 2)}</td>
                <td style="text-align:center;vertical-align:middle">□ 예<br>□ 아니오</td>
              </tr>
              <tr>
                <th>③ 근거가 있나요?</th>
                <td>추측이나 소문이 아니라 확인할 수 있는 사실과 출처가 나와 있나요?</td>
                <td>${ans('', '사실 근거·다른 책 비교 내용', 2)}</td>
                <td style="text-align:center;vertical-align:middle">□ 예<br>□ 아니오</td>
              </tr>
              <tr>
                <th>④ 왜 썼나요?</th>
                <td>물건을 팔려는 광고나 과장된 글이 아니라 정보를 알리려는 글인가요?</td>
                <td>${ans('', '글을 쓴 목적 적기', 2)}</td>
                <td style="text-align:center;vertical-align:middle">□ 예<br>□ 아니오</td>
              </tr>
            </tbody>
          </table>
          <div style="margin-top:12px">${ans('', '나의 최종 판단: 이 자료를 우리 모둠의 탐구 자료로 믿고 써도 될까요? 그렇게 생각한 까닭을 써 보세요.', 2)}</div>`;

      /* 8. 저작권 보호 및 출처 표기 실습지 */
      case 'citation':
        return `
          <p class="ws-inst">다른 사람의 글이나 자료를 참고할 때는 저작권을 지켜 <strong>출처</strong>를 바르게 적어야 합니다. 오늘 읽은 글이나 도서관 책으로 연습해 봅시다.</p>
          ${booksStrip}
          <div class="ws-prompt-box">
            <strong>📌 초등학생 출처 적기 방법</strong><br>
            • <strong>책:</strong> 지은이, 『책 제목』, 출판사 (펴낸 해)<br>
            • <strong>누리집(인터넷):</strong> 기관·누리집 이름, "글 제목" (확인한 날: ${esc(plan.createdAt)})
          </div>
          <table class="ws-table">
            <tbody>
              <tr>
                <th style="width:24%">1. 자료에서 찾은 중요한 문장</th>
                <td>${ans('', '참고하고 싶은 문장을 큰따옴표(" ") 안에 적어 보세요.', 3)}</td>
              </tr>
              <tr>
                <th>2. 내 말로 바꾸어 쓰기<br><small>(그대로 베끼지 않기)</small></th>
                <td>${ans('', '문장을 그대로 베끼지 않고 나만의 쉬운 말로 바꾸어 써 보세요.', 3)}</td>
              </tr>
              <tr>
                <th>3. 참고한 자료 출처 적기</th>
                <td>${ans('', '위 출처 적기 방법에 맞추어 실제로 참고한 책이나 누리집의 출처를 적어 보세요.', 3)}</td>
              </tr>
            </tbody>
          </table>`;

      /* 9. 개념도 (Concept Map) & 생각 그물 */
      case 'conceptMap':
      case 'web':
        return `
          <p class="ws-inst">중심 주제 <strong>【${esc(topic)}】</strong>을(를) 둘러싼 핵심 개념들의 관계를 선과 <strong>연결어(예: ~에 영향을 준다, ~의 바탕이 된다)</strong>로 이어 개념도를 완성해 봅시다.</p>
          <div class="ws-conceptmap-canvas">
            <div class="ws-cm-row">
              <div class="ws-cm-node sub">핵심 개념 1<br><strong>${esc(c1)}</strong></div>
              <div class="ws-cm-arrow">⟷ <span class="ws-cm-blank">( 연결어: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )</span> ⟷</div>
              <div class="ws-cm-node main">중심 주제<br><strong>${esc(topic)}</strong></div>
              <div class="ws-cm-arrow">⟷ <span class="ws-cm-blank">( 연결어: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )</span> ⟷</div>
              <div class="ws-cm-node sub">핵심 개념 2<br><strong>${esc(c2)}</strong></div>
            </div>
            <div style="margin-top:14px">
              ${ans('', '위 개념 마디들을 잇는 구체적인 사례(가지치기)와 개념 연결 설명을 자유롭게 그리고 적어 보세요.', 5)}
            </div>
          </div>`;

      /* 10. 벤다이어그램 / 비교·대조표 / 공통점 찾아 묶기 */
      case 'venn':
      case 'compareTable':
      case 'commonPattern':
      case 'caseMatrix':
        const itemA = plan.contentElements.knowledge[0] || `${c1} 측면`;
        const itemB = plan.contentElements.knowledge[1] || `${c2} 측면`;
        return `
          <p class="ws-inst">글 「${esc(text.title)}」을(를) 읽고 <strong>'${esc(itemA)}'</strong>과(와) <strong>'${esc(itemB)}'</strong>의 공통점과 차이점을 비교해 봅시다.</p>
          <div class="ws-venn-grid">
            <div class="ws-venn-box left">
              <div class="ws-card-head">【${esc(itemA)}】만의 특징 (차이점)</div>
              ${ans('', `'${itemA}'에만 해당하는 특징을 적어 보세요.`, 4)}
            </div>
            <div class="ws-venn-box center">
              <div class="ws-card-head">공통점 (함께 만나는 점)</div>
              ${ans('', '두 대상이 공통으로 가진 성질이나 원리를 적어 보세요.', 4)}
            </div>
            <div class="ws-venn-box right">
              <div class="ws-card-head">【${esc(itemB)}】만의 특징 (차이점)</div>
              ${ans('', `'${itemB}'에만 해당하는 특징을 적어 보세요.`, 4)}
            </div>
          </div>`;

      /* 11-1. 인과관계 사슬망 (원인 → 과정 → 결과) */
      case 'chain':
        return `
          <p class="ws-inst">글 「${esc(text.title)}」에 나타난 <strong>원인 → 과정 → 결과</strong>의 연결 고리를 사슬 모양으로 정리해 봅시다.</p>
          <div class="ws-chain-row">
            <div class="ws-chain-step">
              <div class="ws-card-head">① 시작 원인 (왜 일어났나요?)</div>
              ${ans(groundedSents[0] || '', '일이 시작된 가장 먼저의 까닭을 적어 보세요.', 3)}
            </div>
            <div class="ws-chain-arrow">➜</div>
            <div class="ws-chain-step">
              <div class="ws-card-head">② 이어진 과정 (${esc(c1)})</div>
              ${ans(groundedSents[1] || '', '그 까닭 때문에 중간에 어떤 일이 이어졌나요?', 3)}
            </div>
            <div class="ws-chain-arrow">➜</div>
            <div class="ws-chain-step">
              <div class="ws-card-head">③ 나타난 결과 (${esc(c2)})</div>
              ${ans(groundedSents[2] || '', '결국 어떤 결과가 나타났나요?', 3)}
            </div>
          </div>
          <div style="margin-top:8px">${ans('', '원인과 결과를 보고 깨달은 점을 한 문장으로 정리해 보세요.', 2)}</div>`;

      /* 11-2. 연표 그리기 (시간·시대 흐름 전용) */
      case 'timeline':
        return `
          <p class="ws-inst">글 「${esc(text.title)}」이나 도서관 자료에서 찾은 사건들을 <strong>시간 순서(연표)</strong>대로 정리해 봅시다.</p>
          <table class="ws-table ws-timeline-table">
            <thead>
              <tr>
                <th style="width:18%">시기 · 연도 · 순서</th>
                <th style="width:44%">일어난 주요 사건</th>
                <th style="width:38%">달라진 점 · 중요한 까닭</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th style="text-align:center">① 처음 (옛날·시작)</th>
                <td>${ans(groundedSents[0] || '', '가장 먼저 일어난 일이나 옛 모습을 적어 보세요.', 2)}</td>
                <td>${ans('', '이때의 특징이나 시작 배경을 적어 보세요.', 2)}</td>
              </tr>
              <tr>
                <th style="text-align:center">② 다음 (변화 1)</th>
                <td>${ans(groundedSents[1] || '', '이어서 일어난 중요한 사건을 적어 보세요.', 2)}</td>
                <td>${ans('', '무엇이 어떻게 달라졌나요?', 2)}</td>
              </tr>
              <tr>
                <th style="text-align:center">③ 그다음 (변화 2)</th>
                <td>${ans(groundedSents[2] || '', '그 뒤에 일어난 변화를 적어 보세요.', 2)}</td>
                <td>${ans('', '사람들의 생활이나 생각에 준 영향은?', 2)}</td>
              </tr>
              <tr>
                <th style="text-align:center">④ 오늘날 (현재·앞으로)</th>
                <td>${ans(groundedSents[3] || '', '오늘날의 모습이나 앞으로의 과제를 적어 보세요.', 2)}</td>
                <td>${ans('', '시간이 지나며 변한 것과 변하지 않은 것:', 2)}</td>
              </tr>
            </tbody>
          </table>`;

      /* 12. 개념 일반화 문장 틀 쓰기 / 신문 제목 짓기 / 문장·구절·낱말 / 일반화 문장 다듬기 */
      case 'generalization':
      case 'genRefine':
      case 'headline':
      case 'spw':
        return `
          <div class="ws-prompt-box">
            <strong>💡 오늘의 핵심 원리 한 문장 만들기</strong><br>
            특정 사람이나 지역 이름은 빼고, 오늘의 핵심 개념 <strong>【${esc(c1)}】</strong>과(와) <strong>【${esc(c2)}】</strong>을(를) 넣어 <em>"다른 사례에도 통하는 원리 문장"</em>을 만들어 봅시다!
          </div>
          <table class="ws-table">
            <tbody>
              <tr>
                <th style="width:26%">1단계: 중요한 낱말·구절·문장 고르기</th>
                <td>${ans('', '글에서 가장 중요하다고 생각하는 낱말 1개 → 구절 1개 → 문장 1개를 골라 적어 보세요.', 3)}</td>
              </tr>
              <tr>
                <th>2단계: 핵심 원리 문장 쓰기<br><small>(문장 틀 활용)</small></th>
                <td>
                  <div style="font-size:12px;color:#334155;margin-bottom:4px">문장 틀 도움말: "<strong>[${esc(c1)}]</strong>은(는) <strong>[${esc(c2)}]</strong>에 ____________ 영향을 준다."</div>
                  ${ans('', '문장 틀을 참고하여 우리 모둠의 정리 문장을 써 보세요.', 2)}
                </td>
              </tr>
              <tr>
                <th>3단계: 신문 제목 한 줄 짓기</th>
                <td>${ans('', '오늘 배운 가장 중요한 생각을 신문 기사 제목처럼 짧고 멋지게 한 줄로 써 보세요.', 2)}</td>
              </tr>
            </tbody>
          </table>`;

      /* 13. 역할 수행 과제 / 4칸 문제해결 / 실천 캠페인 / 새 사례에 적용하기 */
      case 'grasps':
      case 'fourBox':
      case 'actionPlan':
      case 'analogy':
        return `
          <div class="ws-prompt-box">
            <strong>🌟 생활 속 문제 해결 미션!</strong> 오늘 알아본 핵심 개념(<strong>${esc(c1)}, ${esc(c2)}</strong>)의 원리를 우리 학교와 마을의 실제 상황에 적용해 봅시다.
          </div>
          <div class="ws-grid-2">
            <div class="ws-card">
              <div class="ws-card-head">🎯 내가 맡은 역할과 알릴 대상</div>
              <p class="ws-card-sub">• 역할 예: 우리 학교 '${esc(topic)}' 어린이 기자·지킴이<br>• 알릴 대상 예: 우리 반 친구들, 가족, 이웃</p>
              ${ans('', '내가 맡은 역할과 누구에게 알릴지 적어 보세요.', 3)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">🔍 해결할 우리 주변 문제 상황</div>
              <p class="ws-card-sub">우리 교실·집·마을에서 '${esc(c1)}'과(와) 관련해 어떤 문제가 있나요?</p>
              ${ans('', '해결하고 싶은 실제 문제 상황을 적어 보세요.', 3)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">💡 오늘 배운 원리로 찾은 해결 방법</div>
              ${ans('', '배운 원리를 적용한 구체적인 해결 방법을 써 보세요.', 3)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">📣 나만의 결과물 (포스터·안내문·실천 약속)</div>
              ${ans('', '표어·실천 약속문·그림으로 자유롭게 표현해 보세요.', 3)}
            </div>
          </div>`;

      /* 14. 성찰 루틴 (예전에는-지금은 / 3-2-1 다리놓기 / 연결·확장·도전 / 자기평가) */
      case 'usedToThink':
      case 'bridge321':
      case 'cec':
      case 'selfCheck':
      case 'journey':
      case 'exit':
        return `
          <p class="ws-inst">오늘 수업을 시작할 때의 생각과 지금의 생각을 비교하며 나의 배움 성장을 돌아봅시다.</p>
          <div class="ws-grid-2">
            <div class="ws-card">
              <div class="ws-card-head">🌱 수업 전: 예전에는 이렇게 생각했다</div>
              ${ans('', '수업 전에 가지고 있던 생각을 솔직하게 적어 보세요.', 3)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">🌳 수업 후: 지금은 이렇게 생각한다!</div>
              ${ans('', '수업 후 넓어진 생각과 그 까닭을 적어 보세요.', 3)}
            </div>
          </div>
          <table class="ws-table" style="margin-top:10px">
            <thead>
              <tr>
                <th>나의 배움·정보활용 자기점검</th>
                <th style="width:24%">스스로 평가</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1. 탐구 질문에 알맞은 자료를 찾고 핵심 내용을 정확하게 파악했나요?</td>
                <td style="text-align:center">😊 매우 잘함 &nbsp; 🙂 잘함 &nbsp; 🌱 노력</td>
              </tr>
              <tr>
                <td>2. 핵심 개념(<strong>${esc(c1)}, ${esc(c2)}</strong>)의 관계를 내 말로 설명할 수 있나요?</td>
                <td style="text-align:center">😊 매우 잘함 &nbsp; 🙂 잘함 &nbsp; 🌱 노력</td>
              </tr>
              <tr>
                <td>3. 자료의 출처를 바르게 적고 모둠 친구들과 적극적으로 소통했나요?</td>
                <td style="text-align:center">😊 매우 잘함 &nbsp; 🙂 잘함 &nbsp; 🌱 노력</td>
              </tr>
            </tbody>
          </table>`;

      /* 15. SQ3R / QAR / 자석 요약 / 밑줄 긋기 (독서전략 전용) */
      case 'sq3r':
      case 'qar':
      case 'magnetSummary':
      case 'underline':
        return `
          <p class="ws-inst">읽기 자료 「${esc(text.title)}」을(를) 전략적으로 읽고 핵심 내용을 정리해 봅시다.</p>
          <table class="ws-table">
            <tbody>
              <tr>
                <th style="width:25%">1. 훑어보며 만든 질문 (S·Q)</th>
                <td>${ans('', '제목과 굵은 글씨를 보고 떠오른 질문을 적어 보세요.', 2)}</td>
              </tr>
              <tr>
                <th>2. 문단별 자석 낱말(핵심어) 뽑기</th>
                <td>
                  <div class="ws-vocab-chips">${text.keywords.map(k => `<span class="ws-chip">${esc(k)}</span>`).join('')}</div>
                  ${ans((!text.needsTeacherText && text.vocab && text.vocab.length) ? text.vocab.slice(0, 4).map(v => v.word).join(', ') : '', '각 문단에서 가장 중요한 자석 낱말을 골라 보세요.', 2)}
                </td>
              </tr>
              <tr>
                <th>3. 글에서 바로 찾은 답 vs 생각해서 찾은 답 (QAR)</th>
                <td>${ans(f0 ? `• 바로 찾은 답(글 속 근거): ${f0}` : '', '글에 그대로 있는 내용과 내 생각을 더해 찾은 내용을 나누어 적어 보세요.', 3)}</td>
              </tr>
              <tr>
                <th>4. 나만의 한 줄 요약문</th>
                <td>${ans('', '자석 낱말들을 모두 넣어 글을 한두 문장으로 요약해 보세요.', 2)}</td>
              </tr>
            </tbody>
          </table>`;

      /* 16. 미니북 8쪽 설계도 / 카드뉴스 스토리보드 / 스케치 노트 */
      case 'minibook':
      case 'cardNews':
      case 'sketch':
      case 'oneCard':
        return `
          <p class="ws-inst">오늘 탐구한 <strong>'${esc(topic)}'</strong>의 핵심 내용을 친구들에게 알리는 <strong>미니북(또는 4컷 카드뉴스)</strong>으로 디자인해 봅시다.</p>
          <div class="ws-grid-4">
            <div class="ws-card">
              <div class="ws-card-head">1쪽 (표지 · 제목)</div>
              ${ans('', '눈길을 끄는 제목과 표지 그림 구상', 4)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">2쪽 (핵심 개념 · 뜻)</div>
              ${ans('', '꼭 알아야 할 핵심 낱말과 뜻 적기', 4)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">3쪽 (중요한 사실 · 사례)</div>
              ${ans('', '글이나 도서에서 찾은 핵심 사실과 그림', 4)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">4쪽 (우리의 결론 · 참고 자료 출처)</div>
              ${ans('', '오늘의 결론 한 문장 + 참고한 책/자료 출처 적기', 4)}
            </div>
          </div>`;

      /* 16-2. 질문 분류하기 (사실·개념·토론 질문) */
      case 'questionClassify':
        return `
          <p class="ws-inst">모은 질문들을 <strong>사실 질문 · 개념 질문 · 토론 질문</strong> 세 칸으로 나누어 보고, 모둠이 함께 탐구할 핵심 질문을 골라 봅시다.</p>
          <div class="ws-grid-3">
            <div class="ws-card">
              <div class="ws-card-head">📘 사실 질문</div>
              <p class="ws-card-sub">책이나 자료에서 답을 바로 찾을 수 있는 질문</p>
              ${ans('', '예: 무엇인가요? 언제 일어났나요?', 4)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">💡 개념 질문</div>
              <p class="ws-card-sub">여러 사례에 공통으로 적용할 수 있는 관계·원리 질문</p>
              ${ans('', '예: ~와 ~은 어떤 관계가 있을까요?', 4)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">⚖️ 토론 질문</div>
              <p class="ws-card-sub">사람마다 의견이 나뉠 수 있고 근거가 필요한 질문</p>
              ${ans('', '예: 무엇이 더 중요할까요? 어떻게 해야 할까요?', 4)}
            </div>
          </div>
          <div style="margin-top:12px">${ans('', '우리 모둠이 선택한 핵심 탐구 질문 1~2개와 선택한 까닭:', 3)}</div>`;

      /* 16-3. 자료 카드 쓰기 / 관찰 기록하기 */
      case 'dataCard':
      case 'observationLog':
        return `
          <p class="ws-inst">탐구 주제 <strong>'${esc(topic)}'</strong>에 대해 찾은 사실이나 직접 관찰한 내용을 카드에 하나씩 정리하고 <strong>출처(또는 날짜·장소)</strong>를 함께 기록해 봅시다.</p>
          ${booksStrip}
          <div class="ws-grid-2">
            <div class="ws-card">
              <div class="ws-card-head">🗂️ 기록 카드 ①</div>
              ${ans('', '• 찾은 사실 / 관찰 내용:\n• 출처 (책 제목·지은이·쪽수 또는 관찰 날짜·장소):', 4)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">🗂️ 기록 카드 ②</div>
              ${ans('', '• 찾은 사실 / 관찰 내용:\n• 출처 (책 제목·지은이·쪽수 또는 관찰 날짜·장소):', 4)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">🗂️ 기록 카드 ③</div>
              ${ans('', '• 찾은 사실 / 관찰 내용:\n• 출처 (책 제목·지은이·쪽수 또는 관찰 날짜·장소):', 4)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">🔍 모은 기록에서 찾은 핵심 발견 · 궁금증</div>
              ${ans('', '기록들을 모아 보니 새롭게 알게 된 점이나 더 궁금해진 점:', 4)}
            </div>
          </div>`;

      /* 16-4. 손 그리기 활동 (저·중학년 전용) */
      case 'handDraw':
        return `
          <p class="ws-inst">글 「${esc(text.title)}」을(를) 읽고 다섯 손가락에 중요한 내용을 하나씩 채워 봅시다.</p>
          <table class="ws-table">
            <tbody>
              <tr><th style="width:24%">👍 엄지 (누가 / 주인공)</th><td>${ans('', '글에 나오는 중요한 사람이나 대상을 적어 보세요.', 2)}</td></tr>
              <tr><th>☝️ 검지 (언제 · 어디서)</th><td>${ans('', '일어난 때와 장소를 적어 보세요.', 2)}</td></tr>
              <tr><th>🖐️ 중지 (무슨 일 / 핵심 내용)</th><td>${ans('', '가장 중요한 사건이나 내용을 적어 보세요.', 2)}</td></tr>
              <tr><th>💍 약지 (왜 / 어떻게)</th><td>${ans('', '그렇게 된 까닭이나 과정을 적어 보세요.', 2)}</td></tr>
              <tr><th>🤙 새끼 (내 생각 · 느낌)</th><td>${ans('', '글을 읽고 느낀 점이나 기억에 남는 말을 적어 보세요.', 2)}</td></tr>
            </tbody>
          </table>`;

      /* 16-5. 닿소리표 그리기 (1~2학년 저학년 전용) */
      case 'consonantChart':
        return `
          <p class="ws-inst">글 「${esc(text.title)}」이나 책에서 찾은 재미있는 낱말을 첫소리(ㄱ~ㅎ)에 맞추어 적어 봅시다.</p>
          <table class="ws-table">
            <tbody>
              <tr>
                <th style="width:14%;text-align:center">ㄱ · ㄴ</th><td style="width:36%">${ans('', 'ㄱ, ㄴ으로 시작하는 낱말', 2)}</td>
                <th style="width:14%;text-align:center">ㄷ · ㄹ</th><td style="width:36%">${ans('', 'ㄷ, ㄹ로 시작하는 낱말', 2)}</td>
              </tr>
              <tr>
                <th style="text-align:center">ㅁ · ㅂ</th><td>${ans('', 'ㅁ, ㅂ으로 시작하는 낱말', 2)}</td>
                <th style="text-align:center">ㅅ · ㅇ</th><td>${ans('', 'ㅅ, ㅇ으로 시작하는 낱말', 2)}</td>
              </tr>
              <tr>
                <th style="text-align:center">ㅈ · ㅊ</th><td>${ans('', 'ㅈ, ㅊ으로 시작하는 낱말', 2)}</td>
                <th style="text-align:center">ㅋ · ㅌ · ㅍ · ㅎ</th><td>${ans('', 'ㅋ, ㅌ, ㅍ, ㅎ으로 시작하는 낱말', 2)}</td>
              </tr>
            </tbody>
          </table>
          <div style="margin-top:10px">${ans('', '내가 찾은 낱말 중 가장 마음에 드는 낱말 1개와 짧은 문장 쓰기:', 2)}</div>`;

      /* 참/거짓 · 예측 안내: 문장 판정표 */
      case 'trueFalse':
      case 'anticipation': {
        const isTF = wsType === 'trueFalse';
        const sents = text.needsTeacherText ? [] : passageSentences(text).slice(0, 5);
        const rows = [0, 1, 2, 3, 4].map(i => `
          <tr><td>${i + 1}. ${text.needsTeacherText || !sents[i] ? '(교사가 문장을 적어 주세요)' : esc(sents[i])}</td>
          <td style="text-align:center">${isTF ? (isTeacher && sents[i] ? '<strong>○</strong> · ×<br><small>(원문 일치)</small>' : '○ · ×') : '동의 · 반대'}</td><td style="text-align:center">${isTF ? '' : '동의 · 반대'}</td></tr>`).join('');
        return `
          <div class="ws-prompt-box no-print-student-note"><strong>교사 준비:</strong> ${isTF ? '아래 문장은 읽기 글에서 그대로 가져온 것입니다. 인쇄하기 전에 2~3개를 틀린 내용으로 바꾸어 주세요.' : '아래 문장을 학생 의견이 갈릴 수 있는 문장으로 다듬어 주세요.'}</div>
          <table class="ws-table">
            <thead><tr><th>문장</th><th style="width:14%">${isTF ? '참 · 거짓' : '읽기 전'}</th><th style="width:14%">${isTF ? '바르게 고치기' : '읽은 후'}</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
          <div style="margin-top:8px">${ans('', isTF ? '×로 표시한 문장을 바르게 고쳐 쓰고, 글에서 찾은 근거를 적어 보세요.' : '생각이 바뀐 문장과 그 근거가 된 부분을 적어 보세요.', 3)}</div>`;
      }

      /* 빈칸 메우기 */
      case 'cloze': {
        const words = (text.vocab || []).map(v => v.word).filter(Boolean);
        const used = [];
        const items = [];
        if (!text.needsTeacherText) {
          passageSentences(text).forEach(sn => {
            if (items.length >= 5) return;
            const word = words.find(x => !used.includes(x) && sn.includes(x));
            if (!word) return;
            used.push(word);
            items.push({ masked: sn.split(word).join('(          )'), answer: word });
          });
        }
        const list = (!text.needsTeacherText && items.length)
          ? items.map(it => `<li style="margin-bottom:14px;line-height:2">${esc(it.masked)}${isTeacher ? ` <span class="ws-teacher-inline-ans">[정답: ${esc(it.answer)}]</span>` : ''}</li>`).join('')
          : [1, 2, 3, 4].map(() => '<li style="margin-bottom:22px">(교사가 빈칸 문장을 적어 주세요) ______________________________</li>').join('');
        return `
          <p class="ws-inst">앞뒤 문장을 읽고 빈칸에 알맞은 낱말을 써 봅시다.</p>
          ${!text.needsTeacherText && used.length ? `<div class="ws-prompt-box"><strong>보기:</strong> ${used.slice().sort().map(esc).join(' · ')}</div>` : ''}
          <ol>${list}</ol>
          ${ans('', '빈칸의 낱말을 짐작할 수 있었던 실마리를 적어 보세요.', 2)}`;
      }

      /* 오류 찾기 */
      case 'errorFind':
        return `
          <div class="ws-prompt-box no-print-student-note"><strong>교사 준비:</strong> 「${esc(text.title)}」의 문장 3개를 골라 일부를 틀리게 바꾸어 아래 ‘살펴볼 문장’ 칸에 적어 주세요.</div>
          <table class="ws-table">
            <thead><tr><th style="width:34%">살펴볼 문장</th><th>틀린 부분</th><th>바르게 고치기</th><th>고친 근거</th></tr></thead>
            <tbody>${[1, 2, 3].map(i => `<tr><td style="height:84px">${i}.</td><td></td><td></td><td></td></tr>`).join('')}</tbody>
          </table>`;

      /* ===== 프롬프트 5: 우선순위 13종 전용 활동지 템플릿 ===== */

      /* 17. 인물지도 (charMap) */
      case 'charMap':
        return `
          <p class="ws-inst">글 「${esc(text.title)}」에 나오는 중요한 인물을 골라 <strong>말·행동·성격·마음 변화</strong>를 인물지도로 정리해 봅시다.</p>
          <div class="ws-center-banner">
            <strong>👤 내가 살펴볼 인물 이름:</strong> ( &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )
          </div>
          <div class="ws-grid-2">
            <div class="ws-card">
              <div class="ws-card-head">💬 인물이 한 인상 깊은 말</div>
              ${ans('', '글에서 인물이 한 중요한 말을 찾아 적어 보세요.', 3)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">🏃 인물이 한 중요한 행동</div>
              ${ans('', '인물이 어떤 일을 했는지 구체적으로 적어 보세요.', 3)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">✨ 인물의 성격과 특징</div>
              ${ans('', '말과 행동을 보고 알 수 있는 인물의 성격을 적어 보세요.', 3)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">🤝 주변 인물과의 관계 · 마음 변화</div>
              ${ans('', '다른 인물과 어떤 관계이며, 마음이 어떻게 달라졌나요?', 3)}
            </div>
          </div>
          <div style="margin-top:10px">${ans('', '내가 이 인물에게 하고 싶은 말 또는 배운 점을 한 문장으로 써 보세요.', 2)}</div>`;

      /* 18. 이야기 지도 · 이야기별 · 플롯 조직표 (storyMap) */
      case 'storyMap':
        return `
          <p class="ws-inst">글 「${esc(text.title)}」의 배경, 등장인물, 사건의 흐름을 <strong>이야기 지도</strong>에 차례대로 정리해 봅시다.</p>
          <div class="ws-grid-2" style="margin-bottom:10px">
            <div class="ws-card">
              <div class="ws-card-head">🏡 배경 (언제 · 어디서)</div>
              ${ans('', '이야기가 일어난 시간과 장소를 적어 보세요.', 2)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">👥 등장인물 (누가 나오나요?)</div>
              ${ans('', '주인공과 함께 나오는 인물들을 적어 보세요.', 2)}
            </div>
          </div>
          <table class="ws-table">
            <tbody>
              <tr>
                <th style="width:24%">① 처음 (일어난 문제)</th>
                <td>${ans('', '이야기 처음에 어떤 문제나 궁금한 일이 시작되었나요?', 2)}</td>
              </tr>
              <tr>
                <th>② 가운데 (사건의 전개)</th>
                <td>${ans('', '문제를 해결하려고 어떤 일들이 이어졌나요?', 3)}</td>
              </tr>
              <tr>
                <th>③ 끝 (해결과 결말)</th>
                <td>${ans('', '문제가 어떻게 해결되었고 이야기는 어떻게 끝났나요?', 2)}</td>
              </tr>
              <tr>
                <th>④ 이야기가 전하는 생각</th>
                <td>${ans('', '이야기를 읽고 느낀 점이나 전하려는 주제를 써 보세요.', 2)}</td>
              </tr>
            </tbody>
          </table>`;

      /* 19. 감정표 (emotion) */
      case 'emotion':
        return `
          <p class="ws-inst">글 「${esc(text.title)}」의 장면마다 인물(또는 글쓴이)의 <strong>마음과 감정 변화</strong>를 살펴보고 내 마음과 비교해 봅시다.</p>
          <div class="ws-prompt-box">
            <strong>마음 낱말 보기:</strong> 기쁨 · 설렘 · 고마움 · 뿌듯함 · 놀람 · 걱정 · 속상함 · 아쉬움 · 다짐
          </div>
          <table class="ws-table">
            <thead>
              <tr>
                <th style="width:26%">중요한 장면 · 사건</th>
                <th style="width:20%">인물의 감정</th>
                <th style="width:28%">그렇게 느낀 까닭 (글 속 근거)</th>
                <th style="width:26%">내가 그 상황이라면?</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>① 처음 장면<br>${ans('', '장면 요약', 2)}</td>
                <td>${ans('', '감정 낱말·표정', 2)}</td>
                <td>${ans('', '까닭 적기', 2)}</td>
                <td>${ans('', '내 마음 적기', 2)}</td>
              </tr>
              <tr>
                <td>② 가운데 장면<br>${ans('', '장면 요약', 2)}</td>
                <td>${ans('', '감정 낱말·표정', 2)}</td>
                <td>${ans('', '까닭 적기', 2)}</td>
                <td>${ans('', '내 마음 적기', 2)}</td>
              </tr>
              <tr>
                <td>③ 끝 장면<br>${ans('', '장면 요약', 2)}</td>
                <td>${ans('', '감정 낱말·표정', 2)}</td>
                <td>${ans('', '까닭 적기', 2)}</td>
                <td>${ans('', '내 마음 적기', 2)}</td>
              </tr>
            </tbody>
          </table>`;

      /* 20. 피라미드 다이어그램 (pyramid) */
      case 'pyramid':
        return `
          <p class="ws-inst">글 「${esc(text.title)}」의 내용을 <strong>구체적인 사실(아래) → 주요 생각(가운데) → 가장 핵심이 되는 한 문장(꼭대기)</strong> 순으로 쌓아 올려 봅시다.</p>
          <div class="ws-pyramid-wrap">
            <div class="ws-pyramid-tier tier-1">
              <div class="ws-card-head">▲ 3층 (꼭대기): 가장 중요한 핵심 주제 · 중심생각 1문장</div>
              ${ans('', `'${topic}'에서 가장 중요한 한 문장을 써 보세요.`, 2)}
            </div>
            <div class="ws-pyramid-tier tier-2">
              <div class="ws-card-head">▲▲ 2층 (가운데): 중심생각을 받쳐 주는 큰 이유 · 핵심 개념 2가지</div>
              <div class="ws-grid-2">
                <div>${ans('', `핵심 내용 ① (${c1} 관련)`, 2)}</div>
                <div>${ans('', `핵심 내용 ② (${c2} 관련)`, 2)}</div>
              </div>
            </div>
            <div class="ws-pyramid-tier tier-3">
              <div class="ws-card-head">▲▲▲ 1층 (바탕): 글에서 찾은 구체적인 사실 · 사례 3가지</div>
              <div class="ws-grid-3">
                <div>${ans(groundedSents[0] || '', '사실·사례 ①', 3)}</div>
                <div>${ans(groundedSents[1] || '', '사실·사례 ②', 3)}</div>
                <div>${ans(groundedSents[2] || '', '사실·사례 ③', 3)}</div>
              </div>
            </div>
          </div>`;

      /* 21. 대립 척도표 (scale) */
      case 'scale':
        return `
          <p class="ws-inst">주제 <strong>'${esc(topic)}'</strong>에 대해 서로 다른 두 입장을 살펴보고, <strong>대립 척도표</strong>에 나의 위치와 근거를 표시해 봅시다.</p>
          <div class="ws-prompt-box"><strong>토론 질문:</strong> ${esc(plan.conceptualFrame.debatableQ || q)}</div>
          <div class="ws-grid-2" style="margin-bottom:10px">
            <div class="ws-card">
              <div class="ws-card-head">◀ 입장 A (찬성 · 한쪽 의견과 근거)</div>
              ${ans(o0 || '', '입장 A의 주장과 근거를 적어 보세요.', 3)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">▶ 입장 B (반대 · 다른 쪽 의견과 근거)</div>
              ${ans(o1 || '', '입장 B의 주장과 근거를 적어 보세요.', 3)}
            </div>
          </div>
          <div class="ws-scale-bar">
            <div class="ws-scale-labels">
              <span>◀ ① 입장 A에 매우 동의</span>
              <span>② 입장 A 쪽</span>
              <span>③ 중립 · 절충</span>
              <span>④ 입장 B 쪽</span>
              <span>⑤ 입장 B에 매우 동의 ▶</span>
            </div>
            <div class="ws-scale-ticks">
              <span>( &nbsp;①&nbsp; )</span><span>━━━</span><span>( &nbsp;②&nbsp; )</span><span>━━━</span><span>( &nbsp;③&nbsp; )</span><span>━━━</span><span>( &nbsp;④&nbsp; )</span><span>━━━</span><span>( &nbsp;⑤&nbsp; )</span>
            </div>
            <p class="ws-scale-hint">※ 내가 선택한 번호에 ○ 표를 하고, 아래에 그렇게 생각한 까닭을 적어 보세요.</p>
          </div>
          <div style="margin-top:10px">${ans('', '내가 선택한 위치와 가장 설득력 있다고 생각한 근거:', 3)}</div>`;

      /* 22. Y차트 확장 (ychart) */
      case 'ychart':
        return `
          <p class="ws-inst">주제 <strong>'${esc(topic)}'</strong>과(와) 읽기 자료 「${esc(text.title)}」을(를) 떠올리며 <strong>보기 · 듣기 · 느끼기</strong> 세 영역으로 Y차트를 채워 봅시다.</p>
          <div class="ws-ychart-grid">
            <div class="ws-ychart-top">
              <div class="ws-card">
                <div class="ws-card-head">👀 눈으로 본 것 (모습 · 장면 · 표 · 그림)</div>
                ${ans(groundedSents[0] || '', '어떤 모습이나 장면이 눈에 보이나요?', 4)}
              </div>
              <div class="ws-card">
                <div class="ws-card-head">👂 귀로 들은 것 (말 · 소리 · 대화 · 설명)</div>
                ${ans(groundedSents[1] || '', '어떤 소리나 말이 들릴 것 같나요?', 4)}
              </div>
            </div>
            <div class="ws-ychart-stem">
              <div class="ws-card">
                <div class="ws-card-head">💛 마음으로 느낀 것 (감정 · 생각 · 다짐)</div>
                ${ans('', '이 모습을 보고 듣는다면 어떤 마음이 들까요? 어떤 실천을 하고 싶나요?', 3)}
              </div>
            </div>
          </div>`;

      /* 23. PMI (장점·단점·흥미로운 점) (pmi) */
      case 'pmi':
        return `
          <p class="ws-inst">주제 <strong>'${esc(topic)}'</strong>에 대해 <strong>P(좋은 점) · M(아쉬운 점) · I(흥미로운 점)</strong> 세 가지 시선으로 넓게 생각해 봅시다.</p>
          <div class="ws-grid-3">
            <div class="ws-card">
              <div class="ws-card-head">➕ P (Plus · 좋은 점)</div>
              <p class="ws-card-sub">도움이 되거나 훌륭한 점은 무엇인가요?</p>
              ${ans('', '좋은 점과 까닭을 적어 보세요.', 5)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">➖ M (Minus · 아쉬운 점)</div>
              <p class="ws-card-sub">불편하거나 조심해야 할 점은 무엇인가요?</p>
              ${ans('', '아쉬운 점이나 문제점을 적어 보세요.', 5)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">💡 I (Interesting · 흥미로운 점)</div>
              <p class="ws-card-sub">새롭거나 더 알고 싶은 아이디어는 무엇인가요?</p>
              ${ans('', '흥미로운 점이나 새로운 아이디어를 적어 보세요.', 5)}
            </div>
          </div>
          <div style="margin-top:10px">${ans('', 'P·M·I를 모두 살펴본 뒤 내린 나의 종합 생각:', 2)}</div>`;

      /* 24. 질문 그물망 (questionWeb) */
      case 'questionWeb':
        return `
          <p class="ws-inst">가운데 중심 주제 <strong>【${esc(topic)}】</strong>에서 출발해 궁금한 질문을 사방으로 뻗어 나가며 <strong>질문 그물망</strong>을 만들어 봅시다.</p>
          <div class="ws-qweb-grid">
            <div class="ws-card">
              <div class="ws-card-head">❓ 질문 ① (무엇 · 특징)</div>
              ${ans('', '무엇인지, 어떤 특징이 있는지 물어보는 질문', 3)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">❓ 질문 ② (까닭 · 원리)</div>
              ${ans('', '왜 그렇게 되는지 까닭을 묻는 질문', 3)}
            </div>
            <div class="ws-qweb-center">중심 주제<br><strong>${esc(topic)}</strong><br><small>(${esc(c1)} · ${esc(c2)})</small></div>
            <div class="ws-card">
              <div class="ws-card-head">❓ 질문 ③ (비교 · 관계)</div>
              ${ans('', '다른 것과 어떻게 같고 다른지 묻는 질문', 3)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">❓ 질문 ④ (생활 · 실천)</div>
              ${ans('', '우리 생활에 어떻게 쓰이고 실천할 수 있는지 묻는 질문', 3)}
            </div>
          </div>
          <div style="margin-top:10px">${ans('', '★ 그물망 질문 중 우리 모둠이 책이나 자료에서 꼭 답을 찾을 대표 질문 1개:', 2)}</div>`;

      /* 25. 질문 해부 전략 · 육하원칙 (5w1h) */
      case '5w1h':
        return `
          <p class="ws-inst">읽기 자료 「${esc(text.title)}」의 핵심 내용을 <strong>육하원칙(누가·언제·어디서·무엇을·어떻게·왜)</strong> 여섯 칸으로 나누어 꼼꼼히 정리해 봅시다.</p>
          <table class="ws-table">
            <tbody>
              <tr>
                <th style="width:18%">① 누가</th>
                <td style="width:32%">${ans('', '글의 중심 인물이나 대상', 2)}</td>
                <th style="width:18%">② 언제</th>
                <td style="width:32%">${ans('', '일어난 때나 시기', 2)}</td>
              </tr>
              <tr>
                <th>③ 어디서</th>
                <td>${ans('', '일어난 장소나 배경', 2)}</td>
                <th>④ 무엇을</th>
                <td>${ans(f0 || '', '가장 중요한 사건이나 내용', 2)}</td>
              </tr>
              <tr>
                <th>⑤ 어떻게</th>
                <td>${ans(f1 || '', '일이 이루어진 방법이나 과정', 3)}</td>
                <th>⑥ 왜</th>
                <td>${ans('', '그렇게 된 까닭이나 목적', 3)}</td>
              </tr>
            </tbody>
          </table>
          <div style="margin-top:10px">${ans('', '여섯 칸의 내용을 이어서 글의 핵심을 한두 문장으로 요약해 보세요:', 2)}</div>`;

      /* 26. 정보 장바구니 (infoBasket) */
      case 'infoBasket':
        return `
          <p class="ws-inst">탐구 질문 <strong>"${esc(q)}"</strong>을(를) 해결하는 데 <strong>꼭 필요한 정보만 골라 장바구니</strong>에 담고, 어디서 찾았는지 출처도 함께 적어 봅시다.</p>
          ${booksStrip}
          <table class="ws-table">
            <thead>
              <tr>
                <th style="width:10%">번호</th>
                <th style="width:52%">🛒 장바구니에 담은 꼭 필요한 정보</th>
                <th style="width:38%">어디서 찾았나요? (책 제목·지은이·쪽수)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th style="text-align:center">1</th>
                <td>${ans(f0 || '', '탐구 질문 해결에 꼭 필요한 사실 ①', 2)}</td>
                <td>${ans(text.customSource || '', '출처 적기', 2)}</td>
              </tr>
              <tr>
                <th style="text-align:center">2</th>
                <td>${ans(f1 || '', '탐구 질문 해결에 꼭 필요한 사실 ②', 2)}</td>
                <td>${ans('', '출처 적기', 2)}</td>
              </tr>
              <tr>
                <th style="text-align:center">3</th>
                <td>${ans(groundedSents[2] || '', '탐구 질문 해결에 꼭 필요한 사실 ③', 2)}</td>
                <td>${ans('', '출처 적기', 2)}</td>
              </tr>
              <tr>
                <th style="text-align:center">4</th>
                <td>${ans('', '탐구 질문 해결에 꼭 필요한 사실 ④', 2)}</td>
                <td>${ans('', '출처 적기', 2)}</td>
              </tr>
            </tbody>
          </table>
          <div style="margin-top:8px">${ans('', '🗑️ 장바구니에 담지 않고 뺀 정보(주제와 거리가 먼 내용)와 뺀 까닭:', 2)}</div>`;

      /* 27. 수학책을 읽는 열쇠 (mathKey) */
      case 'mathKey':
        return `
          <p class="ws-inst">읽기 자료 「${esc(text.title)}」이나 수학 문제·도서에서 <strong>수학 낱말, 조건, 풀이 과정, 생활 속 쓰임</strong>을 4가지 열쇠로 열어 봅시다.</p>
          <div class="ws-grid-2">
            <div class="ws-card">
              <div class="ws-card-head">🔑 열쇠 1. 중요한 수학 낱말 · 기호</div>
              ${ans(v0 ? `${v0.word}${v0.meaning ? `: ${v0.meaning}` : ''}${v1 ? `\n${v1.word}${v1.meaning ? `: ${v1.meaning}` : ''}` : ''}` : '', '글이나 문제에 나온 수학 낱말·기호와 뜻을 적어 보세요.', 3)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">🔑 열쇠 2. 알고 있는 조건 · 구하려는 것</div>
              ${ans(f0 || '', '• 주어진 수나 조건:\n• 내가 구해야 할 것:', 3)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">🔑 열쇠 3. 그림 · 표 · 식으로 나타내기</div>
              ${ans('', '수직선, 그림, 표, 식 가운데 알맞은 방법으로 풀이 과정을 써 보세요.', 4)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">🔑 열쇠 4. 생활 속 쓰임 · 내가 만든 문제</div>
              ${ans('', '이 수학 원리가 우리 생활에서 쓰이는 곳이나 비슷한 문제를 하나 만들어 보세요.', 4)}
            </div>
          </div>`;

      /* 28. 실마리 낱말로 유추하기 (clue) */
      case 'clue':
        return `
          <p class="ws-inst">글 「${esc(text.title)}」을(를) 읽다 처음 보는 낱말이 나오면 바로 넘기지 말고, <strong>앞뒤 문장의 실마리 낱말</strong>을 찾아 뜻을 짐작해 봅시다.</p>
          <table class="ws-table">
            <thead>
              <tr>
                <th style="width:18%">알고 싶은 낱말</th>
                <th style="width:30%">앞뒤 문장의 실마리 낱말</th>
                <th style="width:26%">내가 짐작한 뜻</th>
                <th style="width:26%">확인한 뜻 (글·사전)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="text-align:center;vertical-align:middle">${v0 ? `<strong>${esc(v0.word)}</strong>` : ans('', '낱말 ①', 2)}</td>
                <td>${ans('', '뜻을 짐작하게 해 준 앞뒤 낱말', 2)}</td>
                <td>${ans('', '내 생각으로 짐작한 뜻', 2)}</td>
                <td>${ans(v0 && v0.meaning ? v0.meaning : '', '사전·선생님 설명으로 확인한 뜻', 2)}</td>
              </tr>
              <tr>
                <td style="text-align:center;vertical-align:middle">${v1 ? `<strong>${esc(v1.word)}</strong>` : ans('', '낱말 ②', 2)}</td>
                <td>${ans('', '뜻을 짐작하게 해 준 앞뒤 낱말', 2)}</td>
                <td>${ans('', '내 생각으로 짐작한 뜻', 2)}</td>
                <td>${ans(v1 && v1.meaning ? v1.meaning : '', '사전·선생님 설명으로 확인한 뜻', 2)}</td>
              </tr>
              <tr>
                <td>${ans('', '글에서 직접 고른 낱말 ③', 2)}</td>
                <td>${ans('', '앞뒤 문장의 실마리', 2)}</td>
                <td>${ans('', '내가 짐작한 뜻', 2)}</td>
                <td>${ans('', '확인한 뜻', 2)}</td>
              </tr>
            </tbody>
          </table>`;

      /* 29. 중심생각 수레바퀴 (wheel) */
      case 'wheel':
        return `
          <p class="ws-inst">읽기 자료 「${esc(text.title)}」의 <strong>중심생각을 가운데 바퀴축</strong>에 적고, 중심생각을 받쳐 주는 <strong>뒷받침 내용 4가지</strong>를 둘레 바퀴살에 정리해 봅시다.</p>
          <div class="ws-wheel-grid">
            <div class="ws-card">
              <div class="ws-card-head">① 뒷받침 내용 1</div>
              ${ans(groundedSents[0] || '', '중심생각을 설명하는 첫 번째 사실·예시', 3)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">② 뒷받침 내용 2</div>
              ${ans(groundedSents[1] || '', '중심생각을 설명하는 두 번째 사실·예시', 3)}
            </div>
            <div class="ws-wheel-hub">
              <div class="ws-card-head" style="text-align:center">☸️ 가운데 중심생각 (글 전체에서 가장 말하고 싶은 것)</div>
              ${ans('', `「${text.title}」의 중심생각을 한 문장으로 적어 보세요.`, 2)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">③ 뒷받침 내용 3</div>
              ${ans(groundedSents[2] || '', '중심생각을 설명하는 세 번째 사실·예시', 3)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">④ 뒷받침 내용 4</div>
              ${ans(groundedSents[3] || '', '중심생각을 설명하는 네 번째 사실·예시', 3)}
            </div>
          </div>`;

      /* 그 밖의 전략: 전략에 정의된 활동 절차를 단계별 기록칸으로 구성 */
      default: {
        const steps = (strat.steps && strat.steps.length) ? strat.steps : [strat.act || '활동 내용을 기록한다'];
        const prompt = (strat.prompts && strat.prompts[0]) || q;
        return `
          <div class="ws-prompt-box">
            <strong>생각 질문:</strong> ${esc(prompt)}<br>
            <strong>활용 읽기 자료:</strong> 「${esc(text.title)}」 ${plan.track !== 'B' ? `(연계 서가: KDC ${esc(kdc.code)} ${esc(kdc.name)})` : ''}
          </div>
          ${booksStrip}
          <table class="ws-table">
            <tbody>
              ${steps.map((st, i) => `<tr><th style="width:32%">${i + 1}. ${esc(st)}</th><td>${ans('', '', i === 1 ? 4 : 3)}</td></tr>`).join('')}
            </tbody>
          </table>`;
      }
    }
  }

  /** 전용 템플릿이 구현된 wsType 목록 (QA 검증용) */
  const DEDICATED_WS_TYPES = [
    'kwls', 'stw', 'frayer', 'kdc', 'keyword', 'factOpinion',
    'trustCheck', 'sourceTrace', 'citation', 'conceptMap', 'web',
    'venn', 'compareTable', 'commonPattern', 'caseMatrix',
    'chain', 'timeline', 'generalization', 'genRefine', 'headline', 'spw',
    'grasps', 'fourBox', 'actionPlan', 'analogy',
    'usedToThink', 'bridge321', 'cec', 'selfCheck', 'journey', 'exit',
    'sq3r', 'qar', 'magnetSummary', 'underline',
    'minibook', 'cardNews', 'sketch', 'oneCard',
    'questionClassify', 'dataCard', 'observationLog', 'handDraw', 'consonantChart',
    'trueFalse', 'anticipation', 'cloze', 'errorFind',
    'charMap', 'storyMap', 'emotion', 'pyramid', 'scale', 'ychart',
    'pmi', 'questionWeb', '5w1h', 'infoBasket', 'mathKey', 'clue', 'wheel',
  ];

  /**
   * 선택된 전략 목록 전체에 대해 맞춤형 활동지 세트 생성
   * @param {Object} options { mode: 'student'|'teacher', fontSize: 'normal'|'large', boxHeight: 'normal'|'tall' }
   */
  function generateWorksheets(plan, readingText, extraWorksheetIds, options) {
    const baseOpts = options || plan.worksheetOptions || {};
    const opts = {
      mode: baseOpts.mode === 'teacher' ? 'teacher' : 'student',
      fontSize: baseOpts.fontSize === 'large' ? 'large' : 'normal',
      boxHeight: baseOpts.boxHeight === 'tall' ? 'tall' : 'normal',
    };
    const strats = [...(plan.strategies || [])];
    (extraWorksheetIds || []).forEach(id => {
      const s = global.StrategyCatalog.byId[id];
      if (s && !strats.some(x => x.id === s.id)) strats.push(s);
    });

    const pageClasses = [
      'worksheet-page',
      opts.mode === 'teacher' ? 'ws-mode-teacher' : 'ws-mode-student',
      opts.fontSize === 'large' ? 'ws-font-large' : 'ws-font-normal',
      opts.boxHeight === 'tall' ? 'ws-box-tall' : 'ws-box-normal',
    ].join(' ');

    return strats.map((strat, idx) => ({
      id: strat.id,
      name: strat.name,
      category: strat.cat,
      wsType: strat.ws,
      hasDedicatedTemplate: DEDICATED_WS_TYPES.includes(strat.ws),
      mode: opts.mode,
      html: `
        <section class="${pageClasses}" data-ws-id="${esc(strat.id)}" data-ws-type="${esc(strat.ws || 'default')}" data-ws-mode="${esc(opts.mode)}">
          ${renderHeader(plan, strat, idx + 1, strats.length, opts)}
          <div class="ws-sheet-body">
            ${global.Util.fixJosa(renderBody(strat.ws, strat, plan, readingText, opts))}
          </div>
        </section>`,
    }));
  }

  global.Worksheets = { generateWorksheets, DEDICATED_WS_TYPES };
})(window);
