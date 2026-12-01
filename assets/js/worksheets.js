/* =====================================================================
 *  텍스트·전략 맞춤형 활동지 생성 엔진 (worksheets.js)
 *  - 선택한 수업 전략(60여 종)과 생성된 읽기 텍스트의 핵심 어휘·문장·
 *    KDC 분류·탐구 질문·일반화 문장을 결합하여 교사가 즉시 A4 인쇄하여
 *    배부할 수 있는 학생용 활동지(예시 답안 미포함, 수기 작성 간격 확보)를 생성합니다.
 * ===================================================================== */
(function (global) {
  'use strict';
  const { esc } = global.Util;

  /** 학생 직접 작성란 (예시 답안 표출 금지 · 인쇄 후 수기 작성에 적합한 넉넉한 여백과 간격 유지) */
  function ans(_teacherText, placeholder, lines) {
    const lineCount = Math.max(2, lines || 2);
    const h = Math.max(76, lineCount * 38);
    return `
      <div class="ws-write-box" style="min-height:${h}px">
        ${placeholder ? `<div class="ws-student-hint">${esc(placeholder)}</div>` : ''}
      </div>`;
  }

  /** 공통 활동지 상단 헤더 (학년·반·번호·이름·단원·전략 배지) */
  function renderHeader(plan, strat, idx, total) {
    return `
      <div class="ws-sheet-header">
        <div class="ws-sheet-top">
          <span class="ws-badge-track">${esc(plan.trackBadge)}</span>
          <span class="ws-badge-strat">활동지 ${idx}/${total} · ${esc(strat.cat)} 【${esc(strat.name)}】</span>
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
              <td style="min-width:78px"></td>
            </tr>
          </table>
        </div>
        <div class="ws-guide-strip">
          <strong>활동 안내:</strong> ${esc(strat.desc)}
          ${strat.steps && strat.steps.length ? `<span class="ws-step-pills">${strat.steps.map((s, i) => `<em>${i + 1}</em> ${esc(s)}`).join(' → ')}</span>` : ''}
        </div>
      </div>`;
  }

  /* =====================================================================
   *  전략별 전용 활동지 템플릿 렌더러
   * ===================================================================== */
  function renderBody(wsType, strat, plan, text) {
    const topic = plan.topic;
    const [c1, c2] = plan.conceptualFrame.macroConcepts;
    const q = plan.conceptualFrame.conceptualQ;
    const gen = plan.conceptualFrame.generalization;
    const kdc = plan.kdcRecommendations[0] || { code: '000', name: '총류', sub: '' };
    const v0 = text.vocab[0] || { word: c1, meaning: '' };
    const v1 = text.vocab[1] || { word: c2, meaning: '' };
    const f0 = text.factSentences[0] || '';
    const f1 = text.factSentences[1] || '';
    const o0 = text.opinionSentences[0] || '';
    const o1 = text.opinionSentences[1] || '';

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
                <td>${ans(`우리 주변에서 '${topic}'과(와) 관련된 모습을 본 적이 있다.`, '수업 전에 알고 있던 경험이나 지식을 적어 보세요.', 5)}</td>
                <td>${ans(q, '오늘 글을 읽으며 꼭 알아내고 싶은 질문을 적어 보세요.', 5)}</td>
                <td>${ans(f0, `「${text.title}」을(를) 읽고 새롭게 알게 된 핵심 내용을 적어 보세요.`, 5)}</td>
                <td>${ans(`도서관 KDC ${kdc.code}번대(${kdc.name}) 서가에서 다른 나라의 사례도 더 찾아보고 싶다.`, '수업 후 더 궁금해진 점이나 찾아볼 자료를 적어 보세요.', 5)}</td>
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
          <div class="ws-kdc-strip">
            ${global.Recommender.KDC_TABLE.map(k => `<span class="ws-kdc-chip"><strong>${k.code}</strong> ${esc(k.name)}</span>`).join('')}
          </div>
          <table class="ws-table">
            <tbody>
              <tr>
                <th style="width:24%">1. 예상 KDC 주제 번호</th>
                <td>
                  <p style="margin:0 0 8px;font-size:12.5px;color:#475569">위 10가지 분류 중 '${esc(topic)}' 관련 책이 꽂혀 있을 번호를 고르고 그 까닭을 써 보세요.</p>
                  ${ans('', '예상 분류 번호: (         )번대 / 그렇게 생각한 까닭:', 3)}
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
      case 'factopinion':
      case 'truefalse':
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
                <td>① ${esc(f0)}</td>
                <td style="text-align:center;vertical-align:middle;line-height:2">□ 사실<br>□ 의견</td>
                <td>${ans('', '판단한 까닭을 적어 보세요.', 2)}</td>
              </tr>
              <tr>
                <td>② ${esc(o0)}</td>
                <td style="text-align:center;vertical-align:middle;line-height:2">□ 사실<br>□ 의견</td>
                <td>${ans('', '판단한 까닭을 적어 보세요.', 2)}</td>
              </tr>
              <tr>
                <td>③ ${esc(f1)}</td>
                <td style="text-align:center;vertical-align:middle;line-height:2">□ 사실<br>□ 의견</td>
                <td>${ans('', '판단한 까닭을 적어 보세요.', 2)}</td>
              </tr>
              <tr>
                <td>④ 내가 글에서 직접 찾은 문장:<br>${ans('', '글에서 사실 또는 의견 문장 하나를 찾아 옮겨 적어 보세요.', 2)}</td>
                <td style="text-align:center;vertical-align:middle;line-height:2">□ 사실<br>□ 의견</td>
                <td>${ans('', '판단한 까닭을 적어 보세요.', 2)}</td>
              </tr>
            </tbody>
          </table>`;

      /* 7. 믿을 만한 자료 확인하기 (초등 5~6학년 눈높이 4가지 점검표) */
      case 'trustCheck':
      case 'sourceTrace':
        return `
          <p class="ws-inst">수업 읽기 자료 「${esc(text.title)}」 또는 도서관·인터넷에서 찾은 자료가 <strong>믿을 만한 자료</strong>인지 4가지 질문으로 꼼꼼히 확인해 봅시다.</p>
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
              ${ans(`'${itemA}'은(는) 기본 구조와 원리를 형성하는 출발점이 된다.`, `'${itemA}'에만 해당하는 특징을 적어 보세요.`, 4)}
            </div>
            <div class="ws-venn-box center">
              <div class="ws-card-head">공통점 (함께 만나는 점)</div>
              ${ans(`둘 다 '${topic}'을(를) 이루는 핵심 요소이며 '${c1}' 원리로 연결되어 '${c2}'에 영향을 준다.`, '두 대상이 공통으로 가진 성질이나 원리를 적어 보세요.', 4)}
            </div>
            <div class="ws-venn-box right">
              <div class="ws-card-head">【${esc(itemB)}】만의 특징 (차이점)</div>
              ${ans(`'${itemB}'은(는) 실제 생활 맥락에서 적용되고 변화가 드러나는 과정이다.`, `'${itemB}'에만 해당하는 특징을 적어 보세요.`, 4)}
            </div>
          </div>`;

      /* 11. 인과관계 사슬망 / 연표 흐름 */
      case 'chain':
      case 'timeline':
        return `
          <p class="ws-inst">글 「${esc(text.title)}」에 나타난 원인과 결과(또는 시간의 흐름)를 사슬 고리로 이어 정리해 봅시다.</p>
          <div class="ws-chain-row">
            <div class="ws-chain-step">
              <div class="ws-card-head">① 시작 원인 · 배경</div>
              ${ans(`'${plan.contentElements.knowledge[0] || topic}'에서 작은 변화나 문제가 시작됨`, '무엇 때문에 일이 시작되었나요?', 3)}
            </div>
            <div class="ws-chain-arrow">➜</div>
            <div class="ws-chain-step">
              <div class="ws-card-head">② 중간 과정 (${esc(c1)})</div>
              ${ans(`연결된 요소들이 서로 '${c1}'하며 영향이 주변으로 확산됨`, '그 일로 인해 어떤 과정이 이어졌나요?', 3)}
            </div>
            <div class="ws-chain-arrow">➜</div>
            <div class="ws-chain-step">
              <div class="ws-card-head">③ 나타난 결과 (${esc(c2)})</div>
              ${ans(`전체 모습에 '${c2}'이(가) 나타나며 새로운 균형이나 해결이 필요해짐`, '결국 어떤 결과가 나타났나요?', 3)}
            </div>
          </div>
          <div style="margin-top:8px">${ans(gen, '사슬 전체를 보고 깨달은 원리를 한 문장으로 정리해 보세요.', 2)}</div>`;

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
              ${ans(`예전에는 '${topic}'이(가) 나와는 멀거나 단순한 낱말이라고만 생각했다.`, '수업 전에 가지고 있던 생각을 솔직하게 적어 보세요.', 3)}
            </div>
            <div class="ws-card">
              <div class="ws-card-head">🌳 수업 후: 지금은 이렇게 생각한다!</div>
              ${ans(`지금은 '${topic}' 속에서 '${c1}'과(와) '${c2}'이(가) 서로 깊이 연결되어 우리 생활에 큰 영향을 준다고 생각한다.`, '수업 후 넓어진 생각과 그 까닭을 적어 보세요.', 3)}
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
                <td>${ans(text.questions.factual, '제목과 굵은 글씨를 보고 떠오른 질문을 적어 보세요.', 2)}</td>
              </tr>
              <tr>
                <th>2. 문단별 자석 낱말(핵심어) 뽑기</th>
                <td>
                  <div class="ws-vocab-chips">${text.keywords.map(k => `<span class="ws-chip">${esc(k)}</span>`).join('')}</div>
                  ${ans(`1문단: ${topic} / 2문단: ${c1} / 3문단: ${c2} / 4문단: 실천과 적용`, '각 문단에서 가장 중요한 자석 낱말을 골라 보세요.', 2)}
                </td>
              </tr>
              <tr>
                <th>3. 글에서 바로 찾은 답 vs 생각해서 찾은 답 (QAR)</th>
                <td>${ans(`• 바로 찾은 답: ${f0}\n• 생각해서 찾은 답: ${gen}`, '글에 그대로 있는 내용과 내 생각을 더해 찾은 내용을 나누어 적어 보세요.', 3)}</td>
              </tr>
              <tr>
                <th>4. 나만의 한 줄 요약문</th>
                <td>${ans(`「${text.title}」은(는) '${topic}'에서 나타나는 '${c1}'과(와) '${c2}'의 원리를 설명하고 올바른 실천을 강조하는 글이다.`, '자석 낱말들을 모두 넣어 글을 한두 문장으로 요약해 보세요.', 2)}</td>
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

      /* 17. 기본 범용 구조화 활동지 (나머지 모든 전략 대응) */
      default:
        return `
          <div class="ws-prompt-box">
            <strong>탐구 질문:</strong> ${esc(q)}<br>
            <strong>활용 읽기 자료:</strong> 「${esc(text.title)}」 ${plan.track !== 'B' ? `(연계 서가: KDC ${esc(kdc.code)} ${esc(kdc.name)})` : ''}
          </div>
          <table class="ws-table">
            <tbody>
              <tr>
                <th style="width:26%">1단계: 핵심 어휘 & 사전 생각</th>
                <td>
                  <div class="ws-vocab-chips">${text.vocab.map(v => `<span class="ws-chip"><strong>${esc(v.word)}</strong></span>`).join('')}</div>
                  ${ans('', '위 핵심 어휘를 살펴보고 주제에 대해 떠오르는 나의 생각을 적어 보세요.', 3)}
                </td>
              </tr>
              <tr>
                <th>2단계: 【${esc(strat.name)}】 핵심 탐구 기록</th>
                <td>${ans('', `${strat.act || '글의 내용을 분석하여 표나 그림, 문장으로 정리해 보세요.'}`, 5)}</td>
              </tr>
              <tr>
                <th>3단계: 모둠 생각 나누기 & 일반화 결론</th>
                <td>${ans('', '친구들과 생각을 나눈 뒤 오늘 깨달은 핵심 원리를 나의 한 문장으로 정리해 보세요.', 3)}</td>
              </tr>
            </tbody>
          </table>`;
    }
  }

  /**
   * 선택된 전략 목록 전체에 대해 맞춤형 활동지 세트 생성
   */
  function generateWorksheets(plan, readingText, extraWorksheetIds) {
    const strats = [...(plan.strategies || [])];
    (extraWorksheetIds || []).forEach(id => {
      const s = global.StrategyCatalog.byId[id];
      if (s && !strats.some(x => x.id === s.id)) strats.push(s);
    });

    return strats.map((strat, idx) => ({
      id: strat.id,
      name: strat.name,
      category: strat.cat,
      wsType: strat.ws,
      html: `
        <section class="worksheet-page" data-ws-id="${esc(strat.id)}">
          ${renderHeader(plan, strat, idx + 1, strats.length)}
          <div class="ws-sheet-body">
            ${renderBody(strat.ws, strat, plan, readingText)}
          </div>
        </section>`,
    }));
  }

  global.Worksheets = { generateWorksheets };
})(window);
