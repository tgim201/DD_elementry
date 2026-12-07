// 자동 생성 파일입니다. 직접 수정하지 말고 build-data.ps1 을 실행하세요.
// 생성 시각: 2026-12-07 15:52:27
window.TTL_SOURCES = {
  "concept_inquiry.ttl": "@prefix ci:   <http://example.org/concept-inquiry/> .\n@prefix is:   <http://example.org/instruction-strategy#> .\n@prefix read: <http://example.org/reading#> .\n@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix owl:  <http://www.w3.org/2002/07/owl#> .\n@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .\n@prefix dc:   <http://purl.org/dc/elements/1.1/> .\n\n# =================================================================\n# 개념기반 탐구 6단계 수업전략 온톨로지 (신규 작성 2026-12-01)\n# -----------------------------------------------------------------\n# - Erickson & French의 개념기반 탐구 모형 중 '성찰하기'를 뺀 6단계를 대상으로 함\n#   (성찰은 단원 전체에 걸쳐 이루어지므로 별도 전략을 두지 않음)\n# - Big6·직소는 지도안 전체를 관통하는 전략이므로 단계별 전략에서 제외\n# - 우리말로 옮겼을 때 어색한 이름(보·생·궁, 색·상·은 등)은 쓰지 않고 수업 현장 용어로 정리\n# - [2026-12-07] 정보활용·독서전략 중 탐구 단계(또는 교재 표)와 겹치는 26종을\n#   이 파일로 옮김. 정본 URI는 ci:Strat_* 이며 두 파일에서는 정의를 삭제함\n#   (is:infoLiteracyStage, is:hasGenre 값은 옮긴 전략에 그대로 보존)\n# - 교과 기능어·정보 장르는 instruction_strategy.ttl 의 URI(is:)를 참조\n# - ci:strat2_ConceptSorting 은 readstrategy.ttl 의 '분류' 기능에서 참조하므로 URI를 유지함\n# - 학년 표기: 저(1~2)·중(3~4)·고(5~6), 저·중, 중·고, 전학년 (instruction_strategy.ttl 과 동일)\n# =================================================================\n\n# -----------------------------------------------------------------\n# 교재 전략 추가 (2026-12-07)\n# - 참고: 『개념기반 탐구학습의 실천』(신광미·강현석 공역, 학지사)\n#         표 4-1, 5-2, 6-1, 7-1, 8-2, 9-2\n# - ci:bookTerm / ci:bookTable / ci:bookPage 가 있는 항목이 교재 기반 추가분\n# - 설명·활동 순서·발문·산출물·학년군·기능어는 초등 수업용으로 새로 작성한 것\n# - 제외: 초등에 어려운 전략, 번역이 어색한 전략, 기존 전략과 겹치는 전략\n# -----------------------------------------------------------------\n\nci:ConceptBasedInquiryOntology a owl:Ontology ;\n    dc:source \"신광미·강현석 공역, 『개념기반 탐구학습의 실천』, 학지사\"@ko ;\n    dc:title \"개념기반 탐구 6단계 수업전략 온톨로지\"@ko ;\n    rdfs:comment \"개념기반 탐구학습의 6단계(관계 맺기–집중하기–조사하기–조직하기–일반화하기–전이하기)별 목표와 초등 수업에 알맞은 교수·학습 전략을 연결한 온톨로지. 정보활용 수업전략·독서전략 온톨로지와 함께 불러와 사용한다.\"@ko .\n\n# =================================================================\n# 클래스\n# =================================================================\n\nci:InquiryPhase a owl:Class ;\n    rdfs:label \"탐구 단계\"@ko .\n\nci:InquiryStrategy a owl:Class ;\n    rdfs:label \"탐구 단계 전략\"@ko ;\n    rdfs:comment \"개념기반 탐구의 특정 단계에서 학생의 사고를 돕기 위해 쓰는 교수·학습 전략.\"@ko .\n\n# =================================================================\n# 속성 — 탐구 단계\n# =================================================================\n\nci:sequenceNumber a owl:DatatypeProperty ;\n    rdfs:domain ci:InquiryPhase ; rdfs:range xsd:integer ;\n    rdfs:label \"단계 순서\"@ko .\n\nci:nextPhase a owl:ObjectProperty ;\n    rdfs:domain ci:InquiryPhase ; rdfs:range ci:InquiryPhase ;\n    rdfs:label \"다음 단계\"@ko .\n\nci:phaseGoal a owl:DatatypeProperty ;\n    rdfs:domain ci:InquiryPhase ; rdfs:range xsd:string ;\n    rdfs:label \"단계 목표\"@ko .\n\nci:teacherRole a owl:DatatypeProperty ;\n    rdfs:domain ci:InquiryPhase ; rdfs:range xsd:string ;\n    rdfs:label \"교사의 역할\"@ko .\n\nci:keyQuestionExample a owl:DatatypeProperty ;\n    rdfs:domain ci:InquiryPhase ; rdfs:range xsd:string ;\n    rdfs:label \"단계 핵심 발문 예시\"@ko .\n\nci:assessmentFocus a owl:DatatypeProperty ;\n    rdfs:domain ci:InquiryPhase ; rdfs:range xsd:string ;\n    rdfs:label \"평가 초점\"@ko .\n\nci:hasStrategy a owl:ObjectProperty ;\n    rdfs:domain ci:InquiryPhase ;\n    rdfs:label \"단계에 알맞은 전략\"@ko ;\n    rdfs:comment \"이 파일의 ci:InquiryStrategy 를 값으로 가짐.\"@ko .\n\n# =================================================================\n# 속성 — 전략\n# =================================================================\n\nci:strategyType a owl:DatatypeProperty ;\n    rdfs:domain ci:InquiryStrategy ; rdfs:range xsd:string ;\n    rdfs:label \"전략 유형\"@ko ;\n    rdfs:comment \"사고 루틴 / 질문 전략 / 개념 형성 / 조사 활동 / 그래픽 조직자 / 글쓰기 비계 / 수행 과제 중 하나\"@ko .\n\nci:strategyDescription a owl:DatatypeProperty ;\n    rdfs:domain ci:InquiryStrategy ; rdfs:range xsd:string ;\n    rdfs:label \"전략 설명\"@ko .\n\nci:activitySteps a owl:DatatypeProperty ;\n    rdfs:domain ci:InquiryStrategy ; rdfs:range xsd:string ;\n    rdfs:label \"활동 순서\"@ko .\n\nci:teacherPrompt a owl:DatatypeProperty ;\n    rdfs:domain ci:InquiryStrategy ; rdfs:range xsd:string ;\n    rdfs:label \"교사 발문 예시\"@ko .\n\nci:expectedProduct a owl:DatatypeProperty ;\n    rdfs:domain ci:InquiryStrategy ; rdfs:range xsd:string ;\n    rdfs:label \"학생 산출물\"@ko .\n\nci:targetSchoolLevel a owl:DatatypeProperty ;\n    rdfs:domain ci:InquiryStrategy ; rdfs:range xsd:string ;\n    rdfs:label \"대상 학년군\"@ko .\n\nci:relatedSkillVerb a owl:ObjectProperty ;\n    rdfs:domain ci:InquiryStrategy ; rdfs:range is:CurriculumSkillVerb ;\n    rdfs:label \"연결 교과 기능어\"@ko ;\n    rdfs:comment \"instruction_strategy.ttl 의 교과 기능어(41개)와 연결하여 기능어 기반 전략 추천에 활용.\"@ko .\n\nci:bookTerm a owl:DatatypeProperty ;\n    rdfs:label \"교재 용어\"@ko .\n\nci:bookTable a owl:DatatypeProperty ;\n    rdfs:label \"교재 표 번호\"@ko .\n\nci:bookPage a owl:DatatypeProperty ;\n    rdfs:range xsd:integer ;\n    rdfs:label \"교재 쪽수\"@ko .\n\n# =================================================================\n# 1단계: 관계 맺기\n# =================================================================\n\nci:phase1_Engage a ci:InquiryPhase ;\n    rdfs:label \"1단계: 관계 맺기\"@ko ;\n    ci:sequenceNumber 1 ;\n    ci:phaseGoal \"학생의 호기심을 깨우고, 배울 주제를 자신의 삶과 경험에 연결한다.\"@ko ;\n    ci:teacherRole \"궁금증을 일으키는 자료를 제시하고, 학생이 이미 알고 있는 것과 궁금한 것을 자유롭게 꺼내도록 돕는다.\"@ko ;\n    ci:keyQuestionExample \"무엇이 보이나요? 이것을 보니 어떤 생각이 드나요? 무엇이 궁금한가요?\"@ko ;\n    ci:assessmentFocus \"사전 지식 수준, 주제에 대한 관심과 질문 생성 여부(관찰 평가)\"@ko ;\n    ci:hasStrategy ci:Strat_시뮬레이션, ci:Strat_실험_놀이, ci:Strat_거미줄_토론, ci:Strat_네모퉁이_토론,\n                   ci:Strat_미스터리_상자, ci:Strat_보고_생각하고_궁금해하기, ci:Strat_갤러리_워크,\n                   ci:Strat_KWLS, ci:Strat_라면_대화, ci:Strat_Y차트_확장, ci:Strat_사진_속으로 ;\n    ci:nextPhase ci:phase2_Focus .\n\nci:Strat_미스터리_상자 a ci:InquiryStrategy ;\n    rdfs:label \"미스터리 상자\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"주제와 관련된 실물·사진·글 조각을 상자에 담아 하나씩 꺼내 보며 무엇에 관한 공부인지 추측하게 하여 호기심을 일으킨다.\"@ko ;\n    ci:activitySteps \"① 상자 속 단서를 하나씩 꺼내 보여 준다 ② 단서마다 떠오르는 생각을 짝과 나눈다 ③ 단서를 모아 오늘 배울 주제를 추측한다 ④ 추측과 궁금한 점을 칠판에 모은다\"@ko ;\n    ci:teacherPrompt \"이 물건들은 어떤 공통점이 있을까요? 우리가 무엇을 배우게 될지 추측해 볼까요?\"@ko ;\n    ci:expectedProduct \"주제 추측 메모, 궁금한 질문 목록\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_예측하기, is:Verb_추론하기, is:Verb_질문하기 .\n\nci:Strat_보고_생각하고_궁금해하기 a ci:InquiryStrategy ;\n    rdfs:label \"보고-생각하고-궁금해하기\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"사진·그림·영상을 자세히 관찰한 뒤, 본 것과 생각한 것과 궁금한 것을 차례로 구분해 말하거나 적게 하는 사고 루틴(Project Zero의 See-Think-Wonder).\"@ko ;\n    ci:activitySteps \"① 자료를 1~2분 동안 조용히 관찰한다 ② '본 것'을 사실대로 적는다 ③ '생각한 것'을 이유와 함께 적는다 ④ '궁금한 것'을 질문으로 적고 모둠과 나눈다\"@ko ;\n    ci:teacherPrompt \"무엇이 보이나요? 왜 그렇게 생각했나요? 더 알고 싶은 것은 무엇인가요?\"@ko ;\n    ci:expectedProduct \"세 칸 활동지(본 것·생각한 것·궁금한 것)\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_탐색하기, is:Verb_생각하기, is:Verb_질문하기 .\n\nci:Strat_갤러리_워크 a ci:InquiryStrategy ;\n    rdfs:label \"갤러리 워크(둘러보기)\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"교실 곳곳에 주제와 관련된 사진·자료를 붙여 두고 모둠별로 돌아보며 떠오르는 생각과 질문을 붙임쪽지에 남기게 한다.\"@ko ;\n    ci:activitySteps \"① 교실 벽에 자료 4~6개를 붙인다 ② 모둠별로 정해진 시간 동안 자료를 돌아본다 ③ 자료마다 생각이나 질문을 붙임쪽지에 남긴다 ④ 제자리로 돌아와 가장 많이 나온 질문을 함께 확인한다\"@ko ;\n    ci:teacherPrompt \"가장 눈길이 간 자료는 무엇인가요? 친구들이 남긴 질문 중 함께 탐구해 보고 싶은 것은 무엇인가요?\"@ko ;\n    ci:expectedProduct \"자료별 붙임쪽지 생각·질문 모음\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_탐색하기, is:Verb_공유하기, is:Verb_질문하기 .\n\nci:Strat_시뮬레이션 a ci:InquiryStrategy ;\n    rdfs:label \"시뮬레이션\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"실제 생활에서 일어날 법한 상황을 교실에 꾸미고 직접 겪어 보며 배울 주제에 호기심을 갖게 한다.\"@ko ;\n    ci:activitySteps \"① 상황과 역할, 지켜야 할 약속을 확인한다 ② 정해진 역할에 따라 상황을 겪어 본다 ③ 겪으며 느낀 점과 어려웠던 점을 나눈다 ④ 실제 생활과 연결해 궁금한 점을 적는다\"@ko ;\n    ci:teacherPrompt \"그 상황에서 어떤 생각이 들었나요? 실제 생활에서도 비슷한 일을 본 적이 있나요?\"@ko ;\n    ci:expectedProduct \"느낀 점과 궁금한 질문 메모\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_참여하기, is:Verb_생각하기, is:Verb_질문하기 ;\n    ci:bookTerm \"시뮬레이션\"@ko ;\n    ci:bookTable \"4-1\" ;\n    ci:bookPage 96 .\n\nci:Strat_실험_놀이 a ci:InquiryStrategy ;\n    rdfs:label \"실험 놀이\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"정답을 미리 알려 주지 않고, 열린 탐구 질문을 바탕으로 재료를 자유롭게 만지고 시험하며 관찰하게 한다.\"@ko ;\n    ci:activitySteps \"① 안전 약속을 확인하고 재료를 받는다 ② 재료를 자유롭게 만지고 시험해 본다 ③ 눈에 띈 현상을 말하거나 그림으로 남긴다 ④ 더 알아보고 싶은 질문을 만든다\"@ko ;\n    ci:teacherPrompt \"이렇게 해 보면 어떻게 될까요? 무엇이 신기했나요?\"@ko ;\n    ci:expectedProduct \"관찰 그림과 궁금한 질문\"@ko ;\n    ci:targetSchoolLevel \"저·중\"@ko ;\n    ci:relatedSkillVerb is:Verb_탐색하기, is:Verb_예측하기, is:Verb_질문하기 ;\n    ci:bookTerm \"실험 놀이\"@ko ;\n    ci:bookTable \"4-1\" ;\n    ci:bookPage 98 .\n\nci:Strat_거미줄_토론 a ci:InquiryStrategy ;\n    rdfs:label \"거미줄 토론\"@ko ;\n    ci:strategyType \"질문 전략\"@ko ;\n    ci:strategyDescription \"둥글게 앉아 토론하는 동안 말이 오간 순서를 선으로 이어 그리고, 그 그림을 보며 참여 모습과 생각의 흐름을 돌아본다.\"@ko ;\n    ci:activitySteps \"① 둥글게 앉아 토론 질문을 확인한다 ② 발언할 때마다 기록자가 선을 이어 그린다 ③ 친구의 말에 이어서 생각과 질문을 말한다 ④ 완성된 거미줄 그림을 보며 참여를 돌아본다\"@ko ;\n    ci:teacherPrompt \"앞 친구의 말에 덧붙이고 싶은 생각이 있나요? 거미줄 모양을 보니 무엇을 알 수 있나요?\"@ko ;\n    ci:expectedProduct \"토론 거미줄 그림, 남은 질문 목록\"@ko ;\n    ci:targetSchoolLevel \"고\"@ko ;\n    ci:relatedSkillVerb is:Verb_토론하기, is:Verb_소통하기, is:Verb_참여하기 ;\n    ci:bookTerm \"거미줄 토론\"@ko ;\n    ci:bookTable \"4-1\" ;\n    ci:bookPage 106 .\n\nci:Strat_KWLS a ci:InquiryStrategy ;\n    rdfs:label \"KWLS\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"KWL(알고 있는 것-알고 싶은 것-알게 된 것)에 S(Still wondering) 추가해 '아직 궁금한 것' 을 기록\"@ko ;\n    ci:activitySteps \"① K칸에 이미 알고 있는 것을, W칸에 알고 싶은 질문을 적는다 ② 읽고 탐구하며 새로 알게 된 내용(L)을 정리한다 ③ 수업 후에도 아직 궁금한 것(S)을 적는다\"@ko ;\n    ci:teacherPrompt \"이 주제에 대해 이미 알고 있는 것은 무엇인가요? 오늘 무엇을 알고 싶나요? 질문으로 써 볼까요? (정리) 새로 알게 된 것과 아직 궁금한 것은 무엇인가요?\"@ko ;\n    ci:expectedProduct \"KWLS 네 칸 활동지\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_예측하기, is:Verb_질문하기, is:Verb_탐색하기 ;\n    is:infoLiteracyStage \"1.0\"@ko ;\n    is:hasGenre is:Genre_논픽션_주장_근거 .\n\nci:Strat_라면_대화 a ci:InquiryStrategy ;\n    rdfs:label \"라면 대화\"@ko ;\n    ci:strategyType \"질문 전략\"@ko ;\n    ci:strategyDescription \"‘만약~라면?’ 가정으로 사고 확장\"@ko ;\n    ci:activitySteps \"① \\\"만약 ~라면?\\\" 가정 질문을 제시한다 ② 일어날 결과를 상상해 근거와 함께 적는다 ③ 짝·모둠과 서로의 상상을 나눈다\"@ko ;\n    ci:teacherPrompt \"만약 이 주제가 사라진다면 어떤 일이 생길까요? 만약 내가 이 주제를 바꿀 수 있다면 무엇을 바꾸고 싶나요?\"@ko ;\n    ci:expectedProduct \"가정 질문과 생각 메모\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_생각하기, is:Verb_추론하기, is:Verb_토론하기 ;\n    is:infoLiteracyStage \"2.0\"@ko ;\n    is:hasGenre is:Genre_논픽션, is:Genre_픽션 ;\n    ci:bookTerm \"'만약에 ~라면?'의 가정적 질문\"@ko ;\n    ci:bookTable \"9-2\" ;\n    ci:bookPage 268 .\n\nci:Strat_Y차트_확장 a ci:InquiryStrategy ;\n    rdfs:label \"Y차트 확장\"@ko ;\n    ci:strategyType \"그래픽 조직자\"@ko ;\n    ci:strategyDescription \"보이는/느끼는/상상하는 칸에 작성 후 아이디어 연결 및 질문 추가\"@ko ;\n    ci:activitySteps \"① 가운데에 주제를 쓰고 세 칸을 채운다 ② 각 칸의 내용을 선으로 연결해 본다 ③ 친구와 비교하며 궁금한 질문을 덧붙인다\"@ko ;\n    ci:teacherPrompt \"이 주제는 어떻게 보이고, 느껴지고, 상상되나요?\"@ko ;\n    ci:expectedProduct \"Y차트와 궁금한 질문\"@ko ;\n    ci:targetSchoolLevel \"저·중\"@ko ;\n    ci:relatedSkillVerb is:Verb_감상하기, is:Verb_분석하기, is:Verb_표현하기 ;\n    is:hasGenre is:Genre_픽션, is:Genre_논픽션_비교_대조 .\n\nci:Strat_사진_속으로 a ci:InquiryStrategy ;\n    rdfs:label \"사진 속으로\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"사진이나 그림 속에 들어갔다고 상상하며 보이는 것, 들리는 것, 느끼는 것을 말하거나 쓴다.\"@ko ;\n    ci:activitySteps \"① 주제와 관련된 사진을 자세히 살펴본다 ② 사진 속에 들어갔다고 상상하며 오감으로 적는다 ③ 어떤 이야기나 정보가 나올지 예측한다\"@ko ;\n    ci:teacherPrompt \"이 사진 속으로 들어간다면 무엇이 보이고, 들리고, 느껴질까요? 이 사진은 이 주제와 어떤 관련이 있을까요?\"@ko ;\n    ci:expectedProduct \"장면 상상 말·글\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_탐색하기, is:Verb_추론하기, is:Verb_표현하기 ;\n    ci:bookTerm \"이미지\"@ko ;\n    ci:bookTable \"6-1\" ;\n    ci:bookPage 166 .\n\nci:Strat_네모퉁이_토론 a ci:InquiryStrategy ;\n    rdfs:label \"네모퉁이 토론\"@ko ;\n    ci:strategyType \"질문 전략\"@ko ;\n    ci:strategyDescription \"4입장 위치 선정 후 근거 토의\"@ko ;\n    ci:activitySteps \"① 주제에 대한 4가지 입장을 확인한다 ② 자신의 생각과 가장 가까운 모퉁이로 이동한다 ③ 같은 입장 친구들과 근거를 모아 발표하고 의견을 조정한다\"@ko ;\n    ci:teacherPrompt \"이 토론 질문에 대해 여러분은 네 입장 중 어느 쪽인가요? 근거를 모아 말해 볼까요?\"@ko ;\n    ci:expectedProduct \"입장과 근거 기록\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_비교하기, is:Verb_조정하기, is:Verb_주장하기 ;\n    is:hasGenre is:Genre_논픽션, is:Genre_픽션 ;\n    ci:bookTerm \"네 모퉁이 토론\"@ko ;\n    ci:bookTable \"4-1\" ;\n    ci:bookPage 88 .\n\n# =================================================================\n# 2단계: 집중하기\n# =================================================================\n\nci:phase2_Focus a ci:InquiryPhase ;\n    rdfs:label \"2단계: 집중하기\"@ko ;\n    ci:sequenceNumber 2 ;\n    ci:phaseGoal \"탐구할 핵심 개념을 알아보고, 사실·개념·토론 질문을 구분하며 탐구 질문을 정한다.\"@ko ;\n    ci:teacherRole \"핵심 개념을 예와 예가 아닌 것으로 안내하고, 학생 질문을 탐구 질문으로 다듬도록 돕는다.\"@ko ;\n    ci:keyQuestionExample \"'상호작용'이란 무엇일까요? 어떤 것이 예가 되고 어떤 것이 예가 아닐까요?\"@ko ;\n    ci:assessmentFocus \"핵심 개념의 뜻과 특징 이해, 탐구 질문의 수준(사실·개념·토론 질문 구분)\"@ko ;\n    ci:hasStrategy ci:Strat_개념_수수께끼, ci:Strat_다이아몬드_랭킹, ci:Strat_비유_만들기,\n                   ci:Strat_예와_예아닌것_찾기, ci:strat2_ConceptSorting, ci:Strat_질문_분류하기,\n                   ci:Strat_프레이어_모델, ci:Strat_질문_그물망, ci:Strat_질문_해부_전략, ci:Strat_개념_정의_지도그리기 ;\n    ci:nextPhase ci:phase3_Investigate .\n\nci:Strat_예와_예아닌것_찾기 a ci:InquiryStrategy ;\n    rdfs:label \"예와 예 아닌 것 찾기\"@ko ;\n    ci:strategyType \"개념 형성\"@ko ;\n    ci:strategyDescription \"개념에 해당하는 예와 해당하지 않는 예를 나란히 보여 주고, 학생이 둘을 비교해 개념의 공통 특징을 스스로 찾아내게 한다(개념 획득 모형).\"@ko ;\n    ci:activitySteps \"① '예'와 '예 아님' 카드를 차례로 제시한다 ② '예' 카드들의 공통점을 추측한다 ③ 새 카드를 보고 예인지 아닌지 판단하고 이유를 말한다 ④ 찾아낸 특징으로 개념의 뜻을 정리한다\"@ko ;\n    ci:teacherPrompt \"'예' 카드들은 어떤 점이 같을까요? 이 카드는 왜 '예'가 아닐까요?\"@ko ;\n    ci:expectedProduct \"개념의 공통 특징 목록, 학생이 정리한 개념의 뜻\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_비교하기, is:Verb_구별하기, is:Verb_추론하기, is:Verb_식별하기 .\n\nci:strat2_ConceptSorting a ci:InquiryStrategy ;\n    rdfs:label \"개념·낱말 카드 분류하기\"@ko ;\n    ci:strategyType \"개념 형성\"@ko ;\n    ci:strategyDescription \"주제와 관련된 낱말이나 개념 카드를 기준을 세워 묶어 보면서 개념 사이의 관계와 범위를 분명히 한다. 기준을 교사가 주거나(닫힌 분류) 학생이 정한다(열린 분류).\"@ko ;\n    ci:activitySteps \"① 모둠별로 낱말 카드를 받는다 ② 비슷한 것끼리 묶고 묶음 이름을 붙인다 ③ 왜 그렇게 묶었는지 설명한다 ④ 다른 모둠과 비교하며 분류 기준을 다듬는다\"@ko ;\n    ci:teacherPrompt \"어떤 기준으로 묶었나요? 어디에도 넣기 어려운 카드는 무엇이고 왜 그런가요?\"@ko ;\n    ci:expectedProduct \"분류 결과판, 묶음 이름과 분류 기준\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_분류하기, is:Verb_관련짓기, is:Verb_설명하기 .\n\nci:Strat_질문_분류하기 a ci:InquiryStrategy ;\n    rdfs:label \"질문 분류하기(사실·개념·토론 질문)\"@ko ;\n    ci:strategyType \"질문 전략\"@ko ;\n    ci:strategyDescription \"1단계에서 모은 학생 질문을 사실 질문(답이 정해진 질문), 개념 질문(여러 사례에 적용되는 질문), 토론 질문(의견이 나뉘는 질문)으로 나누고 함께 탐구할 질문을 고른다.\"@ko ;\n    ci:activitySteps \"① 모은 질문을 카드에 옮겨 적는다 ② 세 종류의 질문 예시를 보고 기준을 익힌다 ③ 질문 카드를 세 칸에 나누어 붙인다 ④ 모둠이 탐구할 개념 질문 1~2개를 고른다\"@ko ;\n    ci:teacherPrompt \"이 질문은 책에서 답을 바로 찾을 수 있나요? 다른 사례에도 똑같이 물어볼 수 있는 질문은 무엇인가요?\"@ko ;\n    ci:expectedProduct \"세 종류로 나눈 질문판, 모둠 탐구 질문\"@ko ;\n    ci:targetSchoolLevel \"고\"@ko ;\n    ci:relatedSkillVerb is:Verb_질문하기, is:Verb_분류하기, is:Verb_선별하기 .\n\nci:Strat_개념_수수께끼 a ci:InquiryStrategy ;\n    rdfs:label \"개념 수수께끼\"@ko ;\n    ci:strategyType \"개념 형성\"@ko ;\n    ci:strategyDescription \"개념에 꼭 있어야 하는 특징을 단서로 삼아 수수께끼를 만들고 서로 맞히며 개념의 뜻을 분명히 한다.\"@ko ;\n    ci:activitySteps \"① 개념 하나를 몰래 정한다 ② 꼭 필요한 특징을 세 가지 찾는다 ③ 특징을 단서로 수수께끼를 만든다 ④ 친구와 맞히고 단서가 알맞은지 이야기한다\"@ko ;\n    ci:teacherPrompt \"이 단서만으로 다른 것이 답이 될 수도 있나요? 꼭 들어가야 하는 특징은 무엇인가요?\"@ko ;\n    ci:expectedProduct \"개념 수수께끼 카드\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_설명하기, is:Verb_식별하기, is:Verb_추론하기 ;\n    ci:bookTerm \"개념 수수께끼\"@ko ;\n    ci:bookTable \"5-2\" ;\n    ci:bookPage 136 .\n\nci:Strat_다이아몬드_랭킹 a ci:InquiryStrategy ;\n    rdfs:label \"다이아몬드 랭킹\"@ko ;\n    ci:strategyType \"개념 형성\"@ko ;\n    ci:strategyDescription \"개념의 예가 담긴 카드 9장을 1-2-3-2-1의 마름모 모양으로 놓으며, 어느 것이 더 대표적이고 중요한지 따져 본다.\"@ko ;\n    ci:activitySteps \"① 예시 카드 9장을 읽는다 ② 순위를 정할 기준을 모둠에서 약속한다 ③ 카드를 마름모 모양으로 놓는다 ④ 맨 위와 맨 아래를 고른 까닭을 설명한다\"@ko ;\n    ci:teacherPrompt \"왜 이 카드가 맨 위에 있나요? 어떤 특징 때문에 대표적인 예라고 생각했나요?\"@ko ;\n    ci:expectedProduct \"마름모 순위판과 선정 이유\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_비교하기, is:Verb_선별하기, is:Verb_주장하기 ;\n    ci:bookTerm \"다이아몬드 랭킹\"@ko ;\n    ci:bookTable \"5-2\" ;\n    ci:bookPage 142 .\n\nci:Strat_비유_만들기 a ci:InquiryStrategy ;\n    rdfs:label \"비유 만들기\"@ko ;\n    ci:strategyType \"개념 형성\"@ko ;\n    ci:strategyDescription \"'(개념)은 ○○와 같다. 왜냐하면 ~' 처럼 익숙한 대상에 빗대어 개념의 중요한 특징을 설명한다.\"@ko ;\n    ci:activitySteps \"① 개념의 중요한 특징을 떠올린다 ② 그 특징과 닮은 익숙한 대상을 찾는다 ③ '~는 ~와 같다, 왜냐하면' 문장을 쓴다 ④ 비유가 맞지 않는 점도 함께 이야기한다\"@ko ;\n    ci:teacherPrompt \"무엇과 닮았나요? 어떤 점이 같고 어떤 점이 다른가요?\"@ko ;\n    ci:expectedProduct \"비유 문장과 그림\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_관련짓기, is:Verb_설명하기, is:Verb_표현하기 ;\n    ci:bookTerm \"비유\"@ko ;\n    ci:bookTable \"5-2\" ;\n    ci:bookPage 148 .\n\nci:Strat_프레이어_모델 a ci:InquiryStrategy ;\n    rdfs:label \"프레이어 모델\"@ko ;\n    ci:strategyType \"개념 형성\"@ko ;\n    ci:strategyDescription \"핵심개념을 바탕으로 4개면에 정의, 속성, 해당사례, 해당하지 않는 것을 기재\"@ko ;\n    ci:activitySteps \"① 가운데에 핵심 개념을 쓴다 ② 정의와 중요한 특징(속성)을 적는다 ③ 해당하는 예와 해당하지 않는 예를 찾아 적는다\"@ko ;\n    ci:teacherPrompt \"이 개념은 무엇이라고 정의할 수 있을까요? 이 개념의 예와 예가 아닌 것을 하나씩 찾아볼까요?\"@ko ;\n    ci:expectedProduct \"프레이어 모델 네 칸 활동지\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_분류하기, is:Verb_식별하기, is:Verb_이해하기 ;\n    is:hasGenre is:Genre_논픽션_비교_대조 ;\n    ci:bookTerm \"프레이어 모델\"@ko ;\n    ci:bookTable \"5-2\" ;\n    ci:bookPage 124 .\n\nci:Strat_질문_그물망 a ci:InquiryStrategy ;\n    rdfs:label \"질문 그물망\"@ko ;\n    ci:strategyType \"질문 전략\"@ko ;\n    ci:strategyDescription \"중심 질문에서 파생 질문을 그물 형태로 확장\"@ko ;\n    ci:activitySteps \"① 가운데에 중심 질문을 쓴다 ② 관련된 작은 질문들을 가지로 뻗어 적는다 ③ 우선 답을 찾을 질문에 표시한다\"@ko ;\n    ci:teacherPrompt \"이 토론 질문에 답하려면 어떤 작은 질문들을 먼저 해결해야 할까요?\"@ko ;\n    ci:expectedProduct \"질문 그물망\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_질문하기, is:Verb_생성하기, is:Verb_탐색하기 ;\n    is:hasGenre is:Genre_논픽션_주장_근거 .\n\nci:Strat_질문_해부_전략 a ci:InquiryStrategy ;\n    rdfs:label \"질문 해부 전략\"@ko ;\n    ci:strategyType \"질문 전략\"@ko ;\n    ci:strategyDescription \"누가?·왜?·어떻게? 등으로 질문 세분화[5W1H]\"@ko ;\n    ci:activitySteps \"① 탐구 주제를 가운데에 쓴다 ② 육하원칙(5W1H) 각 칸에 해당하는 질문을 만든다 ③ 가장 탐구 가치가 높은 질문을 고른다\"@ko ;\n    ci:teacherPrompt \"이 주제에 대해 \\\"왜?\\\"와 \\\"어떻게?\\\"로 시작하는 질문을 만들어 볼까요?\"@ko ;\n    ci:expectedProduct \"육하원칙 질문표\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_질문하기, is:Verb_분석하기 ;\n    is:hasGenre is:Genre_논픽션 .\n\nci:Strat_개념_정의_지도그리기 a ci:InquiryStrategy ;\n    rdfs:label \"개념 정의 지도그리기\"@ko ;\n    ci:strategyType \"개념 형성\"@ko ;\n    ci:strategyDescription \"개념의 뜻, 특징, 예를 지도처럼 연결해 개념을 분명히 한다.\"@ko ;\n    ci:activitySteps \"① 가운데에 핵심 개념을 적는다 ② \\\"무엇인가(범주)\\\"·\\\"어떠한가(특징)\\\"·\\\"예시\\\" 칸을 채운다 ③ 채운 내용을 연결해 개념 정의 문장을 완성한다\"@ko ;\n    ci:teacherPrompt \"이 개념은 무엇의 한 종류인가요? 이 개념은 어떤 특징을 가지고 있나요?\"@ko ;\n    ci:expectedProduct \"개념 정의 지도\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_이해하기, is:Verb_분류하기, is:Verb_설명하기 .\n\n# =================================================================\n# 3단계: 조사하기\n# =================================================================\n\nci:phase3_Investigate a ci:InquiryPhase ;\n    rdfs:label \"3단계: 조사하기\"@ko ;\n    ci:sequenceNumber 3 ;\n    ci:phaseGoal \"여러 자료와 사례를 찾아 읽고 관찰하며, 개념을 뒷받침할 사실과 근거를 모은다.\"@ko ;\n    ci:teacherRole \"학교도서관 자료·디지털 자료·전문가 등 다양한 정보원을 안내하고, 출처를 밝혀 기록하도록 지도한다.\"@ko ;\n    ci:keyQuestionExample \"이 사례에서 무슨 일이 일어났나요? 그 사실은 어디에서 찾았나요? 믿을 만한 자료인가요?\"@ko ;\n    ci:assessmentFocus \"자료 수집의 다양성, 출처 기록, 자료의 신뢰성 판단(체크리스트)\"@ko ;\n    ci:hasStrategy ci:Strat_논픽션_책_읽기, ci:Strat_그림책과_소설_읽기, ci:Strat_인터넷_검색, ci:Strat_동영상_보기, ci:Strat_가상_증강_현실_체험, ci:Strat_실험하기, ci:Strat_현장_체험학습, ci:Strat_동식물_돌보기, ci:Strat_봉사학습, ci:Strat_화상_회의,\n                   ci:Strat_여러_사례_조사하기, ci:Strat_자료_카드_쓰기, ci:Strat_전문가_인터뷰, ci:Strat_관찰_기록하기,\n                   ci:Strat_정보_장바구니, ci:Strat_출처_추적, ci:Strat_앙케이트_질문표 ;\n    ci:nextPhase ci:phase4_Organize .\n\nci:Strat_여러_사례_조사하기 a ci:InquiryStrategy ;\n    rdfs:label \"여러 사례 조사하기\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"시대·지역·대상이 서로 다른 사례를 2~4개 정해 같은 질문으로 조사하게 하여, 다음 단계에서 공통 규칙을 찾을 수 있는 바탕을 만든다.\"@ko ;\n    ci:activitySteps \"① 교사가 서로 다른 사례 목록을 제시한다 ② 모둠별로 사례를 나누어 맡는다 ③ 공통 조사 질문(무엇이·왜·어떤 결과)에 따라 조사한다 ④ 조사 내용을 같은 양식에 정리한다\"@ko ;\n    ci:teacherPrompt \"다른 모둠과 같은 질문으로 조사했나요? 이 사례에서만 나타나는 점은 무엇인가요?\"@ko ;\n    ci:expectedProduct \"사례별 조사 정리표\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_조사하기, is:Verb_수집하기, is:Verb_정리하기 .\n\nci:Strat_자료_카드_쓰기 a ci:InquiryStrategy ;\n    rdfs:label \"자료 카드 쓰기\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"책·누리집·영상에서 찾은 사실을 카드 한 장에 하나씩 적고, 출처(책 이름·지은이·쪽수 또는 누리집 주소)를 함께 기록한다.\"@ko ;\n    ci:activitySteps \"① 탐구 질문과 관련된 자료를 찾는다 ② 중요한 사실 한 가지를 내 말로 카드에 적는다 ③ 카드 아래에 출처를 적는다 ④ 모은 카드를 탐구 질문별로 모아 둔다\"@ko ;\n    ci:teacherPrompt \"이 사실은 탐구 질문과 어떤 관련이 있나요? 출처를 빠짐없이 적었나요?\"@ko ;\n    ci:expectedProduct \"출처가 적힌 자료 카드 묶음\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_수집하기, is:Verb_요약하기, is:Verb_선별하기 .\n\nci:Strat_전문가_인터뷰 a ci:InquiryStrategy ;\n    rdfs:label \"전문가 인터뷰\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"주제와 관련된 직업인이나 지역 인사에게 미리 준비한 질문으로 직접·화상·서면 인터뷰를 하거나, 전문가 인터뷰 영상을 보고 1차 자료를 얻는다.\"@ko ;\n    ci:activitySteps \"① 알고 싶은 내용을 정해 인터뷰 질문을 만든다 ② 질문 순서를 정하고 역할(질문·기록)을 나눈다 ③ 인터뷰하며 답을 기록한다 ④ 알게 된 점을 자료 카드로 옮긴다\"@ko ;\n    ci:teacherPrompt \"책에서는 알 수 없고 전문가에게만 들을 수 있는 내용은 무엇일까요?\"@ko ;\n    ci:expectedProduct \"인터뷰 질문지와 답변 기록\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_질문하기, is:Verb_조사하기, is:Verb_소통하기 .\n\nci:Strat_관찰_기록하기 a ci:InquiryStrategy ;\n    rdfs:label \"관찰 기록하기\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"실험·현장 체험·생활 관찰에서 보고 측정한 것을 그림, 글, 표로 꾸준히 기록하여 직접 얻은 사실을 모은다.\"@ko ;\n    ci:activitySteps \"① 무엇을 관찰할지 정한다 ② 날짜·장소와 함께 관찰 내용을 그림과 글로 적는다 ③ 변화나 수치를 표로 정리한다 ④ 관찰하며 생긴 궁금증을 덧붙인다\"@ko ;\n    ci:teacherPrompt \"어제와 달라진 점은 무엇인가요? 숫자로 나타낼 수 있는 것이 있나요?\"@ko ;\n    ci:expectedProduct \"관찰 기록장\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_탐색하기, is:Verb_수집하기, is:Verb_정리하기 .\n\nci:Strat_논픽션_책_읽기 a ci:InquiryStrategy ;\n    rdfs:label \"논픽션 책 읽기\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"자기 읽기 수준에 맞는 지식·정보책을 골라 읽고 탐구 질문에 답이 되는 사실을 찾는다.\"@ko ;\n    ci:activitySteps \"① 탐구 질문을 확인하고 책을 고른다 ② 차례와 찾아보기로 필요한 부분을 찾는다 ③ 읽으며 중요한 사실에 표시한다 ④ 알게 된 사실과 책 정보를 기록한다\"@ko ;\n    ci:teacherPrompt \"이 책의 어느 부분이 탐구 질문에 답해 주나요?\"@ko ;\n    ci:expectedProduct \"사실 기록지와 책 정보\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_읽기, is:Verb_조사하기, is:Verb_선별하기 ;\n    ci:bookTerm \"논픽션 책\"@ko ;\n    ci:bookTable \"6-1\" ;\n    ci:bookPage 164 .\n\nci:Strat_그림책과_소설_읽기 a ci:InquiryStrategy ;\n    rdfs:label \"그림책과 소설 읽기\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"이야기 속 인물의 말과 행동을 살펴보며 사람의 마음과 행동을 이해하고 토론거리를 찾는다.\"@ko ;\n    ci:activitySteps \"① 주제와 관련된 그림책이나 소설을 읽는다 ② 인물의 행동과 그 까닭을 찾는다 ③ 내 경험이나 개념과 연결해 본다 ④ 함께 이야기할 질문을 정해 토론한다\"@ko ;\n    ci:teacherPrompt \"인물은 왜 그렇게 행동했을까요? 우리 주제와 어떻게 이어지나요?\"@ko ;\n    ci:expectedProduct \"인물 행동 기록과 토론 질문\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_읽기, is:Verb_이해하기, is:Verb_토론하기 ;\n    ci:bookTerm \"문학: 그림책과 소설\"@ko ;\n    ci:bookTable \"6-1\" ;\n    ci:bookPage 164 .\n\nci:Strat_인터넷_검색 a ci:InquiryStrategy ;\n    rdfs:label \"인터넷 검색\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"교사가 골라 둔 누리집이나 검색 서비스에서 핵심 낱말로 정보를 찾고, 믿을 만한지 확인해 기록한다.\"@ko ;\n    ci:activitySteps \"① 탐구 질문에서 핵심 낱말을 뽑는다 ② 안내된 누리집이나 검색창에서 찾는다 ③ 만든 곳과 날짜를 확인한다 ④ 필요한 내용을 내 말로 적고 주소를 남긴다\"@ko ;\n    ci:teacherPrompt \"어떤 낱말로 검색했나요? 이 정보를 만든 곳은 어디인가요?\"@ko ;\n    ci:expectedProduct \"검색 기록과 출처 목록\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_조사하기, is:Verb_수집하기, is:Verb_평가하기 ;\n    ci:bookTerm \"인터넷 검색 엔진\"@ko ;\n    ci:bookTable \"6-1\" ;\n    ci:bookPage 165 .\n\nci:Strat_동영상_보기 a ci:InquiryStrategy ;\n    rdfs:label \"동영상 보기\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"탐구 질문에 맞는 영상을 필요한 만큼 멈추고 다시 보며 사실을 모은다.\"@ko ;\n    ci:activitySteps \"① 영상을 보기 전에 찾을 내용을 정한다 ② 한 번 이어서 본다 ③ 필요한 장면을 다시 보며 기록한다 ④ 알게 된 점과 더 궁금한 점을 나눈다\"@ko ;\n    ci:teacherPrompt \"어느 장면에서 답을 찾았나요?\"@ko ;\n    ci:expectedProduct \"영상 시청 기록지\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_탐색하기, is:Verb_수집하기, is:Verb_요약하기 ;\n    ci:bookTerm \"동영상\"@ko ;\n    ci:bookTable \"6-1\" ;\n    ci:bookPage 166 .\n\nci:Strat_가상_증강_현실_체험 a ci:InquiryStrategy ;\n    rdfs:label \"가상·증강 현실 체험\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"직접 가기 어렵거나 눈에 보이지 않는 대상을 가상·증강 현실 도구로 살펴보며 정보를 모은다.\"@ko ;\n    ci:activitySteps \"① 기기 사용법과 안전 약속을 확인한다 ② 관찰할 점을 정한다 ③ 화면 속 대상을 돌려 보고 가까이 본다 ④ 알게 된 사실을 기록한다\"@ko ;\n    ci:teacherPrompt \"책이나 사진과 비교해 새로 알게 된 점은 무엇인가요?\"@ko ;\n    ci:expectedProduct \"체험 관찰 기록지\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_탐색하기, is:Verb_파악하기, is:Verb_비교하기 ;\n    ci:bookTerm \"가상 및 증강 현실\"@ko ;\n    ci:bookTable \"6-1\" ;\n    ci:bookPage 165 .\n\nci:Strat_실험하기 a ci:InquiryStrategy ;\n    rdfs:label \"실험하기\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"알고 싶은 것을 정하고 조건을 맞추어 실험한 결과를 근거로 모은다.\"@ko ;\n    ci:activitySteps \"① 알아볼 문제와 예상을 적는다 ② 같게 할 것과 다르게 할 것을 정한다 ③ 안전하게 실험하고 결과를 기록한다 ④ 예상과 결과를 비교한다\"@ko ;\n    ci:teacherPrompt \"예상과 결과가 같았나요? 무엇 때문에 달라졌을까요?\"@ko ;\n    ci:expectedProduct \"실험 기록장\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_예측하기, is:Verb_조사하기, is:Verb_분석하기 ;\n    ci:bookTerm \"실험\"@ko ;\n    ci:bookTable \"6-1\" ;\n    ci:bookPage 168 .\n\nci:Strat_현장_체험학습 a ci:InquiryStrategy ;\n    rdfs:label \"현장 체험학습\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"우리 지역의 장소를 직접 찾아가 보고 듣고 물으며 단원과 관련된 사실을 모은다.\"@ko ;\n    ci:activitySteps \"① 방문할 곳에서 알아볼 질문을 정한다 ② 관찰·기록 역할을 나눈다 ③ 현장에서 보고 듣고 묻는다 ④ 돌아와 알게 된 점을 정리한다\"@ko ;\n    ci:teacherPrompt \"직접 가 보니 무엇이 달랐나요?\"@ko ;\n    ci:expectedProduct \"현장 조사 기록지\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_조사하기, is:Verb_수집하기, is:Verb_정리하기 ;\n    ci:bookTerm \"체험학습\"@ko ;\n    ci:bookTable \"6-1\" ;\n    ci:bookPage 168 .\n\nci:Strat_동식물_돌보기 a ci:InquiryStrategy ;\n    rdfs:label \"동식물 돌보기\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"동물이나 식물을 맡아 꾸준히 돌보며 살아가는 데 필요한 것을 알아본다.\"@ko ;\n    ci:activitySteps \"① 돌볼 대상과 필요한 것을 알아본다 ② 당번과 돌보는 방법을 정한다 ③ 돌보며 변화를 관찰해 기록한다 ④ 알게 된 점과 책임감을 나눈다\"@ko ;\n    ci:teacherPrompt \"무엇이 부족할 때 어떤 변화가 있었나요?\"@ko ;\n    ci:expectedProduct \"돌봄·관찰 일지\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_탐색하기, is:Verb_수집하기, is:Verb_참여하기 ;\n    ci:bookTerm \"동식물 돌보기\"@ko ;\n    ci:bookTable \"6-1\" ;\n    ci:bookPage 168 .\n\nci:Strat_봉사학습 a ci:InquiryStrategy ;\n    rdfs:label \"봉사학습\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"이웃과 지역을 돕는 활동에 참여하면서 사회 문제의 모습과 원인을 알아본다.\"@ko ;\n    ci:activitySteps \"① 우리 주변의 문제를 찾는다 ② 할 수 있는 봉사 활동을 계획한다 ③ 활동하며 보고 들은 것을 기록한다 ④ 문제의 원인을 이야기한다\"@ko ;\n    ci:teacherPrompt \"활동하면서 어떤 문제를 알게 되었나요?\"@ko ;\n    ci:expectedProduct \"봉사 활동 기록과 문제 정리\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_참여하기, is:Verb_조사하기, is:Verb_파악하기 ;\n    ci:bookTerm \"봉사학습\"@ko ;\n    ci:bookTable \"6-1\" ;\n    ci:bookPage 168 .\n\nci:Strat_화상_회의 a ci:InquiryStrategy ;\n    rdfs:label \"화상 회의\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"멀리 있는 전문가나 다른 학교 학생과 화면으로 만나 준비한 질문을 하고 정보를 나눈다.\"@ko ;\n    ci:activitySteps \"① 상대를 확인하고 질문을 준비한다 ② 예절과 역할을 정한다 ③ 화면으로 만나 묻고 듣는다 ④ 들은 내용을 정리한다\"@ko ;\n    ci:teacherPrompt \"직접 묻고 새로 알게 된 것은 무엇인가요?\"@ko ;\n    ci:expectedProduct \"질문지와 답변 기록\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_소통하기, is:Verb_질문하기, is:Verb_교환하기 ;\n    ci:bookTerm \"화상 회의\"@ko ;\n    ci:bookTable \"6-1\" ;\n    ci:bookPage 170 .\n\nci:Strat_정보_장바구니 a ci:InquiryStrategy ;\n    rdfs:label \"정보 장바구니\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"시각적 공간에 자료를 수집·분류\"@ko ;\n    ci:activitySteps \"① 찾은 정보를 카드나 칸에 적어 장바구니에 담는다 ② 탐구 질문별로 정보를 분류한다 ③ 꼭 필요한 핵심 정보만 남기고 불필요한 것은 뺀다\"@ko ;\n    ci:teacherPrompt \"이 정보는 우리 탐구 질문에 꼭 필요한가요? 장바구니에 담을까요?\"@ko ;\n    ci:expectedProduct \"분류한 정보 장바구니\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_수집하기, is:Verb_분류하기, is:Verb_선별하기 ;\n    is:hasGenre is:Genre_논픽션_주장_근거 .\n\nci:Strat_출처_추적 a ci:InquiryStrategy ;\n    rdfs:label \"출처 추적\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"정보출처를 시각화하여 정보의 신뢰성 판단\"@ko ;\n    ci:activitySteps \"① 확인할 정보 한 가지를 고른다 ② 처음 만든 사람·기관·날짜를 추적해 기록한다 ③ 다른 자료와 비교해 믿을 만한 정보인지 판정한다\"@ko ;\n    ci:teacherPrompt \"이 정보는 누가, 언제 처음 만들었을까요? 다른 믿을 만한 자료에서도 같은 내용을 확인할 수 있나요?\"@ko ;\n    ci:expectedProduct \"출처 확인 기록지\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_조사하기, is:Verb_분석하기, is:Verb_정리하기, is:Verb_평가하기 ;\n    is:hasGenre is:Genre_논픽션, is:Genre_픽션 .\n\nci:Strat_앙케이트_질문표 a ci:InquiryStrategy ;\n    rdfs:label \"앙케이트/질문표\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"알고 싶은 것을 질문표로 만들어 묻고 답을 모아 정리한다.\"@ko ;\n    ci:activitySteps \"① 알고 싶은 내용을 질문 3~5개로 만든다 ② 친구들에게 묻고 답을 기록한다 ③ 모은 답변을 정리해 경향을 파악한다\"@ko ;\n    ci:teacherPrompt \"이 주제에 대해 친구들은 어떻게 생각할까요? 조사 질문을 만들어 볼까요?\"@ko ;\n    ci:expectedProduct \"질문표와 조사 결과\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_질문하기, is:Verb_조사하기, is:Verb_수집하기 ;\n    ci:bookTerm \"인터뷰, 설문 조사 및 설문지\"@ko ;\n    ci:bookTable \"6-1\" ;\n    ci:bookPage 170 .\n\n# =================================================================\n# 4단계: 조직하기\n# =================================================================\n\nci:phase4_Organize a ci:InquiryPhase ;\n    rdfs:label \"4단계: 조직하기\"@ko ;\n    ci:sequenceNumber 4 ;\n    ci:phaseGoal \"모은 사실을 묶고 비교하며, 사례 사이의 공통점·차이점과 원인-결과 관계를 눈에 보이게 정리한다.\"@ko ;\n    ci:teacherRole \"알맞은 그래픽 조직자를 고르도록 안내하고, 사례 사이에서 되풀이되는 규칙을 찾도록 발문한다.\"@ko ;\n    ci:keyQuestionExample \"여러 사례에서 똑같이 나타나는 점은 무엇인가요? 무엇이 원인이고 무엇이 결과인가요?\"@ko ;\n    ci:assessmentFocus \"정보를 기준에 따라 묶고 관계를 바르게 나타냈는지(그래픽 조직자 완성도)\"@ko ;\n    ci:hasStrategy ci:Strat_스케치_노트, ci:Strat_밑줄_긋기,\n                   ci:Strat_흐름_다이어그램, ci:Strat_역할놀이, ci:Strat_모형_만들기,\n                   ci:Strat_공통점_찾아_묶기, ci:Strat_색깔_기호_그림으로_나타내기,\n                   ci:Strat_생각_그물망, ci:Strat_벤다이어그램, ci:Strat_사슬_그리기, ci:Strat_의견벽,\n                   ci:Strat_대조표, ci:Strat_피라미드_다이어그램 ;\n    ci:nextPhase ci:phase5_Generalize .\n\nci:Strat_공통점_찾아_묶기 a ci:InquiryStrategy ;\n    rdfs:label \"공통점 찾아 묶기\"@ko ;\n    ci:strategyType \"그래픽 조직자\"@ko ;\n    ci:strategyDescription \"여러 사례의 조사 내용을 한 표에 나란히 놓고, 여러 사례에서 되풀이되는 점에 같은 색으로 표시한 뒤 묶어 규칙을 찾는다.\"@ko ;\n    ci:activitySteps \"① 사례를 가로, 조사 질문을 세로로 한 표를 만든다 ② 조사 내용을 칸에 채운다 ③ 되풀이되는 내용에 같은 색으로 표시한다 ④ 색깔별 묶음에 '규칙' 이름을 붙인다\"@ko ;\n    ci:teacherPrompt \"세 사례에 모두 나타나는 점은 무엇인가요? 한 사례에만 있는 점은 왜 다를까요?\"@ko ;\n    ci:expectedProduct \"사례 비교표와 찾아낸 규칙 목록\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_비교하기, is:Verb_분류하기, is:Verb_분석하기, is:Verb_조직하기 .\n\nci:Strat_색깔_기호_그림으로_나타내기 a ci:InquiryStrategy ;\n    rdfs:label \"색깔·기호·그림으로 나타내기\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"조사한 내용의 핵심 생각을 하나의 색깔, 하나의 기호, 하나의 그림으로 나타내고 그렇게 고른 까닭을 설명하게 한다(Project Zero의 Color-Symbol-Image).\"@ko ;\n    ci:activitySteps \"① 조사 내용의 핵심 생각을 떠올린다 ② 어울리는 색깔을 고르고 이유를 적는다 ③ 기호를 하나 정해 그리고 이유를 적는다 ④ 그림을 그리고 모둠에 설명한다\"@ko ;\n    ci:teacherPrompt \"왜 그 색깔을 골랐나요? 그 기호는 조사한 내용의 어떤 점을 나타내나요?\"@ko ;\n    ci:expectedProduct \"색깔·기호·그림 활동지와 이유 설명\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_표현하기, is:Verb_요약하기, is:Verb_설명하기 .\n\nci:Strat_흐름_다이어그램 a ci:InquiryStrategy ;\n    rdfs:label \"흐름 다이어그램\"@ko ;\n    ci:strategyType \"그래픽 조직자\"@ko ;\n    ci:strategyDescription \"일이 일어나는 순서와 과정, 서로 영향을 주는 관계를 칸과 화살표로 나타낸다.\"@ko ;\n    ci:activitySteps \"① 조사한 사실을 쪽지에 하나씩 적는다 ② 일어나는 순서대로 놓는다 ③ 화살표로 잇고 관계를 적는다 ④ 빠진 단계가 없는지 확인한다\"@ko ;\n    ci:teacherPrompt \"무엇 다음에 무엇이 일어나나요? 다시 처음으로 돌아가는 부분이 있나요?\"@ko ;\n    ci:expectedProduct \"흐름 다이어그램\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_조직하기, is:Verb_정리하기, is:Verb_연결하기 ;\n    ci:bookTerm \"흐름 다이어그램\"@ko ;\n    ci:bookTable \"7-1\" ;\n    ci:bookPage 197 .\n\nci:Strat_역할놀이 a ci:InquiryStrategy ;\n    rdfs:label \"역할놀이\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"알게 된 개념이 드러나는 상황을 정해 역할을 맡아 몸짓과 말로 나타낸다.\"@ko ;\n    ci:activitySteps \"① 나타낼 개념과 상황을 정한다 ② 역할과 대사를 나눈다 ③ 상황을 연기한다 ④ 어떤 개념이 드러났는지 이야기한다\"@ko ;\n    ci:teacherPrompt \"이 장면에서 어떤 개념이 보였나요?\"@ko ;\n    ci:expectedProduct \"역할놀이 장면과 소감\"@ko ;\n    ci:targetSchoolLevel \"저·중\"@ko ;\n    ci:relatedSkillVerb is:Verb_표현하기, is:Verb_참여하기, is:Verb_설명하기 ;\n    ci:bookTerm \"사회극 놀이\"@ko ;\n    ci:bookTable \"7-1\" ;\n    ci:bookPage 203 .\n\nci:Strat_모형_만들기 a ci:InquiryStrategy ;\n    rdfs:label \"모형 만들기\"@ko ;\n    ci:strategyType \"수행 과제\"@ko ;\n    ci:strategyDescription \"개념이나 구조를 평면 그림 또는 입체 모형으로 만들어 눈에 보이게 나타낸다.\"@ko ;\n    ci:activitySteps \"① 나타낼 대상과 중요한 부분을 정한다 ② 평면과 입체 가운데 방법을 고른다 ③ 모형을 만들고 이름표를 붙인다 ④ 실제와 같은 점과 다른 점을 설명한다\"@ko ;\n    ci:teacherPrompt \"이 부분은 무엇을 나타내나요? 모형으로 나타내기 어려운 점은 무엇인가요?\"@ko ;\n    ci:expectedProduct \"2차원·3차원 모형\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_제작하기, is:Verb_표현하기, is:Verb_설명하기 ;\n    ci:bookTerm \"모델링\"@ko ;\n    ci:bookTable \"7-1\" ;\n    ci:bookPage 209 .\n\nci:Strat_생각_그물망 a ci:InquiryStrategy ;\n    rdfs:label \"생각 그물망\"@ko ;\n    ci:strategyType \"그래픽 조직자\"@ko ;\n    ci:strategyDescription \"알고 있는 개념과 새 정보를 선으로 연결해 개념 관계 시각화(고학년은 선 위에 '~때문에', '~의 일부' 같은 연결말을 적어 개념도로 확장)\"@ko ;\n    ci:activitySteps \"① 가운데에 중심 주제를 쓰고 관련 개념을 마디로 배치한다 ② 관련 있는 개념들을 선으로 잇는다 ③ 선 위에 연결하는 말(~때문에, ~의 예)을 적어 관계를 밝힌다\"@ko ;\n    ci:teacherPrompt \"이 개념과 다른 개념은 어떤 관계인가요? 선 위에 연결하는 말을 써 볼까요?\"@ko ;\n    ci:expectedProduct \"생각 그물망\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_연결하기, is:Verb_추론하기, is:Verb_조직하기, is:Verb_조사하기 ;\n    is:infoLiteracyStage \"1.0\"@ko ;\n    is:hasGenre is:Genre_논픽션_비교_대조, is:Genre_논픽션_원인_결과 ;\n    ci:bookTerm \"네트워크\"@ko ;\n    ci:bookTable \"7-1\" ;\n    ci:bookPage 195 .\n\nci:Strat_벤다이어그램 a ci:InquiryStrategy ;\n    rdfs:label \"벤다이어그램\"@ko ;\n    ci:strategyType \"그래픽 조직자\"@ko ;\n    ci:strategyDescription \"중첩 원으로 두 개념(또는 두 사례)의 공통점·차이점 시각화\"@ko ;\n    ci:activitySteps \"① 비교할 두 대상을 정한다 ② 각각의 고유한 특징(차이점)을 양쪽 바깥 칸에 적는다 ③ 두 대상의 공통점을 가운데 겹치는 칸에 적는다\"@ko ;\n    ci:teacherPrompt \"두 대상은 어떤 점이 같고 어떤 점이 다른가요?\"@ko ;\n    ci:expectedProduct \"벤다이어그램\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_비교하기, is:Verb_구별하기, is:Verb_분류하기 ;\n    is:infoLiteracyStage \"1.0\"@ko ;\n    is:hasGenre is:Genre_논픽션_비교_대조 .\n\nci:Strat_사슬_그리기 a ci:InquiryStrategy ;\n    rdfs:label \"사슬 그리기\"@ko ;\n    ci:strategyType \"그래픽 조직자\"@ko ;\n    ci:strategyDescription \"사건의 인과를 연속 고리로 시각화\"@ko ;\n    ci:activitySteps \"① 첫 번째 원인을 첫 고리에 쓴다 ② 그 결과가 다시 다음 원인이 되는 흐름을 화살표로 잇는다 ③ 최종 결과와 깨달은 원리를 정리한다\"@ko ;\n    ci:teacherPrompt \"이 일이 일어난 까닭은 무엇인가요? 그 결과 또 어떤 일이 생겼나요?\"@ko ;\n    ci:expectedProduct \"원인-결과 사슬\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_연결하기, is:Verb_이해하기, is:Verb_파악하기 ;\n    is:infoLiteracyStage \"1.0\"@ko ;\n    is:hasGenre is:Genre_논픽션_원인_결과 .\n\nci:Strat_의견벽 a ci:InquiryStrategy ;\n    rdfs:label \"의견벽\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"포스트잇 등으로 의견 수렴 후 분류\"@ko ;\n    ci:activitySteps \"① 자신의 의견을 포스트잇에 간결하게 적는다 ② 의견벽에 붙이고 친구들의 의견을 함께 읽는다 ③ 비슷한 의견끼리 묶어 묶음 이름을 붙인다\"@ko ;\n    ci:teacherPrompt \"비슷한 의견끼리 묶으면 어떤 큰 갈래가 보이나요?\"@ko ;\n    ci:expectedProduct \"분류한 의견벽\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_공유하기, is:Verb_분류하기, is:Verb_관련짓기 ;\n    is:hasGenre is:Genre_논픽션_비교_대조 .\n\nci:Strat_대조표 a ci:InquiryStrategy ;\n    rdfs:label \"대조표\"@ko ;\n    ci:strategyType \"그래픽 조직자\"@ko ;\n    ci:strategyDescription \"둘 이상의 대상을 같은 기준으로 표에 놓고 같은 점과 다른 점을 견준다.\"@ko ;\n    ci:activitySteps \"① 비교할 대상과 비교 기준을 정한다 ② 표의 각 칸에 글에서 찾은 특징을 채운다 ③ 표를 보고 발견한 공통점과 차이점을 한 문장으로 정리한다\"@ko ;\n    ci:teacherPrompt \"어떤 기준으로 비교하면 두 대상의 차이가 가장 잘 드러날까요?\"@ko ;\n    ci:expectedProduct \"대조표\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_비교하기, is:Verb_구별하기, is:Verb_정리하기 ;\n    ci:bookTerm \"교차 비교 차트\"@ko ;\n    ci:bookTable \"7-1\" ;\n    ci:bookPage 185 .\n\nci:Strat_피라미드_다이어그램 a ci:InquiryStrategy ;\n    rdfs:label \"피라미드 다이어그램\"@ko ;\n    ci:strategyType \"그래픽 조직자\"@ko ;\n    ci:strategyDescription \"넓은 내용에서 핵심 내용까지 층을 나누어 피라미드 모양으로 정리한다.\"@ko ;\n    ci:activitySteps \"① 맨 아래층에 글에서 찾은 세부 사실을 적는다 ② 가운데 층에 사실들을 묶는 중간 개념을 적는다 ③ 꼭대기에 전체를 아우르는 핵심 개념을 적는다\"@ko ;\n    ci:teacherPrompt \"이 세부 사실들을 하나로 묶어 주는 상위 개념은 무엇일까요?\"@ko ;\n    ci:expectedProduct \"피라미드 다이어그램\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_분류하기, is:Verb_조직하기, is:Verb_요약하기 .\n\nci:Strat_스케치_노트 a ci:InquiryStrategy ;\n    rdfs:label \"스케치 노트\"@ko ;\n    ci:strategyType \"그래픽 조직자\"@ko ;\n    ci:strategyDescription \"그림+텍스트(키워드·아이콘)로 핵심 정보를 시각적으로 요약하고 정보 구조를 표현\"@ko ;\n    ci:activitySteps \"① 글에서 핵심 키워드와 주요 개념을 뽑는다 ② 간단한 아이콘·도형·화살표로 정보의 관계를 그린다 ③ 제목과 한 줄 핵심 요약을 덧붙여 완성한다\"@ko ;\n    ci:teacherPrompt \"알게 된 내용을 그림·기호·키워드로 한 장에 보기 좋게 담아 볼까요?\"@ko ;\n    ci:expectedProduct \"스케치 노트\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_표현하기, is:Verb_요약하기, is:Verb_정리하기, is:Verb_조직하기, is:Verb_조사하기 ;\n    is:hasGenre is:Genre_픽션, is:Genre_논픽션_설명문, is:Genre_논픽션_비교_대조 ;\n    ci:bookTerm \"시각적 메모 작성\"@ko ;\n    ci:bookTable \"7-1\" ;\n    ci:bookPage 199 .\n\nci:Strat_밑줄_긋기 a ci:InquiryStrategy ;\n    rdfs:label \"밑줄 긋기\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"글이나 그림에서 중요한 부분에 밑줄을 긋고 짧은 설명(주석)을 단다.\"@ko ;\n    ci:activitySteps \"① 한 문단씩 천천히 읽는다 ② 문단에서 가장 중요한 중심 문장에 밑줄을 긋는다 ③ 밑줄 친 문장을 연결해 글의 핵심을 정리한다\"@ko ;\n    ci:teacherPrompt \"이 문단에서 가장 중요한 문장은 무엇인가요? 왜 그렇게 생각하나요?\"@ko ;\n    ci:expectedProduct \"밑줄과 주석을 단 글\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_읽기, is:Verb_선별하기, is:Verb_파악하기 ;\n    ci:bookTerm \"주석 달기\"@ko ;\n    ci:bookTable \"7-1\" ;\n    ci:bookPage 201 .\n\n# =================================================================\n# 5단계: 일반화하기\n# =================================================================\n\nci:phase5_Generalize a ci:InquiryPhase ;\n    rdfs:label \"5단계: 일반화하기\"@ko ;\n    ci:sequenceNumber 5 ;\n    ci:phaseGoal \"찾아낸 규칙을 바탕으로 두 개 이상의 개념 사이의 관계를 한 문장(일반화)으로 나타낸다.\"@ko ;\n    ci:teacherRole \"문장 틀을 제공하고, 특정 사례 이름을 빼고도 성립하는 문장이 되도록 함께 다듬는다.\"@ko ;\n    ci:keyQuestionExample \"우리가 찾은 규칙을 한 문장으로 말하면 무엇일까요? 다른 사례에도 그 문장이 맞을까요?\"@ko ;\n    ci:assessmentFocus \"일반화 문장에 두 개 이상의 개념과 그 관계가 드러나는지, 근거 사례가 있는지(루브릭)\"@ko ;\n    ci:hasStrategy ci:Strat_개념_질문, ci:Strat_개념_은행, ci:Strat_개념_지도_그리기,\n                   ci:Strat_일반화_문장_틀_쓰기, ci:Strat_문장_구절_낱말_고르기, ci:Strat_신문_제목_짓기, ci:Strat_일반화_문장_다듬기,\n                   ci:Strat_핵심_한_장_카드, ci:Strat_중심생각_수레바퀴 ;\n    ci:nextPhase ci:phase6_Transfer .\n\nci:Strat_일반화_문장_틀_쓰기 a ci:InquiryStrategy ;\n    rdfs:label \"일반화 문장 틀 쓰기\"@ko ;\n    ci:strategyType \"글쓰기 비계\"@ko ;\n    ci:strategyDescription \"'(개념)은/는 (개념)에 영향을 준다', '(개념)이/가 변하면 (개념)도 변한다'와 같은 문장 틀에 탐구한 개념을 넣어 일반화 문장을 쓰게 한다.\"@ko ;\n    ci:activitySteps \"① 4단계에서 찾은 규칙을 다시 읽는다 ② 규칙에 나오는 핵심 개념 두 가지를 고른다 ③ 문장 틀에 개념을 넣어 문장을 완성한다 ④ 문장을 뒷받침하는 사례를 두 가지 이상 적는다\"@ko ;\n    ci:teacherPrompt \"이 문장에 들어간 개념은 무엇과 무엇인가요? 이 문장이 맞다는 증거가 되는 사례는 무엇인가요?\"@ko ;\n    ci:expectedProduct \"일반화 문장과 근거 사례\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_관련짓기, is:Verb_추론하기, is:Verb_표현하기 .\n\nci:Strat_문장_구절_낱말_고르기 a ci:InquiryStrategy ;\n    rdfs:label \"문장·구절·낱말 고르기\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"읽은 글이나 조사 자료에서 가장 중요하다고 생각하는 문장 하나, 구절 하나, 낱말 하나를 골라 이유를 나누며 핵심 개념을 좁혀 간다(Project Zero의 Sentence-Phrase-Word).\"@ko ;\n    ci:activitySteps \"① 자료를 다시 읽는다 ② 가장 중요한 문장, 구절, 낱말을 하나씩 고른다 ③ 고른 까닭을 모둠에 설명한다 ④ 모둠이 공통으로 고른 낱말로 핵심 개념을 정한다\"@ko ;\n    ci:teacherPrompt \"이 낱말을 고른 까닭은 무엇인가요? 친구들이 많이 고른 낱말은 무엇을 말해 주나요?\"@ko ;\n    ci:expectedProduct \"문장·구절·낱말 기록지, 모둠 핵심 개념\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_파악하기, is:Verb_선별하기, is:Verb_요약하기 .\n\nci:Strat_신문_제목_짓기 a ci:InquiryStrategy ;\n    rdfs:label \"신문 제목 짓기\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"탐구로 알게 된 가장 중요한 생각을 신문 기사 제목처럼 짧고 강하게 한 줄로 쓰게 한다(Project Zero의 Headlines).\"@ko ;\n    ci:activitySteps \"① 탐구로 알게 된 점을 떠올린다 ② 가장 중요한 생각을 신문 제목처럼 한 줄로 쓴다 ③ 모둠 제목을 모아 비교한다 ④ 탐구 전과 후에 지은 제목이 어떻게 달라졌는지 살펴본다\"@ko ;\n    ci:teacherPrompt \"오늘 배운 것을 신문 제목으로 쓴다면? 그 제목에는 어떤 개념이 들어 있나요?\"@ko ;\n    ci:expectedProduct \"한 줄 신문 제목\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_요약하기, is:Verb_표현하기, is:Verb_전달하기 .\n\nci:Strat_일반화_문장_다듬기 a ci:InquiryStrategy ;\n    rdfs:label \"일반화 문장 다듬기\"@ko ;\n    ci:strategyType \"글쓰기 비계\"@ko ;\n    ci:strategyDescription \"짝이나 모둠이 점검표(개념이 두 개 이상인가? 특정 사례 이름이 빠졌는가? 다른 사례에도 맞는가?)로 서로의 일반화 문장을 살펴보고 고쳐 쓴다.\"@ko ;\n    ci:activitySteps \"① 짝과 일반화 문장을 바꿔 읽는다 ② 점검표에 따라 확인한다 ③ 잘된 점과 고칠 점을 한 가지씩 말해 준다 ④ 받은 의견을 반영해 문장을 고쳐 쓴다\"@ko ;\n    ci:teacherPrompt \"이 문장에서 특정 지역이나 사람 이름을 빼도 뜻이 통하나요? 다른 사례에도 이 문장이 맞을까요?\"@ko ;\n    ci:expectedProduct \"고쳐 쓴 일반화 문장\"@ko ;\n    ci:targetSchoolLevel \"고\"@ko ;\n    ci:relatedSkillVerb is:Verb_평가하기, is:Verb_조정하기, is:Verb_소통하기 .\n\nci:Strat_개념_질문 a ci:InquiryStrategy ;\n    rdfs:label \"개념 질문으로 생각 넓히기\"@ko ;\n    ci:strategyType \"질문 전략\"@ko ;\n    ci:strategyDescription \"사실을 묻는 질문에서 시작해 여러 사례에 두루 통하는 질문으로 옮겨 가며 생각을 개념 수준으로 끌어올린다.\"@ko ;\n    ci:activitySteps \"① 사례의 사실을 묻는 질문에 답한다 ② 다른 사례에서도 그런지 살펴본다 ③ 사례 이름을 뺀 개념 질문에 답한다 ④ 답을 한 문장으로 정리한다\"@ko ;\n    ci:teacherPrompt \"이 사례에서만 그럴까요? 보통 둘 사이에는 어떤 관계가 있나요?\"@ko ;\n    ci:expectedProduct \"개념 질문에 대한 답 문장\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_생각하기, is:Verb_추론하기, is:Verb_설명하기 ;\n    ci:bookTerm \"개념적 질문\"@ko ;\n    ci:bookTable \"8-2\" ;\n    ci:bookPage 224 .\n\nci:Strat_개념_은행 a ci:InquiryStrategy ;\n    rdfs:label \"개념 은행\"@ko ;\n    ci:strategyType \"글쓰기 비계\"@ko ;\n    ci:strategyDescription \"단원에서 배운 개념 낱말을 한곳에 모아 두고, 골라 쓰며 일반화 문장을 만든다.\"@ko ;\n    ci:activitySteps \"① 배운 개념 낱말을 모아 게시한다 ② 관련 있는 낱말을 두 개 이상 고른다 ③ 관계를 나타내는 말로 이어 문장을 쓴다 ④ 근거 사례를 붙인다\"@ko ;\n    ci:teacherPrompt \"어떤 개념끼리 이어 볼 수 있을까요?\"@ko ;\n    ci:expectedProduct \"일반화 문장\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_선별하기, is:Verb_연결하기, is:Verb_구성하기 ;\n    ci:bookTerm \"개념 은행\"@ko ;\n    ci:bookTable \"8-2\" ;\n    ci:bookPage 230 .\n\nci:Strat_개념_지도_그리기 a ci:InquiryStrategy ;\n    rdfs:label \"개념 지도 그리기\"@ko ;\n    ci:strategyType \"그래픽 조직자\"@ko ;\n    ci:strategyDescription \"큰 개념과 작은 개념을 층층이 놓고 선으로 이은 뒤, 선 위에 관계를 적는다.\"@ko ;\n    ci:activitySteps \"① 핵심 개념 낱말을 모은다 ② 큰 개념에서 작은 개념 순으로 놓는다 ③ 선으로 잇고 관계를 적는다 ④ 관계를 문장으로 말한다\"@ko ;\n    ci:teacherPrompt \"두 개념은 어떤 관계인가요? 선 위에 무엇이라고 쓸 수 있나요?\"@ko ;\n    ci:expectedProduct \"개념 지도\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_관련짓기, is:Verb_조직하기, is:Verb_설명하기 ;\n    ci:bookTerm \"개념 매핑\"@ko ;\n    ci:bookTable \"8-2\" ;\n    ci:bookPage 236 .\n\nci:Strat_핵심_한_장_카드 a ci:InquiryStrategy ;\n    rdfs:label \"핵심 한 장 카드\"@ko ;\n    ci:strategyType \"글쓰기 비계\"@ko ;\n    ci:strategyDescription \"중요 개념을 카드 한 장에 요약 전시·교환\"@ko ;\n    ci:activitySteps \"① 가장 중요한 핵심 개념을 정한다 ② 정의·예시·핵심 그림을 카드 한 장에 담는다 ③ 완성한 카드를 전시하거나 교환하며 설명한다\"@ko ;\n    ci:teacherPrompt \"카드 한 장으로 친구를 이해시키려면 무엇을 꼭 넣어야 할까요?\"@ko ;\n    ci:expectedProduct \"핵심 한 장 카드\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_제시하기, is:Verb_설명하기, is:Verb_전달하기 ;\n    is:hasGenre is:Genre_픽션_단편, is:Genre_논픽션_설명문 .\n\nci:Strat_중심생각_수레바퀴 a ci:InquiryStrategy ;\n    rdfs:label \"중심생각 수레바퀴\"@ko ;\n    ci:strategyType \"그래픽 조직자\"@ko ;\n    ci:strategyDescription \"가운데에 중심 생각을 쓰고 바큇살마다 뒷받침 내용을 적는다.\"@ko ;\n    ci:activitySteps \"① 바퀴살 칸마다 글의 세부 내용을 적는다 ② 세부 내용들이 공통으로 말하는 바를 찾는다 ③ 가운데 바퀴 축에 글의 중심 생각을 한 문장으로 쓴다\"@ko ;\n    ci:teacherPrompt \"바퀴살에 적은 내용들이 공통으로 말하는 중심 생각은 무엇인가요?\"@ko ;\n    ci:expectedProduct \"중심생각 수레바퀴\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_요약하기, is:Verb_파악하기, is:Verb_조직하기 .\n\n# =================================================================\n# 6단계: 전이하기\n# =================================================================\n\nci:phase6_Transfer a ci:InquiryPhase ;\n    rdfs:label \"6단계: 전이하기\"@ko ;\n    ci:sequenceNumber 6 ;\n    ci:phaseGoal \"만든 일반화를 새로운 사례나 생활 속 문제에 적용하여 문제를 해결하거나 실천한다.\"@ko ;\n    ci:teacherRole \"실제 상황과 비슷한 과제를 제시하고, 일반화를 근거로 해결 방안을 세우도록 돕는다.\"@ko ;\n    ci:keyQuestionExample \"우리가 만든 일반화로 이 새로운 상황을 설명할 수 있나요? 그렇다면 어떻게 해결하면 좋을까요?\"@ko ;\n    ci:assessmentFocus \"일반화를 새로운 상황에 알맞게 적용했는지, 산출물의 실제성과 근거(수행평가 루브릭)\"@ko ;\n    ci:hasStrategy ci:Strat_증명해_봐, ci:Strat_시사_문제, ci:Strat_가설_세우고_확인하기, ci:Strat_창조해_봐, ci:Strat_라면_대화,\n                   ci:Strat_새_사례에_적용하기, ci:Strat_주장_근거_질문하기, ci:Strat_역할_수행_과제, ci:Strat_실천_캠페인,\n                   ci:Strat_4칸_문제해결, ci:Strat_PMI, ci:Strat_네모퉁이_토론, ci:Strat_미니북_제작, ci:Strat_RAFT .\n\nci:Strat_새_사례에_적용하기 a ci:InquiryStrategy ;\n    rdfs:label \"새 사례에 적용하기\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"탐구하지 않았던 새로운 사례(다른 지역, 다른 시대, 우리 학교)를 보여 주고, 만든 일반화로 그 사례를 설명하거나 결과를 예측하게 한다.\"@ko ;\n    ci:activitySteps \"① 새로운 사례 자료를 읽는다 ② 우리의 일반화 문장을 다시 확인한다 ③ 일반화로 사례를 설명하거나 앞으로 일어날 일을 예측한다 ④ 일반화가 잘 맞지 않는 부분이 있는지 찾는다\"@ko ;\n    ci:teacherPrompt \"우리가 만든 문장이 이 사례에도 맞나요? 맞지 않는 부분이 있다면 문장을 어떻게 고쳐야 할까요?\"@ko ;\n    ci:expectedProduct \"새 사례 설명·예측 글\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_예측하기, is:Verb_설명하기, is:Verb_관련짓기 .\n\nci:Strat_주장_근거_질문하기 a ci:InquiryStrategy ;\n    rdfs:label \"주장-근거-질문하기\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"새로운 문제에 대해 자신의 주장을 세우고, 탐구에서 얻은 근거를 들고, 아직 남은 질문을 함께 적게 한다(Project Zero의 Claim-Support-Question).\"@ko ;\n    ci:activitySteps \"① 문제 상황을 읽는다 ② 나의 주장을 한 문장으로 쓴다 ③ 조사·일반화에서 찾은 근거를 두 가지 이상 쓴다 ④ 더 알아봐야 할 질문을 적고 친구와 나눈다\"@ko ;\n    ci:teacherPrompt \"그렇게 주장하는 근거는 무엇인가요? 그 근거는 우리가 조사한 어떤 자료에서 나왔나요?\"@ko ;\n    ci:expectedProduct \"주장·근거·질문 활동지\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_주장하기, is:Verb_설명하기, is:Verb_질문하기 .\n\nci:Strat_역할_수행_과제 a ci:InquiryStrategy ;\n    rdfs:label \"역할 수행 과제\"@ko ;\n    ci:strategyType \"수행 과제\"@ko ;\n    ci:strategyDescription \"학생이 실제 역할(예: 마을 환경 지킴이, 어린이 기자)을 맡아 목표, 대상, 상황, 결과물, 평가 기준이 정해진 과제를 해결하게 한다(백워드 설계의 GRASPS 과제).\"@ko ;\n    ci:activitySteps \"① 과제 안내문으로 목표·역할·대상·상황·결과물·평가 기준을 확인한다 ② 일반화를 근거로 해결 방안을 계획한다 ③ 결과물(안내서·제안서·발표 등)을 만든다 ④ 대상에게 발표하고 평가 기준으로 점검한다\"@ko ;\n    ci:teacherPrompt \"여러분은 누구의 입장에서, 누구에게 무엇을 전해야 하나요? 우리가 배운 어떤 생각을 근거로 쓸 수 있나요?\"@ko ;\n    ci:expectedProduct \"과제 결과물(안내서, 제안서, 발표 자료 등)\"@ko ;\n    ci:targetSchoolLevel \"고\"@ko ;\n    ci:relatedSkillVerb is:Verb_해결하기, is:Verb_계획하기, is:Verb_제작하기, is:Verb_전달하기 .\n\nci:Strat_실천_캠페인 a ci:InquiryStrategy ;\n    rdfs:label \"실천 캠페인\"@ko ;\n    ci:strategyType \"수행 과제\"@ko ;\n    ci:strategyDescription \"배운 내용을 학교나 마을에서 실천할 수 있도록 포스터·카드뉴스·전시·캠페인 활동을 기획하고 실행한다.\"@ko ;\n    ci:activitySteps \"① 학교·마을에서 실천할 문제를 정한다 ② 알릴 대상과 방법(포스터, 카드뉴스, 전시 등)을 정한다 ③ 캠페인 자료를 만든다 ④ 캠페인을 실행하고 반응을 기록한다\"@ko ;\n    ci:teacherPrompt \"우리가 배운 것을 누구에게 알리면 변화가 생길까요? 어떤 방법이 그 사람들에게 가장 잘 전해질까요?\"@ko ;\n    ci:expectedProduct \"캠페인 자료(포스터, 카드뉴스, 전시물)와 실천 기록\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_참여하기, is:Verb_제작하기, is:Verb_전달하기, is:Verb_공유하기 .\n\nci:Strat_증명해_봐 a ci:InquiryStrategy ;\n    rdfs:label \"증명해 봐!\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"교사가 제시한 일반화 문장이 맞는지 틀리는지 판단하고, 사례를 근거로 까닭을 밝힌다.\"@ko ;\n    ci:activitySteps \"① 일반화 문장을 읽는다 ② 맞다·틀리다를 정한다 ③ 근거가 되는 사례를 찾는다 ④ 반대 사례를 살피고 문장을 고친다\"@ko ;\n    ci:teacherPrompt \"정말 그럴까요? 맞지 않는 경우는 없나요?\"@ko ;\n    ci:expectedProduct \"판단과 근거 활동지\"@ko ;\n    ci:targetSchoolLevel \"고\"@ko ;\n    ci:relatedSkillVerb is:Verb_평가하기, is:Verb_주장하기, is:Verb_설명하기 ;\n    ci:bookTerm \"증명해 봐!\"@ko ;\n    ci:bookTable \"9-2\" ;\n    ci:bookPage 260 .\n\nci:Strat_시사_문제 a ci:InquiryStrategy ;\n    rdfs:label \"시사 문제 살펴보기\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"뉴스나 신문 속 실제 사건을 찾아 우리가 만든 일반화로 설명해 본다.\"@ko ;\n    ci:activitySteps \"① 어린이 신문이나 뉴스에서 사건을 고른다 ② 사건의 내용을 간추린다 ③ 우리의 일반화와 연결한다 ④ 내 생각이나 해결 방법을 말한다\"@ko ;\n    ci:teacherPrompt \"이 사건은 우리가 만든 문장과 어떻게 이어지나요?\"@ko ;\n    ci:expectedProduct \"뉴스 연결 활동지\"@ko ;\n    ci:targetSchoolLevel \"고\"@ko ;\n    ci:relatedSkillVerb is:Verb_분석하기, is:Verb_연결하기, is:Verb_설명하기 ;\n    ci:bookTerm \"시사 문제\"@ko ;\n    ci:bookTable \"9-2\" ;\n    ci:bookPage 264 .\n\nci:Strat_가설_세우고_확인하기 a ci:InquiryStrategy ;\n    rdfs:label \"가설 세우고 확인하기\"@ko ;\n    ci:strategyType \"조사 활동\"@ko ;\n    ci:strategyDescription \"일반화를 바탕으로 새 상황의 결과를 가설로 세우고, 확인할 실험 방법을 계획한다.\"@ko ;\n    ci:activitySteps \"① 일반화 문장을 다시 읽는다 ② '~하면 ~할 것이다' 가설을 쓴다 ③ 확인할 실험 방법을 계획한다 ④ 결과를 예상하고 계획을 점검한다\"@ko ;\n    ci:teacherPrompt \"어떻게 하면 이 가설이 맞는지 알 수 있을까요?\"@ko ;\n    ci:expectedProduct \"가설과 실험 계획서\"@ko ;\n    ci:targetSchoolLevel \"고\"@ko ;\n    ci:relatedSkillVerb is:Verb_예측하기, is:Verb_계획하기, is:Verb_해결하기 ;\n    ci:bookTerm \"검증 가능한 가설\"@ko ;\n    ci:bookTable \"9-2\" ;\n    ci:bookPage 270 .\n\nci:Strat_창조해_봐 a ci:InquiryStrategy ;\n    rdfs:label \"창조해 봐!\"@ko ;\n    ci:strategyType \"수행 과제\"@ko ;\n    ci:strategyDescription \"배운 일반화를 담아 이야기, 그림, 물건 같은 나만의 작품을 만든다.\"@ko ;\n    ci:activitySteps \"① 작품에 담을 일반화를 고른다 ② 작품 종류를 정하고 계획한다 ③ 작품을 만든다 ④ 일반화가 어떻게 담겼는지 소개한다\"@ko ;\n    ci:teacherPrompt \"작품의 어느 부분에 우리가 배운 생각이 담겨 있나요?\"@ko ;\n    ci:expectedProduct \"창작 작품과 소개 글\"@ko ;\n    ci:targetSchoolLevel \"전학년\"@ko ;\n    ci:relatedSkillVerb is:Verb_제작하기, is:Verb_표현하기, is:Verb_전달하기 ;\n    ci:bookTerm \"창조해 봐!\"@ko ;\n    ci:bookTable \"9-2\" ;\n    ci:bookPage 275 .\n\nci:Strat_4칸_문제해결 a ci:InquiryStrategy ;\n    rdfs:label \"4칸 문제해결\"@ko ;\n    ci:strategyType \"그래픽 조직자\"@ko ;\n    ci:strategyDescription \"문제–조건–풀이–해결을 4개면에 정리\"@ko ;\n    ci:activitySteps \"① 1칸에 해결할 문제를, 2칸에 주어진 조건과 아는 사실을 적는다 ② 3칸에 해결 과정과 아이디어를 펼친다 ③ 4칸에 최종 해결책과 확인 결과를 정리한다\"@ko ;\n    ci:teacherPrompt \"이 문제를 해결하려면 어떤 조건을 먼저 생각해야 할까요?\"@ko ;\n    ci:expectedProduct \"4칸 문제해결 활동지\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_해결하기, is:Verb_조직하기, is:Verb_설명하기 ;\n    is:hasGenre is:Genre_논픽션_원인_결과 .\n\nci:Strat_PMI a ci:InquiryStrategy ;\n    rdfs:label \"PMI\"@ko ;\n    ci:strategyType \"사고 루틴\"@ko ;\n    ci:strategyDescription \"Plus/Minus/Interesting 관점으로 제안 평가\"@ko ;\n    ci:activitySteps \"① 평가할 제안이나 아이디어를 정한다 ② 좋은 점(P), 아쉬운 점(M), 흥미로운 점(I)을 고르게 적는다 ③ 세 관점을 종합해 최종 판단을 내린다\"@ko ;\n    ci:teacherPrompt \"이 방법의 좋은 점과 아쉬운 점, 그리고 흥미로운 점은 무엇인가요?\"@ko ;\n    ci:expectedProduct \"PMI 평가표\"@ko ;\n    ci:targetSchoolLevel \"중·고\"@ko ;\n    ci:relatedSkillVerb is:Verb_평가하기, is:Verb_고려하기, is:Verb_분석하기 ;\n    is:hasGenre is:Genre_논픽션, is:Genre_픽션 .\n\nci:Strat_미니북_제작 a ci:InquiryStrategy ;\n    rdfs:label \"미니북 제작\"@ko ;\n    ci:strategyType \"수행 과제\"@ko ;\n    ci:strategyDescription \"A4 한 장 접어 만든 8p 소책자 제작\"@ko ;\n    ci:activitySteps \"① A4 종이를 접어 8쪽 미니북 틀을 만든다 ② 쪽마다 들어갈 제목·핵심 내용·그림을 계획한다 ③ 글과 그림으로 미니북을 완성해 친구들과 돌려 읽는다\"@ko ;\n    ci:teacherPrompt \"미니북 각 쪽에 무엇을 넣으면 이 주제를 가장 재미있게 소개할 수 있을까요?\"@ko ;\n    ci:expectedProduct \"8쪽 미니북\"@ko ;\n    ci:targetSchoolLevel \"저·중\"@ko ;\n    ci:relatedSkillVerb is:Verb_제작하기, is:Verb_구성하기, is:Verb_표현하기 ;\n    is:hasGenre is:Genre_논픽션, is:Genre_픽션 .\n\nci:Strat_RAFT a ci:InquiryStrategy ;\n    rdfs:label \"RAFT\"@ko ;\n    ci:strategyType \"수행 과제\"@ko ;\n    ci:strategyDescription \"역할, 읽는 사람, 글의 형식, 주제를 정해 배운 내용을 글로 새롭게 표현한다.\"@ko ;\n    ci:activitySteps \"① 글쓴이의 역할(R)과 읽을 독자(A)를 정한다 ② 어울리는 글 형식(F: 편지·기사·일기 등)을 고른다 ③ 주제(T)에 담긴 핵심 내용을 살려 글을 완성한다\"@ko ;\n    ci:teacherPrompt \"내가 이 주제 속 인물이나 사물이 된다면 누구에게 어떤 형식의 글을 쓸까요?\"@ko ;\n    ci:expectedProduct \"역할 글쓰기 작품\"@ko ;\n    ci:targetSchoolLevel \"고\"@ko ;\n    ci:relatedSkillVerb is:Verb_표현하기, is:Verb_전달하기, is:Verb_구성하기 .\n",
  "instruction_strategy.ttl": "@prefix ex:   <http://example.org/instruction-strategy#> .\n@prefix read: <http://example.org/reading#> .\n@prefix pisa: <http://example.org/pisa#> .\n@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix owl:  <http://www.w3.org/2002/07/owl#> .\n@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .\n@prefix dc:   <http://purl.org/dc/elements/1.1/> .\n\n# =================================================================\n# [정리본 2026-12-01]\n# - [2026-12-07] 개념기반 탐구 단계와 겹치는 수업 전략 18개를 concept_inquiry.ttl 로 옮김\n#   (KWLS, 라면 대화, Y차트 확장, 네모퉁이 토론, 프레이어 모델, 질문 그물망, 질문 해부 전략,\n#    정보 장바구니, 출처 추적, 생각 그물망, 벤다이어그램, 사슬 그리기, 의견벽, 스케치 노트,\n#    핵심 한 장 카드, 4칸 문제해결, PMI, 미니북 제작)\n# - 교과 기능어·정보 장르의 기준 정의는 계속 이 파일에 둠\n# - 삭제: 그래픽 조직자(벤다이어그램·사슬 그리기·생각 그물망 등 개별 도구와 중복되는 상위 묶음)\n# - 통합: 정보 스케치 → 스케치 노트 (기능어·장르 병합)\n# - 수업 전략 29개 → 27개 → 9개\n# =================================================================\n\nex:CurriculumInstructionStrategyOntology a owl:Ontology ;\n    dc:title \"교과 기능 및 정보 장르 연계 수업전략 온톨로지\"@ko ;\n    dc:description \"교과 교육과정의 과정·기능어와 정보 장르, 대상 학년, 정보활용교육 단계를 연결한 수업전략 온톨로지\"@ko .\n\n# --- Classes ---\nex:InstructionalStrategy a owl:Class ; rdfs:label \"수업 전략\"@ko .\nex:CurriculumSkillVerb a owl:Class ; rdfs:label \"교과 기능 동사\"@ko .\nex:InformationGenre a owl:Class ; rdfs:label \"정보 장르\"@ko .\n\n# --- Properties ---\nex:hasSkillVerb a owl:ObjectProperty ;\n    rdfs:domain ex:InstructionalStrategy ;\n    rdfs:range ex:CurriculumSkillVerb ;\n    rdfs:label \"연결 기능어\"@ko .\n\nex:hasGenre a owl:ObjectProperty ;\n    rdfs:domain ex:InstructionalStrategy ;\n    rdfs:range ex:InformationGenre ;\n    rdfs:label \"적합 정보 장르\"@ko .\n\nex:targetSchoolLevel a owl:DatatypeProperty ;\n    rdfs:domain ex:InstructionalStrategy ;\n    rdfs:range xsd:string ;\n    rdfs:label \"대상 학년군\"@ko .\n\nex:infoLiteracyStage a owl:DatatypeProperty ;\n    rdfs:domain ex:InstructionalStrategy ;\n    rdfs:range xsd:string ;\n    rdfs:label \"정보활용교육 단계\"@ko .\n\nex:strategyDescription a owl:DatatypeProperty ;\n    rdfs:domain ex:InstructionalStrategy ;\n    rdfs:range xsd:string ;\n    rdfs:label \"전략 설명\"@ko .\n\n# --- Instances: Verbs (41개 기능어) ---\nex:Verb_감상하기 a ex:CurriculumSkillVerb ; rdfs:label \"감상하기\"@ko .\nex:Verb_계획하기 a ex:CurriculumSkillVerb ; rdfs:label \"계획하기\"@ko .\nex:Verb_고려하기 a ex:CurriculumSkillVerb ; rdfs:label \"고려하기\"@ko .\nex:Verb_공유하기 a ex:CurriculumSkillVerb ; rdfs:label \"공유하기\"@ko .\nex:Verb_관련짓기 a ex:CurriculumSkillVerb ; rdfs:label \"관련짓기\"@ko .\nex:Verb_교환하기 a ex:CurriculumSkillVerb ; rdfs:label \"교환하기\"@ko .\nex:Verb_구별하기 a ex:CurriculumSkillVerb ; rdfs:label \"구별하기\"@ko .\nex:Verb_구성하기 a ex:CurriculumSkillVerb ; rdfs:label \"구성하기\"@ko .\nex:Verb_말하기 a ex:CurriculumSkillVerb ; rdfs:label \"말하기\"@ko .\nex:Verb_분류하기 a ex:CurriculumSkillVerb ; rdfs:label \"분류하기\"@ko .\nex:Verb_분석하기 a ex:CurriculumSkillVerb ; rdfs:label \"분석하기\"@ko .\nex:Verb_비교하기 a ex:CurriculumSkillVerb ; rdfs:label \"비교하기\"@ko .\nex:Verb_생각하기 a ex:CurriculumSkillVerb ; rdfs:label \"생각하기\"@ko .\nex:Verb_생성하기 a ex:CurriculumSkillVerb ; rdfs:label \"생성하기\"@ko .\nex:Verb_선별하기 a ex:CurriculumSkillVerb ; rdfs:label \"선별하기\"@ko .\nex:Verb_설명하기 a ex:CurriculumSkillVerb ; rdfs:label \"설명하기\"@ko .\nex:Verb_소통하기 a ex:CurriculumSkillVerb ; rdfs:label \"소통하기\"@ko .\nex:Verb_수집하기 a ex:CurriculumSkillVerb ; rdfs:label \"수집하기\"@ko .\nex:Verb_식별하기 a ex:CurriculumSkillVerb ; rdfs:label \"식별하기\"@ko .\nex:Verb_연결하기 a ex:CurriculumSkillVerb ; rdfs:label \"연결하기\"@ko .\nex:Verb_예측하기 a ex:CurriculumSkillVerb ; rdfs:label \"예측하기\"@ko .\nex:Verb_요약하기 a ex:CurriculumSkillVerb ; rdfs:label \"요약하기\"@ko .\nex:Verb_이해하기 a ex:CurriculumSkillVerb ; rdfs:label \"이해하기\"@ko .\nex:Verb_읽기 a ex:CurriculumSkillVerb ; rdfs:label \"읽기\"@ko .\nex:Verb_전달하기 a ex:CurriculumSkillVerb ; rdfs:label \"전달하기\"@ko .\nex:Verb_정리하기 a ex:CurriculumSkillVerb ; rdfs:label \"정리하기\"@ko .\nex:Verb_제시하기 a ex:CurriculumSkillVerb ; rdfs:label \"제시하기\"@ko .\nex:Verb_제작하기 a ex:CurriculumSkillVerb ; rdfs:label \"제작하기\"@ko .\nex:Verb_조사하기 a ex:CurriculumSkillVerb ; rdfs:label \"조사하기\"@ko .\nex:Verb_조정하기 a ex:CurriculumSkillVerb ; rdfs:label \"조정하기\"@ko .\nex:Verb_조직하기 a ex:CurriculumSkillVerb ; rdfs:label \"조직하기\"@ko .\nex:Verb_주장하기 a ex:CurriculumSkillVerb ; rdfs:label \"주장하기\"@ko .\nex:Verb_질문하기 a ex:CurriculumSkillVerb ; rdfs:label \"질문하기\"@ko .\nex:Verb_참여하기 a ex:CurriculumSkillVerb ; rdfs:label \"참여하기\"@ko .\nex:Verb_추론하기 a ex:CurriculumSkillVerb ; rdfs:label \"추론하기\"@ko .\nex:Verb_탐색하기 a ex:CurriculumSkillVerb ; rdfs:label \"탐색하기\"@ko .\nex:Verb_토론하기 a ex:CurriculumSkillVerb ; rdfs:label \"토론하기\"@ko .\nex:Verb_파악하기 a ex:CurriculumSkillVerb ; rdfs:label \"파악하기\"@ko .\nex:Verb_평가하기 a ex:CurriculumSkillVerb ; rdfs:label \"평가하기\"@ko .\nex:Verb_표현하기 a ex:CurriculumSkillVerb ; rdfs:label \"표현하기\"@ko .\nex:Verb_해결하기 a ex:CurriculumSkillVerb ; rdfs:label \"해결하기\"@ko .\n\n# --- Instances: Information Genres ---\nex:Genre_논픽션 a ex:InformationGenre ; rdfs:label \"논픽션\"@ko .\nex:Genre_논픽션_원인_결과 a ex:InformationGenre ; rdfs:label \"논픽션(원인-결과)\"@ko .\nex:Genre_논픽션_비교_대조 a ex:InformationGenre ; rdfs:label \"논픽션(비교-대조)\"@ko .\nex:Genre_논픽션_설명문 a ex:InformationGenre ; rdfs:label \"논픽션(설명문)\"@ko .\nex:Genre_논픽션_주장_근거 a ex:InformationGenre ; rdfs:label \"논픽션(주장-근거)\"@ko .\nex:Genre_픽션 a ex:InformationGenre ; rdfs:label \"픽션\"@ko .\nex:Genre_픽션_단편 a ex:InformationGenre ; rdfs:label \"픽션(단편)\"@ko .\n\n# --- Instances: Instructional Strategies (9개 수업 전략) ---\n\nex:Strat_SQ3R a ex:InstructionalStrategy ;\n    rdfs:label \"SQ3R\"@ko ;\n    ex:strategyDescription \"Survey-Question-Read-Recite-Review 5단계로 읽기 전·중·후 활동 구조화\"@ko ;\n    ex:targetSchoolLevel \"고\"@ko ;\n    ex:infoLiteracyStage \"1.0\"@ko ;\n    ex:hasSkillVerb ex:Verb_읽기, ex:Verb_파악하기, ex:Verb_질문하기, ex:Verb_요약하기 ;\n    ex:hasGenre ex:Genre_논픽션_주장_근거 .\n\nex:Strat_띵페세_Think_Pair_Share a ex:InstructionalStrategy ;\n    rdfs:label \"띵페세(Think-Pair-Share)\"@ko ;\n    ex:strategyDescription \"개별 사고→짝 토의→전체 공유 3단계\"@ko ;\n    ex:targetSchoolLevel \"전학년\"@ko ;\n    ex:infoLiteracyStage \"1.0\"@ko ;\n    ex:hasSkillVerb ex:Verb_말하기, ex:Verb_소통하기, ex:Verb_공유하기 ;\n    ex:hasGenre ex:Genre_논픽션, ex:Genre_픽션 .\n\nex:Strat_말풍선_설명 a ex:InstructionalStrategy ;\n    rdfs:label \"말풍선 설명\"@ko ;\n    ex:strategyDescription \"말풍선으로 설명 이어붙여 작성하거나 다른의견 제시\"@ko ;\n    ex:targetSchoolLevel \"저·중\"@ko ;\n    ex:hasSkillVerb ex:Verb_표현하기, ex:Verb_설명하기, ex:Verb_생각하기 ;\n    ex:hasGenre ex:Genre_픽션 .\n\nex:Strat_브레인라이팅_6_3_5 a ex:InstructionalStrategy ;\n    rdfs:label \"브레인라이팅 (6-3-5)\"@ko ;\n    ex:strategyDescription \"6명·3아이디어·5분 릴레이 작성\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko ;\n    ex:hasSkillVerb ex:Verb_생성하기, ex:Verb_연결하기, ex:Verb_공유하기 ;\n    ex:hasGenre ex:Genre_논픽션, ex:Genre_픽션 .\n\nex:Strat_아하_대화 a ex:InstructionalStrategy ;\n    rdfs:label \"아하 대화\"@ko ;\n    ex:strategyDescription \"아하!라고 답하며 설명듣기\"@ko ;\n    ex:targetSchoolLevel \"전학년\"@ko ;\n    ex:infoLiteracyStage \"1.0\"@ko ;\n    ex:hasSkillVerb ex:Verb_소통하기, ex:Verb_조정하기, ex:Verb_참여하기 ;\n    ex:hasGenre ex:Genre_논픽션, ex:Genre_픽션 .\n\nex:Strat_월드카페 a ex:InstructionalStrategy ;\n    rdfs:label \"월드카페\"@ko ;\n    ex:strategyDescription \"테이블 순환 대화로 아이디어 확산\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko ;\n    ex:hasSkillVerb ex:Verb_교환하기, ex:Verb_조정하기, ex:Verb_참여하기 ;\n    ex:hasGenre ex:Genre_논픽션, ex:Genre_픽션 .\n\nex:Strat_이야기별_그리기 a ex:InstructionalStrategy ;\n    rdfs:label \"이야기별 그리기\"@ko ;\n    ex:strategyDescription \"이야기나 관찰 내용을 읽고 이해한 후, 사건의 흐름을 재구성함\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko ;\n    ex:hasSkillVerb ex:Verb_이해하기, ex:Verb_표현하기, ex:Verb_추론하기, ex:Verb_분석하기, ex:Verb_정리하기 ;\n    ex:hasGenre ex:Genre_픽션 .\n\nex:Strat_토큰_대화 a ex:InstructionalStrategy ;\n    rdfs:label \"토큰 대화\"@ko ;\n    ex:strategyDescription \"토큰을 가지고 타인과 대화를 진행\"@ko ;\n    ex:targetSchoolLevel \"전학년\"@ko ;\n    ex:hasSkillVerb ex:Verb_소통하기, ex:Verb_공유하기, ex:Verb_설명하기 ;\n    ex:hasGenre ex:Genre_논픽션, ex:Genre_픽션 .\n\nex:Strat_프로젝트_보드 a ex:InstructionalStrategy ;\n    rdfs:label \"프로젝트 보드\"@ko ;\n    ex:strategyDescription \"단계별 과정 사진·메모를 스티커에 기록해 게시\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko ;\n    ex:hasSkillVerb ex:Verb_정리하기, ex:Verb_계획하기, ex:Verb_공유하기 ;\n    ex:hasGenre ex:Genre_논픽션_설명문 .\n\n",
  "library_information_life_2022.ttl": "@prefix lil:   <http://example.org/curriculum/library-info-life#> .\n@prefix curr:  <http://example.org/curriculum/core#> .\n@prefix inq:   <http://example.org/concept-inquiry#> .\n@prefix strat: <http://example.org/strategy#> .\n@prefix info:  <http://example.org/infolit#> .\n@prefix rdf:   <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .\n@prefix rdfs:  <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix owl:   <http://www.w3.org/2002/07/owl#> .\n@prefix xsd:   <http://www.w3.org/2001/XMLSchema#> .\n@prefix dc:    <http://purl.org/dc/elements/1.1/> .\n\n# =================================================================\n# 온톨로지 메타데이터 정의\n# =================================================================\nlil:LibraryAndInformationLifeCurriculum a owl:Ontology ;\n    dc:title \"2022 개정 도서관과 정보생활 교육과정(초등학교) 내용 체계 및 성취기준 온톨로지\"@ko ;\n    rdfs:label \"도서관과 정보생활 온톨로지\"@ko ;\n    dc:description \"2022 개정 도서관과 정보생활 교육과정 초등학교(1-2, 3-4, 5-6학년군)의 4대 핵심 영역, 핵심 아이디어, 3대 내용 범주(지식·이해, 과정·기능, 가치·태도) 및 전 성취기준을 정형화한 RDF/OWL 온톨로지\"@ko .\n\n# =================================================================\n# 1. RDFS / OWL 클래스 모델링\n# =================================================================\nlil:Subject a owl:Class ; rdfs:label \"교과\"@ko .\nlil:GradeBand a owl:Class ; rdfs:label \"학년군\"@ko .\nlil:Area a owl:Class ; rdfs:label \"내용 영역\"@ko .\nlil:CoreIdea a owl:Class ; rdfs:label \"핵심 아이디어\"@ko .\nlil:ContentCategory a owl:Class ; rdfs:label \"내용 범주\"@ko .\n\nlil:KnowledgeUnderstanding a owl:Class ;\n    rdfs:subClassOf lil:ContentCategory ;\n    rdfs:label \"지식·이해\"@ko .\n\nlil:ProcessSkill a owl:Class ;\n    rdfs:subClassOf lil:ContentCategory ;\n    rdfs:label \"과정·기능\"@ko .\n\nlil:ValueAttitude a owl:Class ;\n    rdfs:subClassOf lil:ContentCategory ;\n    rdfs:label \"가치·태도\"@ko .\n\nlil:AchievementStandard a owl:Class ; rdfs:label \"성취기준\"@ko .\nlil:Competency a owl:Class ; rdfs:label \"교과 역량\"@ko .\n\n# =================================================================\n# 2. 오브젝트 및 데이터 속성 정의\n# =================================================================\nlil:hasArea a owl:ObjectProperty ;\n    rdfs:domain lil:Subject ;\n    rdfs:range lil:Area ;\n    rdfs:label \"내용 영역 포함\"@ko .\n\nlil:hasCoreIdea a owl:ObjectProperty ;\n    rdfs:domain lil:Area ;\n    rdfs:range lil:CoreIdea ;\n    rdfs:label \"핵심 아이디어 보유\"@ko .\n\nlil:hasKnowledgeElement a owl:ObjectProperty ;\n    rdfs:domain lil:Area ;\n    rdfs:range lil:KnowledgeUnderstanding ;\n    rdfs:label \"지식·이해 내용요소\"@ko .\n\nlil:hasSkillElement a owl:ObjectProperty ;\n    rdfs:domain lil:Area ;\n    rdfs:range lil:ProcessSkill ;\n    rdfs:label \"과정·기능 내용요소\"@ko .\n\nlil:hasAttitudeElement a owl:ObjectProperty ;\n    rdfs:domain lil:Area ;\n    rdfs:range lil:ValueAttitude ;\n    rdfs:label \"가치·태도 내용요소\"@ko .\n\nlil:hasAchievementStandard a owl:ObjectProperty ;\n    rdfs:domain lil:Area ;\n    rdfs:range lil:AchievementStandard ;\n    rdfs:label \"관련 성취기준\"@ko .\n\nlil:targetsGradeBand a owl:ObjectProperty ;\n    rdfs:range lil:GradeBand ;\n    rdfs:label \"해당 학년군\"@ko .\n\nlil:developsCompetency a owl:ObjectProperty ;\n    rdfs:domain lil:Subject ;\n    rdfs:range lil:Competency ;\n    rdfs:label \"함양 교과역량\"@ko .\n\nlil:mappedInquiryPhase a owl:ObjectProperty ;\n    rdfs:domain lil:AchievementStandard ;\n    rdfs:label \"개념기반 탐구단계 연계\"@ko .\n\nlil:mappedInfoLiteracyStage a owl:ObjectProperty ;\n    rdfs:domain lil:AchievementStandard ;\n    rdfs:label \"정보활용단계(Big6) 연계\"@ko .\n\nlil:standardCode a owl:DatatypeProperty ;\n    rdfs:domain lil:AchievementStandard ;\n    rdfs:range xsd:string ;\n    rdfs:label \"성취기준 코드\"@ko .\n\nlil:standardDescription a owl:DatatypeProperty ;\n    rdfs:domain lil:AchievementStandard ;\n    rdfs:range xsd:string ;\n    rdfs:label \"성취기준 해설\"@ko .\n\n# =================================================================\n# 3. 교과, 학년군 및 교과 역량\n# =================================================================\nlil:Subject_LibraryInfoLife a lil:Subject ;\n    rdfs:label \"도서관과 정보생활\"@ko ;\n    lil:hasArea lil:Area_InfoAwareness, lil:Area_InfoSeeking, lil:Area_InfoAnalysis, lil:Area_ReadingCulture ;\n    lil:developsCompetency lil:Comp_InfoLiteracy, lil:Comp_ReadingCulture, lil:Comp_CriticalThinking, lil:Comp_DigitalCitizenship .\n\nlil:GradeBand_1_2 a lil:GradeBand ; rdfs:label \"초등학교 1-2학년군\"@ko .\nlil:GradeBand_3_4 a lil:GradeBand ; rdfs:label \"초등학교 3-4학년군\"@ko .\nlil:GradeBand_5_6 a lil:GradeBand ; rdfs:label \"초등학교 5-6학년군\"@ko .\n\nlil:Comp_InfoLiteracy a lil:Competency ; rdfs:label \"정보활용역량\"@ko .\nlil:Comp_ReadingCulture a lil:Competency ; rdfs:label \"독서문화향유역량\"@ko .\nlil:Comp_CriticalThinking a lil:Competency ; rdfs:label \"비판적·창의적사고역량\"@ko .\nlil:Comp_DigitalCitizenship a lil:Competency ; rdfs:label \"디지털시민성역량\"@ko .\n\n# =================================================================\n# 4. 4대 내용 체계(핵심 아이디어, 내용 요소) 모델링\n# =================================================================\n\n# -----------------------------------------------------------------\n# [영역 1] 정보인식과 도서관\n# -----------------------------------------------------------------\nlil:Area_InfoAwareness a lil:Area ;\n    rdfs:label \"정보인식과 도서관\"@ko ;\n    lil:hasCoreIdea lil:CoreIdea_InfoAwareness ;\n    lil:hasKnowledgeElement lil:Know_LibraryRole_12, lil:Know_InfoNeed_34, lil:Know_TaskDefinition_56 ;\n    lil:hasSkillElement lil:Skill_RecognizeNeed, lil:Skill_Questioning ;\n    lil:hasAttitudeElement lil:Value_Curiosity, lil:Value_OpenMind ;\n    lil:hasAchievementStandard lil:Std_2도정01_01, lil:Std_4도정01_01, lil:Std_6도정01_01 .\n\nlil:CoreIdea_InfoAwareness a lil:CoreIdea ;\n    rdfs:label \"정보는 삶의 문제를 해결하고 성장을 돕는 핵심 자원이며, 도서관은 지식 탐구와 평생 배움의 중심 공간이다.\"@ko .\n\n# 지식·이해\nlil:Know_LibraryRole_12 a lil:KnowledgeUnderstanding ;\n    rdfs:label \"학교도서관의 기능과 이용 규칙\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_1_2 .\n\nlil:Know_InfoNeed_34 a lil:KnowledgeUnderstanding ;\n    rdfs:label \"문제 해결을 위한 정보 요구와 탐구 질문의 의미\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_3_4 .\n\nlil:Know_TaskDefinition_56 a lil:KnowledgeUnderstanding ;\n    rdfs:label \"학습 과제 해결을 위한 정보 탐색 계획과 탐구 설계\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_5_6 .\n\n# -----------------------------------------------------------------\n# [영역 2] 정보탐색과 도서관\n# -----------------------------------------------------------------\nlil:Area_InfoSeeking a lil:Area ;\n    rdfs:label \"정보탐색과 도서관\"@ko ;\n    lil:hasCoreIdea lil:CoreIdea_InfoSeeking ;\n    lil:hasKnowledgeElement lil:Know_MediaForm_12, lil:Know_ClassificationOPAC_34, lil:Know_DiverseSourceEval_56 ;\n    lil:hasSkillElement lil:Skill_LibrarySearching, lil:Skill_KeywordBoolean, lil:Skill_EvaluateSource ;\n    lil:hasAttitudeElement lil:Value_CriticalAttitude ;\n    lil:hasAchievementStandard lil:Std_2도정02_01, lil:Std_4도정02_01, lil:Std_4도정02_02, lil:Std_6도정02_01, lil:Std_6도정02_02 .\n\nlil:CoreIdea_InfoSeeking a lil:CoreIdea ;\n    rdfs:label \"문제 해결에 적합한 정보를 찾기 위해 다양한 탐색 도구와 분류 체계를 활용하고, 정보원의 신뢰성을 비판적으로 판단한다.\"@ko .\n\n# 지식·이해\nlil:Know_MediaForm_12 a lil:KnowledgeUnderstanding ;\n    rdfs:label \"그림책과 인쇄 자료의 구성 및 특징\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_1_2 .\n\nlil:Know_ClassificationOPAC_34 a lil:KnowledgeUnderstanding ;\n    rdfs:label \"한국십진분류법(KDC)과 책등 분류번호(청구기호)\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_3_4 .\n\nlil:Know_DiverseSourceEval_56 a lil:KnowledgeUnderstanding ;\n    rdfs:label \"책과 인터넷 자료의 특징, 믿을 만한 정보인지 확인하는 기준\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_5_6 .\n\n# -----------------------------------------------------------------\n# [영역 3] 정보분석과 표현\n# -----------------------------------------------------------------\nlil:Area_InfoAnalysis a lil:Area ;\n    rdfs:label \"정보분석과 표현\"@ko ;\n    lil:hasCoreIdea lil:CoreIdea_InfoAnalysis ;\n    lil:hasKnowledgeElement lil:Know_ExpressionForm_12, lil:Know_FactOpinionCopyright_34, lil:Know_SynthesisEthics_56 ;\n    lil:hasSkillElement lil:Skill_ExtractSummarize, lil:Skill_SynthesizeExpress, lil:Skill_CiteCopyright ;\n    lil:hasAttitudeElement lil:Value_Ethics, lil:Value_Responsibility ;\n    lil:hasAchievementStandard lil:Std_4도정03_01, lil:Std_4도정03_02, lil:Std_6도정03_01, lil:Std_6도정03_02, lil:Std_6도정03_03 .\n\nlil:CoreIdea_InfoAnalysis a lil:CoreIdea ;\n    rdfs:label \"수집한 정보를 체계적으로 분석·조직하여 새로운 지식을 구성하고, 윤리적 기준을 준수하며 창의적으로 공유한다.\"@ko .\n\n# 지식·이해\nlil:Know_ExpressionForm_12 a lil:KnowledgeUnderstanding ;\n    rdfs:label \"생각과 느낌을 글과 그림으로 나타내기\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_1_2 .\n\nlil:Know_FactOpinionCopyright_34 a lil:KnowledgeUnderstanding ;\n    rdfs:label \"사실과 의견의 구분, 기본 저작권 및 출처 표기 규칙\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_3_4 .\n\nlil:Know_SynthesisEthics_56 a lil:KnowledgeUnderstanding ;\n    rdfs:label \"정보 정리와 재구성, 저작권 보호 및 바른 출처 표기\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_5_6 .\n\n# -----------------------------------------------------------------\n# [영역 4] 독서문화와 평생배움\n# -----------------------------------------------------------------\nlil:Area_ReadingCulture a lil:Area ;\n    rdfs:label \"독서문화와 평생배움\"@ko ;\n    lil:hasCoreIdea lil:CoreIdea_ReadingCulture ;\n    lil:hasKnowledgeElement lil:Know_ReadingHabit_12, lil:Know_ReadingBalance_34, lil:Know_SelfDirectedReading_56 ;\n    lil:hasSkillElement lil:Skill_SelectBook, lil:Skill_RecordReading, lil:Skill_ReflectLearning ;\n    lil:hasAttitudeElement lil:Value_ReadingAppreciation, lil:Value_Collaboration ;\n    lil:hasAchievementStandard lil:Std_2도정04_01, lil:Std_4도정04_01, lil:Std_6도정04_01 .\n\nlil:CoreIdea_ReadingCulture a lil:CoreIdea ;\n    rdfs:label \"다양한 주제와 매체의 책을 즐겨 읽으며 공감과 성찰을 실천하고, 도서관 문화를 향유하며 협력적 배움을 확장한다.\"@ko .\n\n# 지식·이해\nlil:Know_ReadingHabit_12 a lil:KnowledgeUnderstanding ;\n    rdfs:label \"다양한 이야기책 읽기와 책 읽는 즐거움\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_1_2 .\n\nlil:Know_ReadingBalance_34 a lil:KnowledgeUnderstanding ;\n    rdfs:label \"문학 및 지식 도서의 균형 있는 독서와 독서 기록\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_3_4 .\n\nlil:Know_SelfDirectedReading_56 a lil:KnowledgeUnderstanding ;\n    rdfs:label \"자신의 독서 성향 탐색, 비판적 책 읽기, 평생학습자로서의 성찰\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_5_6 .\n\n# =================================================================\n# 5. 과정·기능 및 가치·태도 인스턴스 전수\n# =================================================================\nlil:Skill_RecognizeNeed a lil:ProcessSkill ; rdfs:label \"정보 필요 인식하기\"@ko .\nlil:Skill_Questioning a lil:ProcessSkill ; rdfs:label \"탐구 질문 만들기\"@ko .\nlil:Skill_LibrarySearching a lil:ProcessSkill ; rdfs:label \"도서관 자료 탐색하기\"@ko .\nlil:Skill_KeywordBoolean a lil:ProcessSkill ; rdfs:label \"궁금한 내용에서 핵심 낱말 찾기\"@ko .\nlil:Skill_EvaluateSource a lil:ProcessSkill ; rdfs:label \"믿을 만한 자료인지 살펴보기\"@ko .\nlil:Skill_ExtractSummarize a lil:ProcessSkill ; rdfs:label \"핵심 내용 추출 및 요약하기\"@ko .\nlil:Skill_SynthesizeExpress a lil:ProcessSkill ; rdfs:label \"정보 종합 및 표현물 제작하기\"@ko .\nlil:Skill_CiteCopyright a lil:ProcessSkill ; rdfs:label \"저작권 준수 및 출처 표기하기\"@ko .\nlil:Skill_SelectBook a lil:ProcessSkill ; rdfs:label \"적합한 도서 선별하기\"@ko .\nlil:Skill_RecordReading a lil:ProcessSkill ; rdfs:label \"독서 과정 기록하기\"@ko .\nlil:Skill_ReflectLearning a lil:ProcessSkill ; rdfs:label \"탐구 과정 및 배움 성찰하기\"@ko .\n\nlil:Value_Curiosity a lil:ValueAttitude ; rdfs:label \"지적 호기심과 질문하는 태도\"@ko .\nlil:Value_OpenMind a lil:ValueAttitude ; rdfs:label \"다양한 정보와 관점을 대하는 열린 태도\"@ko .\nlil:Value_CriticalAttitude a lil:ValueAttitude ; rdfs:label \"정보를 비판적으로 수용하는 태도\"@ko .\nlil:Value_Ethics a lil:ValueAttitude ; rdfs:label \"지적 재산 및 타인의 저작권을 존중하는 태도\"@ko .\nlil:Value_Responsibility a lil:ValueAttitude ; rdfs:label \"책임감 있는 정보 생산과 공유 태도\"@ko .\nlil:Value_ReadingAppreciation a lil:ValueAttitude ; rdfs:label \"독서를 자발적으로 즐기고 향유하는 태도\"@ko .\nlil:Value_Collaboration a lil:ValueAttitude ; rdfs:label \"지식 공유와 협력적 배움의 가치를 인정하는 태도\"@ko .\n\n# =================================================================\n# 6. 초등학교 성취기준(전수) 인스턴스\n# =================================================================\n\n# -----------------------------------------------------------------\n# 초등학교 1~2학년군 성취기준\n# -----------------------------------------------------------------\nlil:Std_2도정01_01 a lil:AchievementStandard ;\n    lil:standardCode \"[2도정01-01]\" ;\n    rdfs:label \"학교도서관의 위치와 기본 이용 규칙을 알고 바르게 이용한다.\"@ko ;\n    lil:standardDescription \"학교도서관의 시설, 공간 구성, 자료 대출·반납 방법 및 도서관 예절을 익혀 바르게 실천한다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_1_2 .\n\nlil:Std_2도정02_01 a lil:AchievementStandard ;\n    lil:standardCode \"[2도정02-01]\" ;\n    rdfs:label \"그림책과 인쇄 매체의 표지, 그림, 글을 살펴보며 궁금한 점을 찾는다.\"@ko ;\n    lil:standardDescription \"도서 자료의 시각적 요소와 텍스트를 관찰하여 탐색적 호기심을 갖고 질문을 생성한다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_1_2 .\n\nlil:Std_2도정04_01 a lil:AchievementStandard ;\n    lil:standardCode \"[2도정04-01]\" ;\n    rdfs:label \"다양한 이야기책을 즐겨 읽고 느낌과 생각을 그림이나 말로 표현한다.\"@ko ;\n    lil:standardDescription \"도서관에 비치된 그림책과 동화책을 읽고 감상을 창의적으로 표현하며 책 읽는 즐거움을 느낀다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_1_2 .\n\n# -----------------------------------------------------------------\n# 초등학교 3~4학년군 성취기준\n# -----------------------------------------------------------------\nlil:Std_4도정01_01 a lil:AchievementStandard ;\n    lil:standardCode \"[4도정01-01]\" ;\n    rdfs:label \"궁금한 문제를 해결하기 위해 어떤 정보가 필요한지 파악하고 탐구 질문을 만든다.\"@ko ;\n    lil:standardDescription \"해결하고자 하는 문제 상황에서 필요한 정보의 종류를 규명하고 구체적인 질문으로 구체화한다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_3_4 .\n\nlil:Std_4도정02_01 a lil:AchievementStandard ;\n    lil:standardCode \"[4도정02-01]\" ;\n    rdfs:label \"한국십진분류표(KDC)의 10가지 주제 분류와 책등 번호를 알고 서가에서 원하는 책을 찾는다.\"@ko ;\n    lil:standardDescription \"도서관의 주제별 분류(000~900)와 책등 분류번호를 이해하고 서가에서 알맞은 책을 찾아본다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_3_4 .\n\nlil:Std_4도정02_02 a lil:AchievementStandard ;\n    lil:standardCode \"[4도정02-02]\" ;\n    rdfs:label \"핵심 낱말과 책의 차례·찾아보기를 활용하여 필요한 내용을 스스로 찾는다.\"@ko ;\n    lil:standardDescription \"탐구 질문에서 핵심 낱말을 뽑고 책의 차례·찾아보기·어린이 백과에서 필요한 정보를 찾아낸다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_3_4 .\n\nlil:Std_4도정03_01 a lil:AchievementStandard ;\n    lil:standardCode \"[4도정03-01]\" ;\n    rdfs:label \"수집한 자료에서 사실과 의견을 구분하고, 질문에 알맞은 핵심 내용을 활동지에 정리한다.\"@ko ;\n    lil:standardDescription \"자료 속의 객관적 사실과 주관적 의견을 구별하며, 탐구 과제에 부합하는 주요 정보를 선별해 요약한다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_3_4 .\n\nlil:Std_4도정03_02 a lil:AchievementStandard ;\n    lil:standardCode \"[4도정03-02]\" ;\n    rdfs:label \"자료를 인용할 때 지켜야 할 저작권 규칙을 알고, 자료의 출처(저자, 책 제목)를 바르게 적는다.\"@ko ;\n    lil:standardDescription \"타인의 저작물을 무단으로 복제하거나 표절하지 않으며, 인용한 자료의 기본 출처 정보를 명시한다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_3_4 .\n\nlil:Std_4도정04_01 a lil:AchievementStandard ;\n    lil:standardCode \"[4도정04-01]\" ;\n    rdfs:label \"주제별 논픽션 도서와 문학 도서를 균형 있게 읽고 독서 통장이나 독서 기록판에 기록한다.\"@ko ;\n    lil:standardDescription \"교과 연계 지식 정보 도서와 문학 작품을 균형 있게 선택해 읽고 지속적으로 독서 활동을 누가 기록한다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_3_4 .\n\n# -----------------------------------------------------------------\n# 초등학교 5~6학년군 성취기준\n# -----------------------------------------------------------------\nlil:Std_6도정01_01 a lil:AchievementStandard ;\n    lil:standardCode \"[6도정01-01]\" ;\n    rdfs:label \"교과 학습 과제나 실생활 문제 해결을 위한 구체적인 정보탐색 계획을 수립한다.\"@ko ;\n    lil:standardDescription \"과제의 목적과 성격을 분석하여 탐구 범위, 요구되는 정보의 형태, 탐색 일정 및 전략을 체계적으로 세운다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_5_6 .\n\nlil:Std_6도정02_01 a lil:AchievementStandard ;\n    lil:standardCode \"[6도정02-01]\" ;\n    rdfs:label \"도서관 책, 어린이 백과사전, 공공 기관 누리집 등 다양한 자료를 목적에 맞게 비교·선택한다.\"@ko ;\n    lil:standardDescription \"주제 도서, 백과사전, 어린이 신문, 공공 기관 누리집의 특징을 알고 탐구에 알맞은 자료를 고른다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_5_6 .\n\nlil:Std_6도정02_02 a lil:AchievementStandard ;\n    lil:standardCode \"[6도정02-02]\" ;\n    rdfs:label \"자료의 출처, 작성 시기, 사실 근거, 목적을 살펴보며 믿을 만한 정보인지 판단한다.\"@ko ;\n    lil:standardDescription \"과장되거나 잘못된 정보를 가려내기 위해 누가 언제 어떤 근거로 썼는지 꼼꼼히 확인한다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_5_6 .\n\nlil:Std_6도정03_01 a lil:AchievementStandard ;\n    lil:standardCode \"[6도정03-01]\" ;\n    rdfs:label \"여러 자료에서 찾은 정보를 비교표와 생각 그물망으로 정리하고 관계를 파악한다.\"@ko ;\n    lil:standardDescription \"여러 자료의 공통점과 차이점을 비교하고 벤다이어그램, 생각 그물망, 사슬 그리기로 정리한다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_5_6 .\n\nlil:Std_6도정03_02 a lil:AchievementStandard ;\n    lil:standardCode \"[6도정03-02]\" ;\n    rdfs:label \"정리한 정보를 바탕으로 자신의 생각을 담아 미니북, 포스터, 발표 자료 등으로 표현한다.\"@ko ;\n    lil:standardDescription \"탐구 결과를 바탕으로 듣는 친구들이 이해하기 쉬운 나만의 결과물을 만들어 공유한다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_5_6 .\n\nlil:Std_6도정03_03 a lil:AchievementStandard ;\n    lil:standardCode \"[6도정03-03]\" ;\n    rdfs:label \"저작권, 초상권, 개인정보 보호 규칙을 지키고 출처를 밝히며 책임감 있게 자료를 나눈다.\"@ko ;\n    lil:standardDescription \"다른 사람의 글이나 그림을 함부로 베끼지 않고 출처를 바르게 적으며 안전하게 소통한다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_5_6 .\n\nlil:Std_6도정04_01 a lil:AchievementStandard ;\n    lil:standardCode \"[6도정04-01]\" ;\n    rdfs:label \"자신의 관심에 맞는 책을 스스로 골라 깊이 읽고, 탐구 과정을 돌아보며 배움을 넓힌다.\"@ko ;\n    lil:standardDescription \"관심 분야의 책을 주도적으로 찾아 읽고, 정보를 찾고 정리한 과정을 스스로 돌아본다.\"@ko ;\n    lil:targetsGradeBand lil:GradeBand_5_6 .",
  "readstrategy.ttl": "@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix owl: <http://www.w3.org/2002/07/owl#> .\n@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .\n@prefix ex: <http://example.org/reading#> .\n@prefix is: <http://example.org/instruction-strategy#> .\n@prefix ci: <http://example.org/concept-inquiry/> .\n\n# =================================================================\n# [정리본 2026-12-01]\n# 다른 파일과 겹치는 전략은 이 파일에서 정의를 삭제하고, 정본 URI를 참조합니다.\n#   SQ3R              → is:Strat_SQ3R            (instruction_strategy.ttl)\n#   KWL               → ci:Strat_KWLS            (concept_inquiry.ttl)\n#   벤다이어그램       → ci:Strat_벤다이어그램     (concept_inquiry.ttl)\n#   생각 그물·의미지도 → ci:Strat_생각_그물망      (concept_inquiry.ttl)\n#   단어 분류하기       → ci:strat2_ConceptSorting (concept_inquiry.ttl)\n# [2026-12-07] 탐구 단계와 겹치는 독서전략 8개를 concept_inquiry.ttl 로 옮김\n#   (사진 속으로, 개념 정의 지도그리기, 앙케이트/질문표, 대조표, 피라미드 다이어그램,\n#    밑줄 긋기, 중심생각 수레바퀴, RAFT)\n# 파일 내부 중복:\n#   인물망            → ex:Strat_인물지도         (인물 관계 시각화로 같은 활동)\n# 2차 정리: 경계 어휘전략, A-QU-A, 문학지도, 의미자질 분석하기, 상호텍스트 전략,\n#          복식 기재 일지, 단어 유래 찾기 삭제 / 모든 전략에 ex:targetSchoolLevel(대상 학년군) 추가\n# 독서 전략 54개 → 40개 → 32개 (참조 전략 포함 시 독서기능별 연결은 유지)\n# =================================================================\n\n# Ontology Declaration\nex:ReadingStrategyOntology a owl:Ontology ;\n    rdfs:label \"독서기능, 독서전략, 독서과정 온톨로지\"@ko ;\n    rdfs:comment \"KNU 독서기능, 과정-기능 동사 및 해당 전략 매핑 데이터\"@ko .\n\n# Classes\nex:ReadingFunction a owl:Class ;\n    rdfs:label \"핵심기능\"@ko .\n\nex:ReadingVerb a owl:Class ;\n    rdfs:label \"과정-기능에 해당하는 동사\"@ko .\n\nex:ReadingStrategy a owl:Class ;\n    rdfs:label \"해당 전략(대표 예시)\"@ko .\n\n# Properties\nex:hasVerb a owl:ObjectProperty ;\n    rdfs:domain ex:ReadingFunction ;\n    rdfs:range ex:ReadingVerb ;\n    rdfs:label \"해당 동사를 가짐\"@ko .\n\nex:hasStrategy a owl:ObjectProperty ;\n    rdfs:domain ex:ReadingFunction ;\n    rdfs:range ex:ReadingStrategy ;\n    rdfs:label \"해당 전략을 가짐\"@ko .\n\nex:targetSchoolLevel a owl:DatatypeProperty ;\n    rdfs:domain ex:ReadingStrategy ;\n    rdfs:range xsd:string ;\n    rdfs:label \"대상 학년군\"@ko ;\n    rdfs:comment \"instruction_strategy.ttl 과 같은 값 체계: 저(1~2학년)·중(3~4학년)·고(5~6학년), 저·중, 중·고, 전학년\"@ko .\n\n# Instances & Relationships\n\n# 1. 이해\nex:Func_Understanding a ex:ReadingFunction ;\n    rdfs:label \"이해\"@ko ;\n    ex:hasVerb ex:Verb_이해하다, ex:Verb_파악하다, ex:Verb_설명하다, ex:Verb_의미를_연결하다, ex:Verb_해석하다 ;\n    ex:hasStrategy ex:Strat_단어의_나무, ex:Strat_낱말_접사_만들기, ex:Strat_손_그리기_활동, ex:Strat_감정표, ci:Strat_개념_정의_지도그리기, ex:Strat_LEAD_어휘연습, ci:Strat_밑줄_긋기, ex:Strat_빈칸_메우기, ci:Strat_중심생각_수레바퀴, ex:Strat_수학책을_읽는_열쇠 .\n\n# 2. 탐색\nex:Func_Exploration a ex:ReadingFunction ;\n    rdfs:label \"탐색\"@ko ;\n    ex:hasVerb ex:Verb_살펴보다, ex:Verb_훑어보다, ex:Verb_질문하다, ex:Verb_조사하다, ex:Verb_예상하다, ex:Verb_찾아보다 ;\n    ex:hasStrategy is:Strat_SQ3R, ex:Strat_과학책_훑어보기, ex:Strat_미리보기, ci:Strat_앙케이트_질문표, ci:Strat_밑줄_긋기, ex:Strat_질문의_답은_어디에_QAR, ci:Strat_KWLS .\n\n# 3. 추론\nex:Func_Inference a ex:ReadingFunction ;\n    rdfs:label \"추론\"@ko ;\n    ex:hasVerb ex:Verb_추리하다, ex:Verb_유추하다, ex:Verb_근거를_찾다, ex:Verb_맥락을_파악하다, ex:Verb_숨은_의미를_발견하다 ;\n    ex:hasStrategy ex:Strat_질문의_답은_어디에_QAR, ex:Strat_정교한_질문, ex:Strat_실마리_낱말로_유추하기, ex:Strat_빈칸_메우기, ex:Strat_예측_안내하기 .\n\n# 4. 예측\nex:Func_Prediction a ex:ReadingFunction ;\n    rdfs:label \"예측\"@ko ;\n    ex:hasVerb ex:Verb_예상하다, ex:Verb_가정하다, ex:Verb_전망하다, ex:Verb_추측하다, ex:Verb_미리_생각하다 ;\n    ex:hasStrategy ex:Strat_어휘_예상하기, ex:Strat_예측_안내하기, ci:Strat_사진_속으로, ex:Strat_상상_속으로, ci:Strat_KWLS, ex:Strat_실마리_낱말로_유추하기, ex:Strat_미리보기 .\n\n# 5. 비교\nex:Func_Comparison a ex:ReadingFunction ;\n    rdfs:label \"비교\"@ko ;\n    ex:hasVerb ex:Verb_비교하다, ex:Verb_공통점을_찾다, ex:Verb_유사성을_분석하다, ex:Verb_연결하다 ;\n    ex:hasStrategy ci:Strat_벤다이어그램, ci:Strat_대조표, ex:Strat_대립_척도표 .\n\n# 6. 대조\nex:Func_Contrast a ex:ReadingFunction ;\n    rdfs:label \"대조\"@ko ;\n    ex:hasVerb ex:Verb_대비하다, ex:Verb_차이점을_찾다, ex:Verb_구별하다, ex:Verb_구분하다 ;\n    ex:hasStrategy ci:Strat_대조표, ci:Strat_벤다이어그램, ex:Strat_대립_척도표 .\n\n# 7. 분류\nex:Func_Classification a ex:ReadingFunction ;\n    rdfs:label \"분류\"@ko ;\n    ex:hasVerb ex:Verb_나누다, ex:Verb_범주화하다, ex:Verb_묶다, ex:Verb_유형화하다, ex:Verb_체계화하다 ;\n    ex:hasStrategy ci:strat2_ConceptSorting, ci:Strat_피라미드_다이어그램, ex:Strat_닿소리표_그리기, ex:Strat_낱말_접사_만들기 .\n\n# 8. 관계화\nex:Func_Relation a ex:ReadingFunction ;\n    rdfs:label \"관계화\"@ko ;\n    ex:hasVerb ex:Verb_연결하다, ex:Verb_관련짓다, ex:Verb_구조화하다, ex:Verb_흐름을_파악하다, ex:Verb_맥락화하다 ;\n    ex:hasStrategy ex:Strat_역사의_흐름_파악하기, ex:Strat_플롯_조직표, ex:Strat_이야기_지도_그리기, ex:Strat_의미_구조도_그리기, ex:Strat_인물지도, ci:Strat_생각_그물망 .\n\n# 9. 분석\nex:Func_Analysis a ex:ReadingFunction ;\n    rdfs:label \"분석\"@ko ;\n    ex:hasVerb ex:Verb_분석하다, ex:Verb_분해하다, ex:Verb_구조를_파악하다, ex:Verb_원인을_찾다, ex:Verb_검토하다 ;\n    ex:hasStrategy ex:Strat_글_구조_전략, ex:Strat_오류_찾기, ex:Strat_인물지도, ex:Strat_수학책을_읽는_열쇠 .\n\n# 10. 종합\nex:Func_Synthesis a ex:ReadingFunction ;\n    rdfs:label \"종합\"@ko ;\n    ex:hasVerb ex:Verb_종합하다, ex:Verb_통합하다, ex:Verb_요약하다, ex:Verb_재구성하다, ex:Verb_핵심화하다 ;\n    ex:hasStrategy ex:Strat_요약하기, ex:Strat_자석_요약하기, ci:Strat_생각_그물망, ci:Strat_중심생각_수레바퀴, ci:Strat_피라미드_다이어그램 .\n\n# 11. 평가\nex:Func_Evaluation a ex:ReadingFunction ;\n    rdfs:label \"평가\"@ko ;\n    ex:hasVerb ex:Verb_판단하다, ex:Verb_비판하다, ex:Verb_검증하다, ex:Verb_근거를_따지다, ex:Verb_가치화하다 ;\n    ex:hasStrategy ex:Strat_오류_찾기, ex:Strat_참_거짓_가리기, ex:Strat_대립_척도표 .\n\n# 12. 적용\nex:Func_Application a ex:ReadingFunction ;\n    rdfs:label \"적용\"@ko ;\n    ex:hasVerb ex:Verb_활용하다, ex:Verb_적용하다, ex:Verb_실행하다, ex:Verb_실천하다, ex:Verb_전이하다 ;\n    ex:hasStrategy ci:Strat_RAFT, ex:Strat_수학책을_읽는_열쇠, ex:Strat_LEAD_어휘연습, ex:Strat_인물_따라하기 .\n\n# 13. 창안\nex:Func_Creation a ex:ReadingFunction ;\n    rdfs:label \"창안\"@ko ;\n    ex:hasVerb ex:Verb_창조하다, ex:Verb_상상하다, ex:Verb_구안하다, ex:Verb_발명하다, ex:Verb_생성하다 ;\n    ex:hasStrategy ex:Strat_브레인스토밍, ex:Strat_가능한_문장_만들기, ex:Strat_상상_속으로, ci:Strat_RAFT, ci:Strat_사진_속으로 .\n\n# 14. 표현\nex:Func_Expression a ex:ReadingFunction ;\n    rdfs:label \"표현\"@ko ;\n    ex:hasVerb ex:Verb_표현하다, ex:Verb_말하다, ex:Verb_서술하다, ex:Verb_재현하다, ex:Verb_발표하다 ;\n    ex:hasStrategy ex:Strat_다시_이야기하기, ex:Strat_인물_인용하기, ex:Strat_인물_따라하기, ci:Strat_RAFT, ex:Strat_손_그리기_활동 .\n\n# 15. 조절(메타인지)\nex:Func_Regulation a ex:ReadingFunction ;\n    rdfs:label \"조절(메타인지)\"@ko ;\n    ex:hasVerb ex:Verb_점검하다, ex:Verb_반성하다, ex:Verb_계획하다, ex:Verb_조정하다, ex:Verb_성찰하다 ;\n    ex:hasStrategy ci:Strat_KWLS, is:Strat_SQ3R, ex:Strat_정교한_질문 .\n\n\n# Verbs Definitions (RDF Types)\nex:Verb_이해하다 a ex:ReadingVerb ; rdfs:label \"이해하다\"@ko .\nex:Verb_파악하다 a ex:ReadingVerb ; rdfs:label \"파악하다\"@ko .\nex:Verb_설명하다 a ex:ReadingVerb ; rdfs:label \"설명하다\"@ko .\nex:Verb_의미를_연결하다 a ex:ReadingVerb ; rdfs:label \"의미를 연결하다\"@ko .\nex:Verb_해석하다 a ex:ReadingVerb ; rdfs:label \"해석하다\"@ko .\nex:Verb_살펴보다 a ex:ReadingVerb ; rdfs:label \"살펴보다\"@ko .\nex:Verb_훑어보다 a ex:ReadingVerb ; rdfs:label \"훑어보다\"@ko .\nex:Verb_질문하다 a ex:ReadingVerb ; rdfs:label \"질문하다\"@ko .\nex:Verb_조사하다 a ex:ReadingVerb ; rdfs:label \"조사하다\"@ko .\nex:Verb_예상하다 a ex:ReadingVerb ; rdfs:label \"예상하다\"@ko .\nex:Verb_찾아보다 a ex:ReadingVerb ; rdfs:label \"찾아보다\"@ko .\nex:Verb_추리하다 a ex:ReadingVerb ; rdfs:label \"추리하다\"@ko .\nex:Verb_유추하다 a ex:ReadingVerb ; rdfs:label \"유추하다\"@ko .\nex:Verb_근거를_찾다 a ex:ReadingVerb ; rdfs:label \"근거를 찾다\"@ko .\nex:Verb_맥락을_파악하다 a ex:ReadingVerb ; rdfs:label \"맥락을 파악하다\"@ko .\nex:Verb_숨은_의미를_발견하다 a ex:ReadingVerb ; rdfs:label \"숨은 의미를 발견하다\"@ko .\nex:Verb_가정하다 a ex:ReadingVerb ; rdfs:label \"가정하다\"@ko .\nex:Verb_전망하다 a ex:ReadingVerb ; rdfs:label \"전망하다\"@ko .\nex:Verb_추측하다 a ex:ReadingVerb ; rdfs:label \"추측하다\"@ko .\nex:Verb_미리_생각하다 a ex:ReadingVerb ; rdfs:label \"미리 생각하다\"@ko .\nex:Verb_비교하다 a ex:ReadingVerb ; rdfs:label \"비교하다\"@ko .\nex:Verb_공통점을_찾다 a ex:ReadingVerb ; rdfs:label \"공통점을 찾다\"@ko .\nex:Verb_유사성을_분석하다 a ex:ReadingVerb ; rdfs:label \"유사성을 분석하다\"@ko .\nex:Verb_연결하다 a ex:ReadingVerb ; rdfs:label \"연결하다\"@ko .\nex:Verb_대비하다 a ex:ReadingVerb ; rdfs:label \"대비하다\"@ko .\nex:Verb_차이점을_찾다 a ex:ReadingVerb ; rdfs:label \"차이점을 찾다\"@ko .\nex:Verb_구별하다 a ex:ReadingVerb ; rdfs:label \"구별하다\"@ko .\nex:Verb_구분하다 a ex:ReadingVerb ; rdfs:label \"구분하다\"@ko .\nex:Verb_나누다 a ex:ReadingVerb ; rdfs:label \"나누다\"@ko .\nex:Verb_범주화하다 a ex:ReadingVerb ; rdfs:label \"범주화하다\"@ko .\nex:Verb_묶다 a ex:ReadingVerb ; rdfs:label \"묶다\"@ko .\nex:Verb_유형화하다 a ex:ReadingVerb ; rdfs:label \"유형화하다\"@ko .\nex:Verb_체계화하다 a ex:ReadingVerb ; rdfs:label \"체계화하다\"@ko .\nex:Verb_관련짓다 a ex:ReadingVerb ; rdfs:label \"관련짓다\"@ko .\nex:Verb_구조화하다 a ex:ReadingVerb ; rdfs:label \"구조화하다\"@ko .\nex:Verb_흐름을_파악하다 a ex:ReadingVerb ; rdfs:label \"흐름을 파악하다\"@ko .\nex:Verb_맥락화하다 a ex:ReadingVerb ; rdfs:label \"맥락화하다\"@ko .\nex:Verb_분석하다 a ex:ReadingVerb ; rdfs:label \"분석하다\"@ko .\nex:Verb_분해하다 a ex:ReadingVerb ; rdfs:label \"분해하다\"@ko .\nex:Verb_구조를_파악하다 a ex:ReadingVerb ; rdfs:label \"구조를 파악하다\"@ko .\nex:Verb_원인을_찾다 a ex:ReadingVerb ; rdfs:label \"원인을 찾다\"@ko .\nex:Verb_검토하다 a ex:ReadingVerb ; rdfs:label \"검토하다\"@ko .\nex:Verb_종합하다 a ex:ReadingVerb ; rdfs:label \"종합하다\"@ko .\nex:Verb_통합하다 a ex:ReadingVerb ; rdfs:label \"통합하다\"@ko .\nex:Verb_요약하다 a ex:ReadingVerb ; rdfs:label \"요약하다\"@ko .\nex:Verb_재구성하다 a ex:ReadingVerb ; rdfs:label \"재구성하다\"@ko .\nex:Verb_핵심화하다 a ex:ReadingVerb ; rdfs:label \"핵심화하다\"@ko .\nex:Verb_판단하다 a ex:ReadingVerb ; rdfs:label \"판단하다\"@ko .\nex:Verb_비판하다 a ex:ReadingVerb ; rdfs:label \"비판하다\"@ko .\nex:Verb_검증하다 a ex:ReadingVerb ; rdfs:label \"검증하다\"@ko .\nex:Verb_근거를_따지다 a ex:ReadingVerb ; rdfs:label \"근거를 따지다\"@ko .\nex:Verb_가치화하다 a ex:ReadingVerb ; rdfs:label \"가치화하다\"@ko .\nex:Verb_활용하다 a ex:ReadingVerb ; rdfs:label \"활용하다\"@ko .\nex:Verb_적용하다 a ex:ReadingVerb ; rdfs:label \"적용하다\"@ko .\nex:Verb_실행하다 a ex:ReadingVerb ; rdfs:label \"실행하다\"@ko .\nex:Verb_실천하다 a ex:ReadingVerb ; rdfs:label \"실천하다\"@ko .\nex:Verb_전이하다 a ex:ReadingVerb ; rdfs:label \"전이하다\"@ko .\nex:Verb_창조하다 a ex:ReadingVerb ; rdfs:label \"창조하다\"@ko .\nex:Verb_상상하다 a ex:ReadingVerb ; rdfs:label \"상상하다\"@ko .\nex:Verb_구안하다 a ex:ReadingVerb ; rdfs:label \"구안하다\"@ko .\nex:Verb_발명하다 a ex:ReadingVerb ; rdfs:label \"발명하다\"@ko .\nex:Verb_생성하다 a ex:ReadingVerb ; rdfs:label \"생성하다\"@ko .\nex:Verb_표현하다 a ex:ReadingVerb ; rdfs:label \"표현하다\"@ko .\nex:Verb_말하다 a ex:ReadingVerb ; rdfs:label \"말하다\"@ko .\nex:Verb_서술하다 a ex:ReadingVerb ; rdfs:label \"서술하다\"@ko .\nex:Verb_재현하다 a ex:ReadingVerb ; rdfs:label \"재현하다\"@ko .\nex:Verb_발표하다 a ex:ReadingVerb ; rdfs:label \"발표하다\"@ko .\nex:Verb_점검하다 a ex:ReadingVerb ; rdfs:label \"점검하다\"@ko .\nex:Verb_반성하다 a ex:ReadingVerb ; rdfs:label \"반성하다\"@ko .\nex:Verb_계획하다 a ex:ReadingVerb ; rdfs:label \"계획하다\"@ko .\nex:Verb_조정하다 a ex:ReadingVerb ; rdfs:label \"조정하다\"@ko .\nex:Verb_성찰하다 a ex:ReadingVerb ; rdfs:label \"성찰하다\"@ko .\n\n# Strategy Definitions (RDF Types)\n# ※ 학년 표기: 저(1~2)·중(3~4)·고(5~6). 참조 전략의 학년은 해당 파일(is:, ci:)에 있음\n# ※ 상단 주석의 전략은 다른 파일의 정본 URI로 통합되어 여기서 정의하지 않음\nex:Strat_단어의_나무 a ex:ReadingStrategy ; rdfs:label \"단어의 나무\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .\nex:Strat_낱말_접사_만들기 a ex:ReadingStrategy ; rdfs:label \"낱말 접사 만들기\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .\nex:Strat_손_그리기_활동 a ex:ReadingStrategy ; rdfs:label \"손 그리기 활동\"@ko ;\n    ex:targetSchoolLevel \"저·중\"@ko .\nex:Strat_감정표 a ex:ReadingStrategy ; rdfs:label \"감정표\"@ko ;\n    ex:targetSchoolLevel \"전학년\"@ko .\nex:Strat_LEAD_어휘연습 a ex:ReadingStrategy ; rdfs:label \"LEAD 어휘연습\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .\nex:Strat_빈칸_메우기 a ex:ReadingStrategy ; rdfs:label \"빈칸 메우기\"@ko ;\n    ex:targetSchoolLevel \"전학년\"@ko .\nex:Strat_수학책을_읽는_열쇠 a ex:ReadingStrategy ; rdfs:label \"수학책을 읽는 열쇠\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .\nex:Strat_과학책_훑어보기 a ex:ReadingStrategy ; rdfs:label \"과학책 훑어보기\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .\nex:Strat_미리보기 a ex:ReadingStrategy ; rdfs:label \"미리보기\"@ko ;\n    ex:targetSchoolLevel \"전학년\"@ko .\nex:Strat_질문의_답은_어디에_QAR a ex:ReadingStrategy ; rdfs:label \"질문의 답은 어디에(QAR)\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .\nex:Strat_정교한_질문 a ex:ReadingStrategy ; rdfs:label \"정교한 질문\"@ko ;\n    ex:targetSchoolLevel \"고\"@ko .\nex:Strat_실마리_낱말로_유추하기 a ex:ReadingStrategy ; rdfs:label \"실마리 낱말로 유추하기\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .\nex:Strat_예측_안내하기 a ex:ReadingStrategy ; rdfs:label \"예측 안내하기\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .\nex:Strat_어휘_예상하기 a ex:ReadingStrategy ; rdfs:label \"어휘 예상하기\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .\nex:Strat_상상_속으로 a ex:ReadingStrategy ; rdfs:label \"상상 속으로\"@ko ;\n    ex:targetSchoolLevel \"전학년\"@ko .\nex:Strat_대립_척도표 a ex:ReadingStrategy ; rdfs:label \"대립 척도표\"@ko ;\n    ex:targetSchoolLevel \"고\"@ko .\nex:Strat_닿소리표_그리기 a ex:ReadingStrategy ; rdfs:label \"닿소리표 그리기\"@ko ;\n    ex:targetSchoolLevel \"저\"@ko .\nex:Strat_역사의_흐름_파악하기 a ex:ReadingStrategy ; rdfs:label \"역사의 흐름 파악하기\"@ko ;\n    ex:targetSchoolLevel \"고\"@ko .\nex:Strat_플롯_조직표 a ex:ReadingStrategy ; rdfs:label \"플롯 조직표\"@ko ;\n    ex:targetSchoolLevel \"고\"@ko .\nex:Strat_이야기_지도_그리기 a ex:ReadingStrategy ; rdfs:label \"이야기 지도 그리기\"@ko ;\n    ex:targetSchoolLevel \"저·중\"@ko .\nex:Strat_의미_구조도_그리기 a ex:ReadingStrategy ; rdfs:label \"의미 구조도 그리기\"@ko ;\n    ex:targetSchoolLevel \"고\"@ko .\nex:Strat_글_구조_전략 a ex:ReadingStrategy ; rdfs:label \"글 구조 전략\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .\nex:Strat_오류_찾기 a ex:ReadingStrategy ; rdfs:label \"오류 찾기\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .\nex:Strat_인물지도 a ex:ReadingStrategy ; rdfs:label \"인물지도\"@ko ;\n    rdfs:comment \"인물의 특징과 인물 간 관계를 그림으로 나타내는 전략(기존 '인물망' 통합)\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .\nex:Strat_요약하기 a ex:ReadingStrategy ; rdfs:label \"요약하기\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .\nex:Strat_자석_요약하기 a ex:ReadingStrategy ; rdfs:label \"자석 요약하기\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .\nex:Strat_참_거짓_가리기 a ex:ReadingStrategy ; rdfs:label \"참/거짓 가리기\"@ko ;\n    ex:targetSchoolLevel \"전학년\"@ko .\nex:Strat_인물_따라하기 a ex:ReadingStrategy ; rdfs:label \"인물 따라하기\"@ko ;\n    ex:targetSchoolLevel \"저·중\"@ko .\nex:Strat_브레인스토밍 a ex:ReadingStrategy ; rdfs:label \"브레인스토밍\"@ko ;\n    ex:targetSchoolLevel \"전학년\"@ko .\nex:Strat_가능한_문장_만들기 a ex:ReadingStrategy ; rdfs:label \"가능한 문장 만들기\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .\nex:Strat_다시_이야기하기 a ex:ReadingStrategy ; rdfs:label \"다시 이야기하기\"@ko ;\n    ex:targetSchoolLevel \"저·중\"@ko .\nex:Strat_인물_인용하기 a ex:ReadingStrategy ; rdfs:label \"인물 인용하기\"@ko ;\n    ex:targetSchoolLevel \"중·고\"@ko .",
  "과학과.ttl": "@prefix ex:   <https://example.org/curriculum/science#> .\n@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix owl:  <http://www.w3.org/2002/07/owl#> .\n@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .\n@prefix dc:   <http://purl.org/dc/elements/1.1/> .\n\nex:ScienceCurriculum a owl:Ontology ;\n    dc:title \"2022 개정 초등학교 과학과 교육과정 구조화\"@ko ;\n    dc:description \"2022 개정 초등학교 과학과 영역, 핵심 아이디어, 내용 범주 및 교과 역량을 표현한 온톨로지\"@ko .\n\n# --- RDFS: 클래스 정의 ---\nex:Curriculum a owl:Class ; rdfs:label \"교육과정\"@ko .\nex:Subject a owl:Class ; rdfs:subClassOf ex:Curriculum ; rdfs:label \"교과\"@ko .\nex:LearningArea a owl:Class ; rdfs:label \"내용 영역\"@ko .\nex:CoreIdea a owl:Class ; rdfs:label \"핵심 아이디어\"@ko .\nex:ContentElement a owl:Class ; rdfs:label \"내용 요소\"@ko .\nex:Competency a owl:Class ; rdfs:label \"역량\"@ko .\nex:ProcessSkill a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"과정·기능\"@ko .\nex:ValueAttitude a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"가치·태도\"@ko .\nex:KnowledgeUnderstanding a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"지식·이해\"@ko .\n\n# --- 속성 정의 (Object & Datatype Properties) ---\nex:hasArea a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:LearningArea ; rdfs:label \"포함 영역\"@ko .\nex:hasCoreIdea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:CoreIdea ; rdfs:label \"핵심 아이디어\"@ko .\nex:hasContentElement a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:ContentElement ; rdfs:label \"내용 요소\"@ko .\nex:developsCompetency a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:Competency ; rdfs:label \"함양 역량\"@ko .\nex:relatedToArea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:LearningArea ; rdfs:label \"관련 영역\"@ko .\nex:gradeBand a owl:DatatypeProperty ;\n    rdfs:domain ex:ContentElement ; rdfs:range xsd:string ; rdfs:label \"학년군\"@ko .\nex:description a owl:DatatypeProperty ;\n    rdfs:range xsd:string ; rdfs:label \"설명\"@ko .\n\n# --- OWL: 제약 및 공리 ---\nex:LearningArea owl:disjointWith ex:CoreIdea, ex:ContentElement, ex:Competency .\nex:CoreIdea owl:disjointWith ex:ContentElement, ex:Competency .\nex:KnowledgeUnderstanding owl:disjointWith ex:ProcessSkill, ex:ValueAttitude .\nex:ProcessSkill owl:disjointWith ex:ValueAttitude .\n\n# --- RDF: 교과 개체 ---\nex:Science a ex:Subject ;\n    rdfs:label \"과학\"@ko ;\n    ex:description \"자연 현상에 대한 호기심을 바탕으로 과학적 소양을 기르고 탐구 능력을 함양하는 교과\"@ko ;\n    ex:hasArea ex:MovementEnergy, ex:MatterMatterChange, ex:LifeEcosystem, ex:EarthSpace, ex:ScienceSociety .\n\n# --- 교과 역량 인스턴스 ---\nex:Comp_1 a ex:Competency ;\n    rdfs:label \"과학적 사고력\"@ko ;\n    ex:description \"과학적 지식과 증거를 바탕으로 논리적이고 합리적으로 사고하는 역량\"@ko .\nex:Science ex:developsCompetency ex:Comp_1 .\nex:Comp_2 a ex:Competency ;\n    rdfs:label \"과학적 탐구 능력\"@ko ;\n    ex:description \"자연 현상에 대해 문제를 제기하고 가설을 검증하며 실험을 수행하는 역량\"@ko .\nex:Science ex:developsCompetency ex:Comp_2 .\nex:Comp_3 a ex:Competency ;\n    rdfs:label \"과학적 문제 해결력\"@ko ;\n    ex:description \"과학적 지식과 과학기술을 활용하여 실생활 문제를 창의적으로 해결하는 역량\"@ko .\nex:Science ex:developsCompetency ex:Comp_3 .\nex:Comp_4 a ex:Competency ;\n    rdfs:label \"과학적 의사소통 능력\"@ko ;\n    ex:description \"과학적 탐구 결과와 주장을 타당한 근거와 함께 표현하고 소통하는 역량\"@ko .\nex:Science ex:developsCompetency ex:Comp_4 .\nex:Comp_5 a ex:Competency ;\n    rdfs:label \"과학적 참여와 평생 학습 능력\"@ko ;\n    ex:description \"과학기술의 사회적 영향력을 이해하고 사회적 문제 해결에 참여하는 역량\"@ko .\nex:Science ex:developsCompetency ex:Comp_5 .\n\n# --- 내용 영역 및 핵심 아이디어, 내용 요소 ---\n# [영역] 운동과 에너지\nex:MovementEnergy a ex:LearningArea ;\n    rdfs:label \"운동과 에너지\"@ko .\nex:MovementEnergy_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"운동과 에너지 핵심 아이디어 1\"@ko ;\n    ex:description \"물체의 운동은 힘의 작용에 의해 변하며 위치와 속력으로 기술된다.\"@ko .\nex:MovementEnergy ex:hasCoreIdea ex:MovementEnergy_CoreIdea_1 .\nex:MovementEnergy_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"물체의 무게와 힘\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MovementEnergy ex:hasContentElement ex:MovementEnergy_Elem_1_1 .\nex:MovementEnergy_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"속력과 운동\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MovementEnergy ex:hasContentElement ex:MovementEnergy_Elem_1_2 .\nex:MovementEnergy_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"도구와 기계\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MovementEnergy ex:hasContentElement ex:MovementEnergy_Elem_1_3 .\nex:MovementEnergy_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"운동과 에너지 핵심 아이디어 2\"@ko ;\n    ex:description \"빛, 소리, 열, 전기는 에너지의 형태로서 다양한 현상을 일으키고 변환된다.\"@ko .\nex:MovementEnergy ex:hasCoreIdea ex:MovementEnergy_CoreIdea_2 .\nex:MovementEnergy_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"빛의 굴절과 반사\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MovementEnergy ex:hasContentElement ex:MovementEnergy_Elem_2_1 .\nex:MovementEnergy_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"소리의 성질\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MovementEnergy ex:hasContentElement ex:MovementEnergy_Elem_2_2 .\nex:MovementEnergy_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"온도와 열의 이동\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MovementEnergy ex:hasContentElement ex:MovementEnergy_Elem_2_3 .\nex:MovementEnergy_Elem_2_4 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"전기 회로\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MovementEnergy ex:hasContentElement ex:MovementEnergy_Elem_2_4 .\nex:MovementEnergy_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"실험 기구 조작하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MovementEnergy ex:hasContentElement ex:MovementEnergy_Skill_1 .\nex:MovementEnergy_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"힘과 운동 측정하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MovementEnergy ex:hasContentElement ex:MovementEnergy_Skill_2 .\nex:MovementEnergy_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"변인 통제 실험 수행하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MovementEnergy ex:hasContentElement ex:MovementEnergy_Skill_3 .\n\n# [영역] 물질\nex:MatterMatterChange a ex:LearningArea ;\n    rdfs:label \"물질\"@ko .\nex:MatterMatterChange_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"물질 핵심 아이디어 1\"@ko ;\n    ex:description \"물질은 고유한 성질을 가지며 고체, 액체, 기체의 상태로 존재한다.\"@ko .\nex:MatterMatterChange ex:hasCoreIdea ex:MatterMatterChange_CoreIdea_1 .\nex:MatterMatterChange_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"물질의 성질\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MatterMatterChange ex:hasContentElement ex:MatterMatterChange_Elem_1_1 .\nex:MatterMatterChange_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"물질의 상태 변화\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MatterMatterChange ex:hasContentElement ex:MatterMatterChange_Elem_1_2 .\nex:MatterMatterChange_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"기체의 부피와 압력\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MatterMatterChange ex:hasContentElement ex:MatterMatterChange_Elem_1_3 .\nex:MatterMatterChange_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"물질 핵심 아이디어 2\"@ko ;\n    ex:description \"물질의 혼합과 분리는 물질의 성질 차이를 이용하며, 화학 반응을 통해 새로운 물질이 생성된다.\"@ko .\nex:MatterMatterChange ex:hasCoreIdea ex:MatterMatterChange_CoreIdea_2 .\nex:MatterMatterChange_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"혼합물의 분리\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MatterMatterChange ex:hasContentElement ex:MatterMatterChange_Elem_2_1 .\nex:MatterMatterChange_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"용해와 용액\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MatterMatterChange ex:hasContentElement ex:MatterMatterChange_Elem_2_2 .\nex:MatterMatterChange_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"산과 염기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MatterMatterChange ex:hasContentElement ex:MatterMatterChange_Elem_2_3 .\nex:MatterMatterChange_Elem_2_4 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"연소와 소화\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MatterMatterChange ex:hasContentElement ex:MatterMatterChange_Elem_2_4 .\nex:MatterMatterChange_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"물질의 특성 관찰하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MatterMatterChange ex:hasContentElement ex:MatterMatterChange_Skill_1 .\nex:MatterMatterChange_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"혼합물 분리 실험하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MatterMatterChange ex:hasContentElement ex:MatterMatterChange_Skill_2 .\nex:MatterMatterChange_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"용액의 진하기 비교하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MatterMatterChange ex:hasContentElement ex:MatterMatterChange_Skill_3 .\n\n# [영역] 생명\nex:LifeEcosystem a ex:LearningArea ;\n    rdfs:label \"생명\"@ko .\nex:LifeEcosystem_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"생명 핵심 아이디어 1\"@ko ;\n    ex:description \"생물은 세포와 기관으로 구성되며 환경에 적응하며 살아간다.\"@ko .\nex:LifeEcosystem ex:hasCoreIdea ex:LifeEcosystem_CoreIdea_1 .\nex:LifeEcosystem_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"동물의 생활\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeEcosystem ex:hasContentElement ex:LifeEcosystem_Elem_1_1 .\nex:LifeEcosystem_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"식물의 구조와 기능\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeEcosystem ex:hasContentElement ex:LifeEcosystem_Elem_1_2 .\nex:LifeEcosystem_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"균류·세균·원생생물\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeEcosystem ex:hasContentElement ex:LifeEcosystem_Elem_1_3 .\nex:LifeEcosystem_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"생명 핵심 아이디어 2\"@ko ;\n    ex:description \"생태계는 생물과 환경의 상호작용으로 유지되며 생물 다양성은 보존되어야 한다.\"@ko .\nex:LifeEcosystem ex:hasCoreIdea ex:LifeEcosystem_CoreIdea_2 .\nex:LifeEcosystem_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"생물과 환경\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeEcosystem ex:hasContentElement ex:LifeEcosystem_Elem_2_1 .\nex:LifeEcosystem_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"먹이 그물\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeEcosystem ex:hasContentElement ex:LifeEcosystem_Elem_2_2 .\nex:LifeEcosystem_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"생태계 평형과 보전\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeEcosystem ex:hasContentElement ex:LifeEcosystem_Elem_2_3 .\nex:LifeEcosystem_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"현미경 관찰하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeEcosystem ex:hasContentElement ex:LifeEcosystem_Skill_1 .\nex:LifeEcosystem_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"생물의 한살이 기록하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeEcosystem ex:hasContentElement ex:LifeEcosystem_Skill_2 .\nex:LifeEcosystem_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"생태계 모형 설계하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeEcosystem ex:hasContentElement ex:LifeEcosystem_Skill_3 .\n\n# [영역] 지구와 우주\nex:EarthSpace a ex:LearningArea ;\n    rdfs:label \"지구와 우주\"@ko .\nex:EarthSpace_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"지구와 우주 핵심 아이디어 1\"@ko ;\n    ex:description \"지구는 지표, 대기, 해양으로 이루어져 있으며 끊임없이 변화한다.\"@ko .\nex:EarthSpace ex:hasCoreIdea ex:EarthSpace_CoreIdea_1 .\nex:EarthSpace_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"지층과 화석\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EarthSpace ex:hasContentElement ex:EarthSpace_Elem_1_1 .\nex:EarthSpace_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"화산과 지진\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EarthSpace ex:hasContentElement ex:EarthSpace_Elem_1_2 .\nex:EarthSpace_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"날씨와 계절의 변화\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EarthSpace ex:hasContentElement ex:EarthSpace_Elem_1_3 .\nex:EarthSpace_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"지구와 우주 핵심 아이디어 2\"@ko ;\n    ex:description \"지구와 달의 운동은 다양한 천체 현상을 만들어내며 태양계는 거대한 시스템을 이룬다.\"@ko .\nex:EarthSpace ex:hasCoreIdea ex:EarthSpace_CoreIdea_2 .\nex:EarthSpace_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"지구의 자전과 공전\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EarthSpace ex:hasContentElement ex:EarthSpace_Elem_2_1 .\nex:EarthSpace_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"달의 모양 변화\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EarthSpace ex:hasContentElement ex:EarthSpace_Elem_2_2 .\nex:EarthSpace_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"태양계의 행성 탐사\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EarthSpace ex:hasContentElement ex:EarthSpace_Elem_2_3 .\nex:EarthSpace_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"지층 모형 만들기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EarthSpace ex:hasContentElement ex:EarthSpace_Skill_1 .\nex:EarthSpace_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"날씨 관측 및 일기도 해석하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EarthSpace ex:hasContentElement ex:EarthSpace_Skill_2 .\nex:EarthSpace_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"천체 관측 및 모델링하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EarthSpace ex:hasContentElement ex:EarthSpace_Skill_3 .\n\n# [영역] 과학과 사회\nex:ScienceSociety a ex:LearningArea ;\n    rdfs:label \"과학과 사회\"@ko .\nex:ScienceSociety_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"과학과 사회 핵심 아이디어 1\"@ko ;\n    ex:description \"과학은 감염병, 기후변화, 자원과 에너지 같은 사회 문제를 이해하고 해결 방법을 찾는 데 기여한다.\"@ko .\nex:ScienceSociety ex:hasCoreIdea ex:ScienceSociety_CoreIdea_1 .\nex:ScienceSociety_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"감염병과 건강한 생활\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ScienceSociety ex:hasContentElement ex:ScienceSociety_Elem_1_1 .\nex:ScienceSociety_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"기후변화와 우리 생활\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ScienceSociety ex:hasContentElement ex:ScienceSociety_Elem_1_2 .\nex:ScienceSociety_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"자원과 에너지의 이용\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ScienceSociety ex:hasContentElement ex:ScienceSociety_Elem_1_3 .\nex:ScienceSociety_Elem_1_4 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"과학과 진로\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ScienceSociety ex:hasContentElement ex:ScienceSociety_Elem_1_4 .\nex:ScienceSociety_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"과학 관련 사회 문제 조사하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ScienceSociety ex:hasContentElement ex:ScienceSociety_Skill_1 .\nex:ScienceSociety_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"대응 방법 토의하고 실천하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ScienceSociety ex:hasContentElement ex:ScienceSociety_Skill_2 .\n",
  "국어과.ttl": "@prefix ex:   <https://example.org/curriculum/korean#> .\n@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix owl:  <http://www.w3.org/2002/07/owl#> .\n@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .\n@prefix dc:   <http://purl.org/dc/elements/1.1/> .\n\nex:KoreanCurriculum a owl:Ontology ;\n    dc:title \"2022 개정 초등학교 국어과 교육과정 구조화\"@ko ;\n    dc:description \"2022 개정 초등학교 국어과 영역, 핵심 아이디어, 내용 범주 및 교과 역량을 표현한 온톨로지\"@ko .\n\n# --- RDFS: 클래스 정의 ---\nex:Curriculum a owl:Class ; rdfs:label \"교육과정\"@ko .\nex:Subject a owl:Class ; rdfs:subClassOf ex:Curriculum ; rdfs:label \"교과\"@ko .\nex:LearningArea a owl:Class ; rdfs:label \"내용 영역\"@ko .\nex:CoreIdea a owl:Class ; rdfs:label \"핵심 아이디어\"@ko .\nex:ContentElement a owl:Class ; rdfs:label \"내용 요소\"@ko .\nex:Competency a owl:Class ; rdfs:label \"역량\"@ko .\nex:ProcessSkill a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"과정·기능\"@ko .\nex:ValueAttitude a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"가치·태도\"@ko .\nex:KnowledgeUnderstanding a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"지식·이해\"@ko .\n\n# --- 속성 정의 (Object & Datatype Properties) ---\nex:hasArea a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:LearningArea ; rdfs:label \"포함 영역\"@ko .\nex:hasCoreIdea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:CoreIdea ; rdfs:label \"핵심 아이디어\"@ko .\nex:hasContentElement a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:ContentElement ; rdfs:label \"내용 요소\"@ko .\nex:developsCompetency a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:Competency ; rdfs:label \"함양 역량\"@ko .\nex:relatedToArea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:LearningArea ; rdfs:label \"관련 영역\"@ko .\nex:gradeBand a owl:DatatypeProperty ;\n    rdfs:domain ex:ContentElement ; rdfs:range xsd:string ; rdfs:label \"학년군\"@ko .\nex:description a owl:DatatypeProperty ;\n    rdfs:range xsd:string ; rdfs:label \"설명\"@ko .\n\n# --- OWL: 제약 및 공리 ---\nex:LearningArea owl:disjointWith ex:CoreIdea, ex:ContentElement, ex:Competency .\nex:CoreIdea owl:disjointWith ex:ContentElement, ex:Competency .\nex:KnowledgeUnderstanding owl:disjointWith ex:ProcessSkill, ex:ValueAttitude .\nex:ProcessSkill owl:disjointWith ex:ValueAttitude .\n\n# --- RDF: 교과 개체 ---\nex:Korean a ex:Subject ;\n    rdfs:label \"국어\"@ko ;\n    ex:description \"국어로 이루어지는 다양한 담화와 글을 비판적이고 창의적으로 수용·생산하며 국어 발전에 기여하는 능력을 기르는 교과\"@ko ;\n    ex:hasArea ex:ListeningSpeaking, ex:Reading, ex:Writing, ex:GrammarLiteracy, ex:Literature, ex:Media .\n\n# --- 교과 역량 인스턴스 ---\nex:Comp_1 a ex:Competency ;\n    rdfs:label \"비판적·창의적 사고 역량\"@ko ;\n    ex:description \"다양한 상황이나 자료 등에서 적절하고 가치 있는 정보를 추출하고 비판적이고 창의적으로 판단·종합하는 역량\"@ko .\nex:Korean ex:developsCompetency ex:Comp_1 .\nex:Comp_2 a ex:Competency ;\n    rdfs:label \"디지털·미디어 역량\"@ko ;\n    ex:description \"다양한 디지털 매체를 활용하여 정보를 수집, 분석, 평가하고 매체 자료를 생산·소통하는 역량\"@ko .\nex:Korean ex:developsCompetency ex:Comp_2 .\nex:Comp_3 a ex:Competency ;\n    rdfs:label \"의사소통 역량\"@ko ;\n    ex:description \"음성언어, 문자언어, 매체 등을 통해 다른 사람과 원활하게 생각과 감정을 나누는 역량\"@ko .\nex:Korean ex:developsCompetency ex:Comp_3 .\nex:Comp_4 a ex:Competency ;\n    rdfs:label \"공동체·대인 관계 역량\"@ko ;\n    ex:description \"공동체 구성원으로서 배려와 협동의 태도를 지니고 소통하고 연대하는 역량\"@ko .\nex:Korean ex:developsCompetency ex:Comp_4 .\nex:Comp_5 a ex:Competency ;\n    rdfs:label \"문화 향유 역량\"@ko ;\n    ex:description \"국어 문학 및 언어문화를 향유하며 심미적 감수성을 계발하고 자아를 형성하는 역량\"@ko .\nex:Korean ex:developsCompetency ex:Comp_5 .\nex:Comp_6 a ex:Competency ;\n    rdfs:label \"자기성찰·계발 역량\"@ko ;\n    ex:description \"자신의 언어생활과 학습 과정을 점검·조절하며 자율적으로 학습하고 실천하는 역량\"@ko .\nex:Korean ex:developsCompetency ex:Comp_6 .\n\n# --- 내용 영역 및 핵심 아이디어, 내용 요소 ---\n# [영역] 듣기·말하기\nex:ListeningSpeaking a ex:LearningArea ;\n    rdfs:label \"듣기·말하기\"@ko .\nex:ListeningSpeaking_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"듣기·말하기 핵심 아이디어 1\"@ko ;\n    ex:description \"듣기·말하기는 화자와 청자가 구어 및 매체 자료를 매개로 상호작용하며 의미를 구성하는 과정이다.\"@ko .\nex:ListeningSpeaking ex:hasCoreIdea ex:ListeningSpeaking_CoreIdea_1 .\nex:ListeningSpeaking_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"담화의 본질\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ListeningSpeaking ex:hasContentElement ex:ListeningSpeaking_Elem_1_1 .\nex:ListeningSpeaking_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"맥락 고려\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ListeningSpeaking ex:hasContentElement ex:ListeningSpeaking_Elem_1_2 .\nex:ListeningSpeaking_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"공감적 대화\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ListeningSpeaking ex:hasContentElement ex:ListeningSpeaking_Elem_1_3 .\nex:ListeningSpeaking_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"듣기·말하기 핵심 아이디어 2\"@ko ;\n    ex:description \"상황과 목적에 맞는 적절한 언어적·비언어적 전략을 활용하여 원활하게 소통한다.\"@ko .\nex:ListeningSpeaking ex:hasCoreIdea ex:ListeningSpeaking_CoreIdea_2 .\nex:ListeningSpeaking_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"경청과 반응\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ListeningSpeaking ex:hasContentElement ex:ListeningSpeaking_Elem_2_1 .\nex:ListeningSpeaking_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"발표와 토의\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ListeningSpeaking ex:hasContentElement ex:ListeningSpeaking_Elem_2_2 .\nex:ListeningSpeaking_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"갈등 조정\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ListeningSpeaking ex:hasContentElement ex:ListeningSpeaking_Elem_2_3 .\nex:ListeningSpeaking_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"상황 파악하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ListeningSpeaking ex:hasContentElement ex:ListeningSpeaking_Skill_1 .\nex:ListeningSpeaking_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"내용 생성하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ListeningSpeaking ex:hasContentElement ex:ListeningSpeaking_Skill_2 .\nex:ListeningSpeaking_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"조직·표현하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ListeningSpeaking ex:hasContentElement ex:ListeningSpeaking_Skill_3 .\nex:ListeningSpeaking_Skill_4 a ex:ProcessSkill ;\n    rdfs:label \"경청하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ListeningSpeaking ex:hasContentElement ex:ListeningSpeaking_Skill_4 .\nex:ListeningSpeaking_Skill_5 a ex:ProcessSkill ;\n    rdfs:label \"상호작용하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ListeningSpeaking ex:hasContentElement ex:ListeningSpeaking_Skill_5 .\nex:ListeningSpeaking_Skill_6 a ex:ProcessSkill ;\n    rdfs:label \"점검·조정하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ListeningSpeaking ex:hasContentElement ex:ListeningSpeaking_Skill_6 .\n\n# [영역] 읽기\nex:Reading a ex:LearningArea ;\n    rdfs:label \"읽기\"@ko .\nex:Reading_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"읽기 핵심 아이디어 1\"@ko ;\n    ex:description \"읽기는 독자가 배경지식을 활용하여 텍스트의 의미를 구성하고 비판적으로 수용하는 과정이다.\"@ko .\nex:Reading ex:hasCoreIdea ex:Reading_CoreIdea_1 .\nex:Reading_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"글의 구조 파악\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Reading ex:hasContentElement ex:Reading_Elem_1_1 .\nex:Reading_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"중심 생각 찾기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Reading ex:hasContentElement ex:Reading_Elem_1_2 .\nex:Reading_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"사실과 의견 구별\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Reading ex:hasContentElement ex:Reading_Elem_1_3 .\nex:Reading_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"읽기 핵심 아이디어 2\"@ko ;\n    ex:description \"다양한 매체와 형식의 글을 능동적으로 읽으며 지식과 정서를 풍부하게 확장한다.\"@ko .\nex:Reading ex:hasCoreIdea ex:Reading_CoreIdea_2 .\nex:Reading_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"다양한 목적의 독서\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Reading ex:hasContentElement ex:Reading_Elem_2_1 .\nex:Reading_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"독서 습관 형성\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Reading ex:hasContentElement ex:Reading_Elem_2_2 .\nex:Reading_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"비판적 독해\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Reading ex:hasContentElement ex:Reading_Elem_2_3 .\nex:Reading_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"글자·낱말 인지하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Reading ex:hasContentElement ex:Reading_Skill_1 .\nex:Reading_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"내용 확인하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Reading ex:hasContentElement ex:Reading_Skill_2 .\nex:Reading_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"추론하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Reading ex:hasContentElement ex:Reading_Skill_3 .\nex:Reading_Skill_4 a ex:ProcessSkill ;\n    rdfs:label \"비판하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Reading ex:hasContentElement ex:Reading_Skill_4 .\nex:Reading_Skill_5 a ex:ProcessSkill ;\n    rdfs:label \"감상하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Reading ex:hasContentElement ex:Reading_Skill_5 .\nex:Reading_Skill_6 a ex:ProcessSkill ;\n    rdfs:label \"독서 과정 점검하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Reading ex:hasContentElement ex:Reading_Skill_6 .\n\n# [영역] 쓰기\nex:Writing a ex:LearningArea ;\n    rdfs:label \"쓰기\"@ko .\nex:Writing_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"쓰기 핵심 아이디어 1\"@ko ;\n    ex:description \"쓰기는 독자와 상호작용하며 의미를 문자 및 다양한 매체로 표현하는 과정이다.\"@ko .\nex:Writing ex:hasCoreIdea ex:Writing_CoreIdea_1 .\nex:Writing_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"주제 설정\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Writing ex:hasContentElement ex:Writing_Elem_1_1 .\nex:Writing_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"자료 수집·선별\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Writing ex:hasContentElement ex:Writing_Elem_1_2 .\nex:Writing_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"내용 조직 및 초고 작성\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Writing ex:hasContentElement ex:Writing_Elem_1_3 .\nex:Writing_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"쓰기 핵심 아이디어 2\"@ko ;\n    ex:description \"글쓰기 윤리를 준수하며 책임감 있게 자신의 생각과 감정을 표현한다.\"@ko .\nex:Writing ex:hasCoreIdea ex:Writing_CoreIdea_2 .\nex:Writing_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"고쳐쓰기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Writing ex:hasContentElement ex:Writing_Elem_2_1 .\nex:Writing_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"공유 및 피드백\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Writing ex:hasContentElement ex:Writing_Elem_2_2 .\nex:Writing_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"저작권 준수\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Writing ex:hasContentElement ex:Writing_Elem_2_3 .\nex:Writing_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"아이디어 착상하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Writing ex:hasContentElement ex:Writing_Skill_1 .\nex:Writing_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"자료 탐색하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Writing ex:hasContentElement ex:Writing_Skill_2 .\nex:Writing_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"조직하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Writing ex:hasContentElement ex:Writing_Skill_3 .\nex:Writing_Skill_4 a ex:ProcessSkill ;\n    rdfs:label \"초고 쓰기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Writing ex:hasContentElement ex:Writing_Skill_4 .\nex:Writing_Skill_5 a ex:ProcessSkill ;\n    rdfs:label \"고쳐쓰기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Writing ex:hasContentElement ex:Writing_Skill_5 .\nex:Writing_Skill_6 a ex:ProcessSkill ;\n    rdfs:label \"독자와 소통하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Writing ex:hasContentElement ex:Writing_Skill_6 .\n\n# [영역] 문법\nex:GrammarLiteracy a ex:LearningArea ;\n    rdfs:label \"문법\"@ko .\nex:GrammarLiteracy_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"문법 핵심 아이디어 1\"@ko ;\n    ex:description \"국어는 음운, 단어, 문장, 담화의 규칙적인 체계로 구성되어 있다.\"@ko .\nex:GrammarLiteracy ex:hasCoreIdea ex:GrammarLiteracy_CoreIdea_1 .\nex:GrammarLiteracy_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"낱말 형성\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GrammarLiteracy ex:hasContentElement ex:GrammarLiteracy_Elem_1_1 .\nex:GrammarLiteracy_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"문장 성분\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GrammarLiteracy ex:hasContentElement ex:GrammarLiteracy_Elem_1_2 .\nex:GrammarLiteracy_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"올바른 발음과 표기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GrammarLiteracy ex:hasContentElement ex:GrammarLiteracy_Elem_1_3 .\nex:GrammarLiteracy_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"문법 핵심 아이디어 2\"@ko ;\n    ex:description \"국어의 가치를 인식하고 올바른 언어 예절을 지키며 국어생활을 영위한다.\"@ko .\nex:GrammarLiteracy ex:hasCoreIdea ex:GrammarLiteracy_CoreIdea_2 .\nex:GrammarLiteracy_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"언어 예절\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GrammarLiteracy ex:hasContentElement ex:GrammarLiteracy_Elem_2_1 .\nex:GrammarLiteracy_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"한글의 창제 원리\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GrammarLiteracy ex:hasContentElement ex:GrammarLiteracy_Elem_2_2 .\nex:GrammarLiteracy_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"국어 생활 성찰\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GrammarLiteracy ex:hasContentElement ex:GrammarLiteracy_Elem_2_3 .\nex:GrammarLiteracy_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"언어 현상 관찰하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GrammarLiteracy ex:hasContentElement ex:GrammarLiteracy_Skill_1 .\nex:GrammarLiteracy_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"규칙 탐구하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GrammarLiteracy ex:hasContentElement ex:GrammarLiteracy_Skill_2 .\nex:GrammarLiteracy_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"적용하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GrammarLiteracy ex:hasContentElement ex:GrammarLiteracy_Skill_3 .\nex:GrammarLiteracy_Skill_4 a ex:ProcessSkill ;\n    rdfs:label \"언어생활 점검하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GrammarLiteracy ex:hasContentElement ex:GrammarLiteracy_Skill_4 .\n\n# [영역] 문학\nex:Literature a ex:LearningArea ;\n    rdfs:label \"문학\"@ko .\nex:Literature_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"문학 핵심 아이디어 1\"@ko ;\n    ex:description \"문학은 인간의 삶과 세계를 언어로 형상화한 예술적 산물이다.\"@ko .\nex:Literature ex:hasCoreIdea ex:Literature_CoreIdea_1 .\nex:Literature_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"시·이야기·극의 특성\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Literature ex:hasContentElement ex:Literature_Elem_1_1 .\nex:Literature_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"인물의 마음 파악\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Literature ex:hasContentElement ex:Literature_Elem_1_2 .\nex:Literature_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"문학적 표현의 아름다움\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Literature ex:hasContentElement ex:Literature_Elem_1_3 .\nex:Literature_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"문학 핵심 아이디어 2\"@ko ;\n    ex:description \"문학 작품을 감상하고 창의적으로 재구성하며 심미적 감수성과 인간에 대한 이해를 높인다.\"@ko .\nex:Literature ex:hasCoreIdea ex:Literature_CoreIdea_2 .\nex:Literature_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"작품 감상\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Literature ex:hasContentElement ex:Literature_Elem_2_1 .\nex:Literature_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"모방 및 재창작\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Literature ex:hasContentElement ex:Literature_Elem_2_2 .\nex:Literature_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"문학 나눔\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Literature ex:hasContentElement ex:Literature_Elem_2_3 .\nex:Literature_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"작품 수용하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Literature ex:hasContentElement ex:Literature_Skill_1 .\nex:Literature_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"인물·사건 분석하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Literature ex:hasContentElement ex:Literature_Skill_2 .\nex:Literature_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"심미적 체험하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Literature ex:hasContentElement ex:Literature_Skill_3 .\nex:Literature_Skill_4 a ex:ProcessSkill ;\n    rdfs:label \"재구성 및 창작하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Literature ex:hasContentElement ex:Literature_Skill_4 .\nex:Literature_Skill_5 a ex:ProcessSkill ;\n    rdfs:label \"가치 평가하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Literature ex:hasContentElement ex:Literature_Skill_5 .\n\n# [영역] 매체\nex:Media a ex:LearningArea ;\n    rdfs:label \"매체\"@ko .\nex:Media_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"매체 핵심 아이디어 1\"@ko ;\n    ex:description \"매체 언어는 문자, 음성, 이미지, 영상 등이 복합된 다면적 의사소통 양식이다.\"@ko .\nex:Media ex:hasCoreIdea ex:Media_CoreIdea_1 .\nex:Media_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"복합양식성\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Media ex:hasContentElement ex:Media_Elem_1_1 .\nex:Media_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"매체 자료의 비판적 수용\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Media ex:hasContentElement ex:Media_Elem_1_2 .\nex:Media_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"디지털 매체 윤리\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Media ex:hasContentElement ex:Media_Elem_1_3 .\nex:Media_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"매체 핵심 아이디어 2\"@ko ;\n    ex:description \"디지털 환경에서 목적에 맞게 매체 자료를 생산하고 책임감 있게 공유한다.\"@ko .\nex:Media ex:hasCoreIdea ex:Media_CoreIdea_2 .\nex:Media_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"매체 제작 도구 활용\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Media ex:hasContentElement ex:Media_Elem_2_1 .\nex:Media_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"정보 공유와 소통\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Media ex:hasContentElement ex:Media_Elem_2_2 .\nex:Media_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"디지털 시민성\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Media ex:hasContentElement ex:Media_Elem_2_3 .\nex:Media_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"매체 자료 탐색하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Media ex:hasContentElement ex:Media_Skill_1 .\nex:Media_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"정보의 신뢰성 판별하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Media ex:hasContentElement ex:Media_Skill_2 .\nex:Media_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"매체 언어 제작하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Media ex:hasContentElement ex:Media_Skill_3 .\nex:Media_Skill_4 a ex:ProcessSkill ;\n    rdfs:label \"상호작용 및 공유하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:Media ex:hasContentElement ex:Media_Skill_4 .\n",
  "도덕과.ttl": "@prefix ex:   <https://example.org/curriculum/ethics#> .\n@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix owl:  <http://www.w3.org/2002/07/owl#> .\n@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .\n@prefix dc:   <http://purl.org/dc/elements/1.1/> .\n\nex:EthicsCurriculum a owl:Ontology ;\n    dc:title \"2022 개정 초등학교 도덕과 교육과정 구조화\"@ko ;\n    dc:description \"2022 개정 초등학교 도덕과 영역, 핵심 아이디어, 내용 범주 및 교과 역량을 표현한 온톨로지\"@ko .\n\n# --- RDFS: 클래스 정의 ---\nex:Curriculum a owl:Class ; rdfs:label \"교육과정\"@ko .\nex:Subject a owl:Class ; rdfs:subClassOf ex:Curriculum ; rdfs:label \"교과\"@ko .\nex:LearningArea a owl:Class ; rdfs:label \"내용 영역\"@ko .\nex:CoreIdea a owl:Class ; rdfs:label \"핵심 아이디어\"@ko .\nex:ContentElement a owl:Class ; rdfs:label \"내용 요소\"@ko .\nex:Competency a owl:Class ; rdfs:label \"역량\"@ko .\nex:ProcessSkill a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"과정·기능\"@ko .\nex:ValueAttitude a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"가치·태도\"@ko .\nex:KnowledgeUnderstanding a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"지식·이해\"@ko .\n\n# --- 속성 정의 (Object & Datatype Properties) ---\nex:hasArea a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:LearningArea ; rdfs:label \"포함 영역\"@ko .\nex:hasCoreIdea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:CoreIdea ; rdfs:label \"핵심 아이디어\"@ko .\nex:hasContentElement a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:ContentElement ; rdfs:label \"내용 요소\"@ko .\nex:developsCompetency a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:Competency ; rdfs:label \"함양 역량\"@ko .\nex:relatedToArea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:LearningArea ; rdfs:label \"관련 영역\"@ko .\nex:gradeBand a owl:DatatypeProperty ;\n    rdfs:domain ex:ContentElement ; rdfs:range xsd:string ; rdfs:label \"학년군\"@ko .\nex:description a owl:DatatypeProperty ;\n    rdfs:range xsd:string ; rdfs:label \"설명\"@ko .\n\n# --- OWL: 제약 및 공리 ---\nex:LearningArea owl:disjointWith ex:CoreIdea, ex:ContentElement, ex:Competency .\nex:CoreIdea owl:disjointWith ex:ContentElement, ex:Competency .\nex:KnowledgeUnderstanding owl:disjointWith ex:ProcessSkill, ex:ValueAttitude .\nex:ProcessSkill owl:disjointWith ex:ValueAttitude .\n\n# --- RDF: 교과 개체 ---\nex:Ethics a ex:Subject ;\n    rdfs:label \"도덕\"@ko ;\n    ex:description \"도덕적 탐구와 성찰을 통해 올바른 도덕적 판단력과 실천 역량을 길러 바람직한 인격을 형성하는 교과\"@ko ;\n    ex:hasArea ex:SelfRelation, ex:OthersRelation, ex:SocietyRelation, ex:NatureUniverseRelation .\n\n# --- 교과 역량 인스턴스 ---\nex:Comp_1 a ex:Competency ;\n    rdfs:label \"도덕적 사고 역량\"@ko ;\n    ex:description \"도덕적 쟁점과 가치를 비판적·합리적으로 탐구하고 판단하는 역량\"@ko .\nex:Ethics ex:developsCompetency ex:Comp_1 .\nex:Comp_2 a ex:Competency ;\n    rdfs:label \"도덕적 정서 역량\"@ko ;\n    ex:description \"도덕적 정서를 바탕으로 타인과 공감하고 윤리적 민감성을 발휘하는 역량\"@ko .\nex:Ethics ex:developsCompetency ex:Comp_2 .\nex:Comp_3 a ex:Competency ;\n    rdfs:label \"도덕적 공동체 역량\"@ko ;\n    ex:description \"민주시민으로서 공동체의 규범과 정의를 존중하고 협력하는 역량\"@ko .\nex:Ethics ex:developsCompetency ex:Comp_3 .\nex:Comp_4 a ex:Competency ;\n    rdfs:label \"도덕적 자아 정체성 역량\"@ko ;\n    ex:description \"도덕적 신념과 가치에 따라 삶을 성찰하고 자기주도적으로 실천하는 역량\"@ko .\nex:Ethics ex:developsCompetency ex:Comp_4 .\n\n# --- 내용 영역 및 핵심 아이디어, 내용 요소 ---\n# [영역] 자신과의 관계\nex:SelfRelation a ex:LearningArea ;\n    rdfs:label \"자신과의 관계\"@ko .\nex:SelfRelation_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"자신과의 관계 핵심 아이디어 1\"@ko ;\n    ex:description \"인간은 자신의 삶을 주체적으로 이끌어가는 도덕적 존재이다.\"@ko .\nex:SelfRelation ex:hasCoreIdea ex:SelfRelation_CoreIdea_1 .\nex:SelfRelation_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"정직과 성실\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SelfRelation ex:hasContentElement ex:SelfRelation_Elem_1_1 .\nex:SelfRelation_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"자율과 자존감\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SelfRelation ex:hasContentElement ex:SelfRelation_Elem_1_2 .\nex:SelfRelation_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"생명 존중\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SelfRelation ex:hasContentElement ex:SelfRelation_Elem_1_3 .\nex:SelfRelation_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"자신과의 관계 핵심 아이디어 2\"@ko ;\n    ex:description \"자기 성찰을 통해 내면을 단련하고 바람직한 생활 습관을 형성한다.\"@ko .\nex:SelfRelation ex:hasCoreIdea ex:SelfRelation_CoreIdea_2 .\nex:SelfRelation_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"감정 조절\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SelfRelation ex:hasContentElement ex:SelfRelation_Elem_2_1 .\nex:SelfRelation_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"도덕적 자아상\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SelfRelation ex:hasContentElement ex:SelfRelation_Elem_2_2 .\nex:SelfRelation_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"시간과 습관 관리\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SelfRelation ex:hasContentElement ex:SelfRelation_Elem_2_3 .\nex:SelfRelation_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"도덕적 자기성찰하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SelfRelation ex:hasContentElement ex:SelfRelation_Skill_1 .\nex:SelfRelation_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"감정 조절하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SelfRelation ex:hasContentElement ex:SelfRelation_Skill_2 .\nex:SelfRelation_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"올바른 습관 실천하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SelfRelation ex:hasContentElement ex:SelfRelation_Skill_3 .\n\n# [영역] 타인과의 관계\nex:OthersRelation a ex:LearningArea ;\n    rdfs:label \"타인과의 관계\"@ko .\nex:OthersRelation_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"타인과의 관계 핵심 아이디어 1\"@ko ;\n    ex:description \"타인은 상호존중과 배려 속에서 함께 살아가는 관계이다.\"@ko .\nex:OthersRelation ex:hasCoreIdea ex:OthersRelation_CoreIdea_1 .\nex:OthersRelation_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"배려와 공감\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:OthersRelation ex:hasContentElement ex:OthersRelation_Elem_1_1 .\nex:OthersRelation_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"예절과 소통\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:OthersRelation ex:hasContentElement ex:OthersRelation_Elem_1_2 .\nex:OthersRelation_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"친구 간의 우정\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:OthersRelation ex:hasContentElement ex:OthersRelation_Elem_1_3 .\nex:OthersRelation_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"타인과의 관계 핵심 아이디어 2\"@ko ;\n    ex:description \"갈등 상황에서 평화적 대화와 협력을 통해 상생을 도모한다.\"@ko .\nex:OthersRelation ex:hasCoreIdea ex:OthersRelation_CoreIdea_2 .\nex:OthersRelation_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"갈등 해결\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:OthersRelation ex:hasContentElement ex:OthersRelation_Elem_2_1 .\nex:OthersRelation_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"사이버 예절\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:OthersRelation ex:hasContentElement ex:OthersRelation_Elem_2_2 .\nex:OthersRelation_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"역지사지 실천\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:OthersRelation ex:hasContentElement ex:OthersRelation_Elem_2_3 .\nex:OthersRelation_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"공감하고 경청하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:OthersRelation ex:hasContentElement ex:OthersRelation_Skill_1 .\nex:OthersRelation_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"입장 바꿔 생각하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:OthersRelation ex:hasContentElement ex:OthersRelation_Skill_2 .\nex:OthersRelation_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"비폭력적 갈등 해결하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:OthersRelation ex:hasContentElement ex:OthersRelation_Skill_3 .\n\n# [영역] 사회·공동체와의 관계\nex:SocietyRelation a ex:LearningArea ;\n    rdfs:label \"사회·공동체와의 관계\"@ko .\nex:SocietyRelation_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"사회·공동체와의 관계 핵심 아이디어 1\"@ko ;\n    ex:description \"공동체는 공정과 정의, 연대를 바탕으로 유지된다.\"@ko .\nex:SocietyRelation ex:hasCoreIdea ex:SocietyRelation_CoreIdea_1 .\nex:SocietyRelation_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"준법과 규칙\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyRelation ex:hasContentElement ex:SocietyRelation_Elem_1_1 .\nex:SocietyRelation_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"공정성과 인권\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyRelation ex:hasContentElement ex:SocietyRelation_Elem_1_2 .\nex:SocietyRelation_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"민주적 의사결정\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyRelation ex:hasContentElement ex:SocietyRelation_Elem_1_3 .\nex:SocietyRelation_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"사회·공동체와의 관계 핵심 아이디어 2\"@ko ;\n    ex:description \"다양성을 존중하고 약자를 배려하며 따뜻한 사회를 만드는 데 기여한다.\"@ko .\nex:SocietyRelation ex:hasCoreIdea ex:SocietyRelation_CoreIdea_2 .\nex:SocietyRelation_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"문화 다양성\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyRelation ex:hasContentElement ex:SocietyRelation_Elem_2_1 .\nex:SocietyRelation_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"소외 계층 배려\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyRelation ex:hasContentElement ex:SocietyRelation_Elem_2_2 .\nex:SocietyRelation_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"연대와 협력\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyRelation ex:hasContentElement ex:SocietyRelation_Elem_2_3 .\nex:SocietyRelation_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"규칙 준수하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyRelation ex:hasContentElement ex:SocietyRelation_Skill_1 .\nex:SocietyRelation_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"인권 존중하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyRelation ex:hasContentElement ex:SocietyRelation_Skill_2 .\nex:SocietyRelation_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"공동체 문제 참여하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyRelation ex:hasContentElement ex:SocietyRelation_Skill_3 .\n\n# [영역] 자연·초월과의 관계\nex:NatureUniverseRelation a ex:LearningArea ;\n    rdfs:label \"자연·초월과의 관계\"@ko .\nex:NatureUniverseRelation_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"자연·초월과의 관계 핵심 아이디어 1\"@ko ;\n    ex:description \"인간과 자연은 생명공동체로서 유기적 조화를 이룬다.\"@ko .\nex:NatureUniverseRelation ex:hasCoreIdea ex:NatureUniverseRelation_CoreIdea_1 .\nex:NatureUniverseRelation_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"환경 보호\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureUniverseRelation ex:hasContentElement ex:NatureUniverseRelation_Elem_1_1 .\nex:NatureUniverseRelation_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"생태 감수성\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureUniverseRelation ex:hasContentElement ex:NatureUniverseRelation_Elem_1_2 .\nex:NatureUniverseRelation_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"지속가능한 삶\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureUniverseRelation ex:hasContentElement ex:NatureUniverseRelation_Elem_1_3 .\nex:NatureUniverseRelation_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"자연·초월과의 관계 핵심 아이디어 2\"@ko ;\n    ex:description \"삶의 의미와 생명의 소중함을 깊이 인식하고 숭고함을 느낀다.\"@ko .\nex:NatureUniverseRelation ex:hasCoreIdea ex:NatureUniverseRelation_CoreIdea_2 .\nex:NatureUniverseRelation_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"평화 애호\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureUniverseRelation ex:hasContentElement ex:NatureUniverseRelation_Elem_2_1 .\nex:NatureUniverseRelation_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"삶의 유한성과 감사\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureUniverseRelation ex:hasContentElement ex:NatureUniverseRelation_Elem_2_2 .\nex:NatureUniverseRelation_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"통일과 인류애\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureUniverseRelation ex:hasContentElement ex:NatureUniverseRelation_Elem_2_3 .\nex:NatureUniverseRelation_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"생태 감수성 기르기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureUniverseRelation ex:hasContentElement ex:NatureUniverseRelation_Skill_1 .\nex:NatureUniverseRelation_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"환경 친화적 실천하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureUniverseRelation ex:hasContentElement ex:NatureUniverseRelation_Skill_2 .\nex:NatureUniverseRelation_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"삶의 의미 탐구하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureUniverseRelation ex:hasContentElement ex:NatureUniverseRelation_Skill_3 .\n",
  "미술과.ttl": "@prefix ex:   <https://example.org/curriculum/art#> .\n@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix owl:  <http://www.w3.org/2002/07/owl#> .\n@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .\n@prefix dc:   <http://purl.org/dc/elements/1.1/> .\n\nex:ArtCurriculum a owl:Ontology ;\n    dc:title \"2022 개정 초등학교 미술과 교육과정 구조화\"@ko ;\n    dc:description \"2022 개정 초등학교 미술과 영역, 핵심 아이디어, 내용 범주 및 교과 역량을 표현한 온톨로지\"@ko .\n\n# --- RDFS: 클래스 정의 ---\nex:Curriculum a owl:Class ; rdfs:label \"교육과정\"@ko .\nex:Subject a owl:Class ; rdfs:subClassOf ex:Curriculum ; rdfs:label \"교과\"@ko .\nex:LearningArea a owl:Class ; rdfs:label \"내용 영역\"@ko .\nex:CoreIdea a owl:Class ; rdfs:label \"핵심 아이디어\"@ko .\nex:ContentElement a owl:Class ; rdfs:label \"내용 요소\"@ko .\nex:Competency a owl:Class ; rdfs:label \"역량\"@ko .\nex:ProcessSkill a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"과정·기능\"@ko .\nex:ValueAttitude a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"가치·태도\"@ko .\nex:KnowledgeUnderstanding a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"지식·이해\"@ko .\n\n# --- 속성 정의 (Object & Datatype Properties) ---\nex:hasArea a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:LearningArea ; rdfs:label \"포함 영역\"@ko .\nex:hasCoreIdea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:CoreIdea ; rdfs:label \"핵심 아이디어\"@ko .\nex:hasContentElement a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:ContentElement ; rdfs:label \"내용 요소\"@ko .\nex:developsCompetency a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:Competency ; rdfs:label \"함양 역량\"@ko .\nex:relatedToArea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:LearningArea ; rdfs:label \"관련 영역\"@ko .\nex:gradeBand a owl:DatatypeProperty ;\n    rdfs:domain ex:ContentElement ; rdfs:range xsd:string ; rdfs:label \"학년군\"@ko .\nex:description a owl:DatatypeProperty ;\n    rdfs:range xsd:string ; rdfs:label \"설명\"@ko .\n\n# --- OWL: 제약 및 공리 ---\nex:LearningArea owl:disjointWith ex:CoreIdea, ex:ContentElement, ex:Competency .\nex:CoreIdea owl:disjointWith ex:ContentElement, ex:Competency .\nex:KnowledgeUnderstanding owl:disjointWith ex:ProcessSkill, ex:ValueAttitude .\nex:ProcessSkill owl:disjointWith ex:ValueAttitude .\n\n# --- RDF: 교과 개체 ---\nex:Art a ex:Subject ;\n    rdfs:label \"미술\"@ko ;\n    ex:description \"시각적 소양과 조형 능력을 바탕으로 창의적으로 표현하고 시각문화를 비판적으로 향유하는 교과\"@ko ;\n    ex:hasArea ex:AestheticExperience, ex:ArtisticExpression, ex:ArtAppreciation .\n\n# --- 교과 역량 인스턴스 ---\nex:Comp_1 a ex:Competency ;\n    rdfs:label \"심미적 감수성 역량\"@ko ;\n    ex:description \"자연과 시각문화에서 아름다움과 가치를 발견하고 정서적으로 반응하는 역량\"@ko .\nex:Art ex:developsCompetency ex:Comp_1 .\nex:Comp_2 a ex:Competency ;\n    rdfs:label \"시각적 소통 역량\"@ko ;\n    ex:description \"이미지와 조형 언어를 활용하여 생각과 느낌을 시각화하고 소통하는 역량\"@ko .\nex:Art ex:developsCompetency ex:Comp_2 .\nex:Comp_3 a ex:Competency ;\n    rdfs:label \"창의·융합 능력\"@ko ;\n    ex:description \"자신의 경험과 다양한 재료·매체를 융합하여 독창적인 작품을 창출하는 역량\"@ko .\nex:Art ex:developsCompetency ex:Comp_3 .\nex:Comp_4 a ex:Competency ;\n    rdfs:label \"미술 문화 이해 역량\"@ko ;\n    ex:description \"미술 작품의 역사적·문화적 맥락을 이해하고 미술 문화를 존중하는 역량\"@ko .\nex:Art ex:developsCompetency ex:Comp_4 .\n\n# --- 내용 영역 및 핵심 아이디어, 내용 요소 ---\n# [영역] 체험(미적 감수성 및 시각문화)\nex:AestheticExperience a ex:LearningArea ;\n    rdfs:label \"체험(미적 감수성 및 시각문화)\"@ko .\nex:AestheticExperience_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"체험(미적 감수성 및 시각문화) 핵심 아이디어 1\"@ko ;\n    ex:description \"자연과 일상 속 다양한 시각 대상에서 조형적 요소와 아름다움을 발견한다.\"@ko .\nex:AestheticExperience ex:hasCoreIdea ex:AestheticExperience_CoreIdea_1 .\nex:AestheticExperience_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"자연물과 인공물의 특징\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:AestheticExperience ex:hasContentElement ex:AestheticExperience_Elem_1_1 .\nex:AestheticExperience_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"감각적 탐색(색, 형태, 질감)\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:AestheticExperience ex:hasContentElement ex:AestheticExperience_Elem_1_2 .\nex:AestheticExperience_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"일상 속 디자인\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:AestheticExperience ex:hasContentElement ex:AestheticExperience_Elem_1_3 .\nex:AestheticExperience_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"체험(미적 감수성 및 시각문화) 핵심 아이디어 2\"@ko ;\n    ex:description \"시각 이미지가 전달하는 다양한 의미와 메시지를 비판적으로 해석한다.\"@ko .\nex:AestheticExperience ex:hasCoreIdea ex:AestheticExperience_CoreIdea_2 .\nex:AestheticExperience_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"시각 기호와 상징\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:AestheticExperience ex:hasContentElement ex:AestheticExperience_Elem_2_1 .\nex:AestheticExperience_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"광고 및 미디어 이미지\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:AestheticExperience ex:hasContentElement ex:AestheticExperience_Elem_2_2 .\nex:AestheticExperience_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"공공 미술의 역할\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:AestheticExperience ex:hasContentElement ex:AestheticExperience_Elem_2_3 .\nex:AestheticExperience_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"오감으로 대상 관찰하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:AestheticExperience ex:hasContentElement ex:AestheticExperience_Skill_1 .\nex:AestheticExperience_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"시각 이미지의 메시지 해석하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:AestheticExperience ex:hasContentElement ex:AestheticExperience_Skill_2 .\nex:AestheticExperience_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"아름다움 사진으로 기록하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:AestheticExperience ex:hasContentElement ex:AestheticExperience_Skill_3 .\n\n# [영역] 표현(조형 및 발상)\nex:ArtisticExpression a ex:LearningArea ;\n    rdfs:label \"표현(조형 및 발상)\"@ko .\nex:ArtisticExpression_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"표현(조형 및 발상) 핵심 아이디어 1\"@ko ;\n    ex:description \"주제에 어울리는 조형 요소와 원리를 탐색하여 창의적인 발상을 구체화한다.\"@ko .\nex:ArtisticExpression ex:hasCoreIdea ex:ArtisticExpression_CoreIdea_1 .\nex:ArtisticExpression_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"점·선·면·형·색의 조화\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtisticExpression ex:hasContentElement ex:ArtisticExpression_Elem_1_1 .\nex:ArtisticExpression_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"균형·대비·동세\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtisticExpression ex:hasContentElement ex:ArtisticExpression_Elem_1_2 .\nex:ArtisticExpression_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"아이디어 발상 기법\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtisticExpression ex:hasContentElement ex:ArtisticExpression_Elem_1_3 .\nex:ArtisticExpression_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"표현(조형 및 발상) 핵심 아이디어 2\"@ko ;\n    ex:description \"다양한 재료, 용구, 디지털 매체의 특성을 이해하고 효과적으로 다루어 표현한다.\"@ko .\nex:ArtisticExpression ex:hasCoreIdea ex:ArtisticExpression_CoreIdea_2 .\nex:ArtisticExpression_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"회화·판화·조소·공예\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtisticExpression ex:hasContentElement ex:ArtisticExpression_Elem_2_1 .\nex:ArtisticExpression_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"새활용(업사이클링) 미술\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtisticExpression ex:hasContentElement ex:ArtisticExpression_Elem_2_2 .\nex:ArtisticExpression_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"디지털 드로잉과 애니메이션\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtisticExpression ex:hasContentElement ex:ArtisticExpression_Elem_2_3 .\nex:ArtisticExpression_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"발상 스케치하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtisticExpression ex:hasContentElement ex:ArtisticExpression_Skill_1 .\nex:ArtisticExpression_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"재료와 도구 안전하게 다루기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtisticExpression ex:hasContentElement ex:ArtisticExpression_Skill_2 .\nex:ArtisticExpression_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"다양한 조형 기법으로 제작하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtisticExpression ex:hasContentElement ex:ArtisticExpression_Skill_3 .\n\n# [영역] 감상(비평 및 문화)\nex:ArtAppreciation a ex:LearningArea ;\n    rdfs:label \"감상(비평 및 문화)\"@ko .\nex:ArtAppreciation_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"감상(비평 및 문화) 핵심 아이디어 1\"@ko ;\n    ex:description \"미술 작품의 특징, 표현 방법, 작가의 의도를 다각도로 탐색하고 감상한다.\"@ko .\nex:ArtAppreciation ex:hasCoreIdea ex:ArtAppreciation_CoreIdea_1 .\nex:ArtAppreciation_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"전통 미술과 현대 미술\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtAppreciation ex:hasContentElement ex:ArtAppreciation_Elem_1_1 .\nex:ArtAppreciation_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"작품의 조형적 특징\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtAppreciation ex:hasContentElement ex:ArtAppreciation_Elem_1_2 .\nex:ArtAppreciation_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"작가의 생애와 시대 배경\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtAppreciation ex:hasContentElement ex:ArtAppreciation_Elem_1_3 .\nex:ArtAppreciation_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"감상(비평 및 문화) 핵심 아이디어 2\"@ko ;\n    ex:description \"미술 전시 관람 예절을 지키고 자신의 비평적 관점을 타인과 공유한다.\"@ko .\nex:ArtAppreciation ex:hasCoreIdea ex:ArtAppreciation_CoreIdea_2 .\nex:ArtAppreciation_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"미술관·갤러리 관람 예절\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtAppreciation ex:hasContentElement ex:ArtAppreciation_Elem_2_1 .\nex:ArtAppreciation_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"작품 감상문 쓰기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtAppreciation ex:hasContentElement ex:ArtAppreciation_Elem_2_2 .\nex:ArtAppreciation_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"학급 전시회 큐레이션\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtAppreciation ex:hasContentElement ex:ArtAppreciation_Elem_2_3 .\nex:ArtAppreciation_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"작품 설명하고 질문하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtAppreciation ex:hasContentElement ex:ArtAppreciation_Skill_1 .\nex:ArtAppreciation_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"공통점과 차이점 비교 감상하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtAppreciation ex:hasContentElement ex:ArtAppreciation_Skill_2 .\nex:ArtAppreciation_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"전시 작품 기획 및 비평하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ArtAppreciation ex:hasContentElement ex:ArtAppreciation_Skill_3 .\n",
  "사회과.ttl": "@prefix ex:   <https://example.org/curriculum/social-studies#> .\n@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix owl:  <http://www.w3.org/2002/07/owl#> .\n@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .\n@prefix dc:   <http://purl.org/dc/elements/1.1/> .\n\nex:SocialStudiesCurriculum a owl:Ontology ;\n    dc:title \"2022 개정 초등학교 사회과 교육과정 구조화\"@ko ;\n    dc:description \"2022 개정 초등학교 사회과 영역, 핵심 아이디어, 내용 범주 및 교과 역량을 표현한 온톨로지\"@ko .\n\n# --- RDFS: 클래스 정의 ---\nex:Curriculum a owl:Class ; rdfs:label \"교육과정\"@ko .\nex:Subject a owl:Class ; rdfs:subClassOf ex:Curriculum ; rdfs:label \"교과\"@ko .\nex:LearningArea a owl:Class ; rdfs:label \"내용 영역\"@ko .\nex:CoreIdea a owl:Class ; rdfs:label \"핵심 아이디어\"@ko .\nex:ContentElement a owl:Class ; rdfs:label \"내용 요소\"@ko .\nex:Competency a owl:Class ; rdfs:label \"역량\"@ko .\nex:ProcessSkill a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"과정·기능\"@ko .\nex:ValueAttitude a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"가치·태도\"@ko .\nex:KnowledgeUnderstanding a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"지식·이해\"@ko .\n\n# --- 속성 정의 (Object & Datatype Properties) ---\nex:hasArea a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:LearningArea ; rdfs:label \"포함 영역\"@ko .\nex:hasCoreIdea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:CoreIdea ; rdfs:label \"핵심 아이디어\"@ko .\nex:hasContentElement a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:ContentElement ; rdfs:label \"내용 요소\"@ko .\nex:developsCompetency a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:Competency ; rdfs:label \"함양 역량\"@ko .\nex:relatedToArea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:LearningArea ; rdfs:label \"관련 영역\"@ko .\nex:gradeBand a owl:DatatypeProperty ;\n    rdfs:domain ex:ContentElement ; rdfs:range xsd:string ; rdfs:label \"학년군\"@ko .\nex:description a owl:DatatypeProperty ;\n    rdfs:range xsd:string ; rdfs:label \"설명\"@ko .\n\n# --- OWL: 제약 및 공리 ---\nex:LearningArea owl:disjointWith ex:CoreIdea, ex:ContentElement, ex:Competency .\nex:CoreIdea owl:disjointWith ex:ContentElement, ex:Competency .\nex:KnowledgeUnderstanding owl:disjointWith ex:ProcessSkill, ex:ValueAttitude .\nex:ProcessSkill owl:disjointWith ex:ValueAttitude .\n\n# --- RDF: 교과 개체 ---\nex:SocialStudies a ex:Subject ;\n    rdfs:label \"사회\"@ko ;\n    ex:description \"사회현상을 체계적으로 탐구하고 민주 시민으로서의 자질과 비판적 문제해결력을 기르는 교과\"@ko ;\n    ex:hasArea ex:LocalPlaceLife, ex:SocietyChangeDemocracy, ex:EconomyLifeGlobal, ex:HistoryHeritage .\n\n# --- 교과 역량 인스턴스 ---\nex:Comp_1 a ex:Competency ;\n    rdfs:label \"창의적·비판적 사고 역량\"@ko ;\n    ex:description \"다양한 사회 현상과 자료를 종합하여 문제를 합리적으로 해결하는 역량\"@ko .\nex:SocialStudies ex:developsCompetency ex:Comp_1 .\nex:Comp_2 a ex:Competency ;\n    rdfs:label \"문제 해결력 및 의사결정 역량\"@ko ;\n    ex:description \"사회적 쟁점에 대해 다양한 대안을 모색하고 최선의 방안을 결정하는 역량\"@ko .\nex:SocialStudies ex:developsCompetency ex:Comp_2 .\nex:Comp_3 a ex:Competency ;\n    rdfs:label \"의사소통 및 협업 역량\"@ko ;\n    ex:description \"타인의 의견을 존중하고 공동의 목표를 위해 협력하며 소통하는 역량\"@ko .\nex:SocialStudies ex:developsCompetency ex:Comp_3 .\nex:Comp_4 a ex:Competency ;\n    rdfs:label \"정보 활용 역량\"@ko ;\n    ex:description \"공간 정보 및 사회과학적 통계 자료를 수집·분석·가공하는 역량\"@ko .\nex:SocialStudies ex:developsCompetency ex:Comp_4 .\nex:Comp_5 a ex:Competency ;\n    rdfs:label \"시민적 참여 및 사회성 역량\"@ko ;\n    ex:description \"민주 시민으로서 사회 문제 해결에 적극적으로 참여하고 연대하는 역량\"@ko .\nex:SocialStudies ex:developsCompetency ex:Comp_5 .\n\n# --- 내용 영역 및 핵심 아이디어, 내용 요소 ---\n# [영역] 우리가 사는 곳과 고장의 생활\nex:LocalPlaceLife a ex:LearningArea ;\n    rdfs:label \"우리가 사는 곳과 고장의 생활\"@ko .\nex:LocalPlaceLife_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"우리가 사는 곳과 고장의 생활 핵심 아이디어 1\"@ko ;\n    ex:description \"고장의 지리적 환경과 인문 환경은 주민들의 삶의 모습과 밀접한 관계를 맺는다.\"@ko .\nex:LocalPlaceLife ex:hasCoreIdea ex:LocalPlaceLife_CoreIdea_1 .\nex:LocalPlaceLife_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"고장의 모습\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LocalPlaceLife ex:hasContentElement ex:LocalPlaceLife_Elem_1_1 .\nex:LocalPlaceLife_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"디지털 영상지도 활용\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LocalPlaceLife ex:hasContentElement ex:LocalPlaceLife_Elem_1_2 .\nex:LocalPlaceLife_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"우리 고장의 자랑거리\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LocalPlaceLife ex:hasContentElement ex:LocalPlaceLife_Elem_1_3 .\nex:LocalPlaceLife_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"우리가 사는 곳과 고장의 생활 핵심 아이디어 2\"@ko ;\n    ex:description \"고장의 유래와 문화유산을 탐구하며 고장에 대한 애향심을 기른다.\"@ko .\nex:LocalPlaceLife ex:hasCoreIdea ex:LocalPlaceLife_CoreIdea_2 .\nex:LocalPlaceLife_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"역사 문화유산\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LocalPlaceLife ex:hasContentElement ex:LocalPlaceLife_Elem_2_1 .\nex:LocalPlaceLife_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"고장의 옛이야기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LocalPlaceLife ex:hasContentElement ex:LocalPlaceLife_Elem_2_2 .\nex:LocalPlaceLife_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"지역 주민의 상호작용\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LocalPlaceLife ex:hasContentElement ex:LocalPlaceLife_Elem_2_3 .\nex:LocalPlaceLife_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"지도 읽기 및 위치 파악하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LocalPlaceLife ex:hasContentElement ex:LocalPlaceLife_Skill_1 .\nex:LocalPlaceLife_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"지역 답사 및 현장 조사하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LocalPlaceLife ex:hasContentElement ex:LocalPlaceLife_Skill_2 .\nex:LocalPlaceLife_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"고장 소개 자료 제작하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LocalPlaceLife ex:hasContentElement ex:LocalPlaceLife_Skill_3 .\n\n# [영역] 사회의 변화와 민주주의\nex:SocietyChangeDemocracy a ex:LearningArea ;\n    rdfs:label \"사회의 변화와 민주주의\"@ko .\nex:SocietyChangeDemocracy_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"사회의 변화와 민주주의 핵심 아이디어 1\"@ko ;\n    ex:description \"민주주의는 모든 인간의 존엄성과 자유, 평등을 실현하기 위한 제도이자 생활양식이다.\"@ko .\nex:SocietyChangeDemocracy ex:hasCoreIdea ex:SocietyChangeDemocracy_CoreIdea_1 .\nex:SocietyChangeDemocracy_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"민주주의의 기본 정신\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyChangeDemocracy ex:hasContentElement ex:SocietyChangeDemocracy_Elem_1_1 .\nex:SocietyChangeDemocracy_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"국민 투표와 선거\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyChangeDemocracy ex:hasContentElement ex:SocietyChangeDemocracy_Elem_1_2 .\nex:SocietyChangeDemocracy_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"국가 기관의 역할\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyChangeDemocracy ex:hasContentElement ex:SocietyChangeDemocracy_Elem_1_3 .\nex:SocietyChangeDemocracy_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"사회의 변화와 민주주의 핵심 아이디어 2\"@ko ;\n    ex:description \"현대 사회의 다양한 변화(저출생·고령화, 다문화, 정보화)에 능동적으로 대처한다.\"@ko .\nex:SocietyChangeDemocracy ex:hasCoreIdea ex:SocietyChangeDemocracy_CoreIdea_2 .\nex:SocietyChangeDemocracy_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"사회 변동\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyChangeDemocracy ex:hasContentElement ex:SocietyChangeDemocracy_Elem_2_1 .\nex:SocietyChangeDemocracy_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"다양성 존중\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyChangeDemocracy ex:hasContentElement ex:SocietyChangeDemocracy_Elem_2_2 .\nex:SocietyChangeDemocracy_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"민주적 의사결정 원리\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyChangeDemocracy ex:hasContentElement ex:SocietyChangeDemocracy_Elem_2_3 .\nex:SocietyChangeDemocracy_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"선거 및 모의투표 체험하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyChangeDemocracy ex:hasContentElement ex:SocietyChangeDemocracy_Skill_1 .\nex:SocietyChangeDemocracy_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"사회 쟁점 토론하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyChangeDemocracy ex:hasContentElement ex:SocietyChangeDemocracy_Skill_2 .\nex:SocietyChangeDemocracy_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"민주적 문제 해결안 제안하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SocietyChangeDemocracy ex:hasContentElement ex:SocietyChangeDemocracy_Skill_3 .\n\n# [영역] 경제생활과 지속가능한 지구촌\nex:EconomyLifeGlobal a ex:LearningArea ;\n    rdfs:label \"경제생활과 지속가능한 지구촌\"@ko .\nex:EconomyLifeGlobal_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"경제생활과 지속가능한 지구촌 핵심 아이디어 1\"@ko ;\n    ex:description \"합리적 선택과 시장 경제의 기본 원리를 이해하여 책임 있는 경제 주체로 성장한다.\"@ko .\nex:EconomyLifeGlobal ex:hasCoreIdea ex:EconomyLifeGlobal_CoreIdea_1 .\nex:EconomyLifeGlobal_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"희소성과 선택\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EconomyLifeGlobal ex:hasContentElement ex:EconomyLifeGlobal_Elem_1_1 .\nex:EconomyLifeGlobal_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"시장과 가격\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EconomyLifeGlobal ex:hasContentElement ex:EconomyLifeGlobal_Elem_1_2 .\nex:EconomyLifeGlobal_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"현명한 소비\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EconomyLifeGlobal ex:hasContentElement ex:EconomyLifeGlobal_Elem_1_3 .\nex:EconomyLifeGlobal_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"경제생활과 지속가능한 지구촌 핵심 아이디어 2\"@ko ;\n    ex:description \"지구촌의 다양한 문제(기후변화, 빈곤, 분쟁)를 인식하고 지속가능한 발전을 위해 연대한다.\"@ko .\nex:EconomyLifeGlobal ex:hasCoreIdea ex:EconomyLifeGlobal_CoreIdea_2 .\nex:EconomyLifeGlobal_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"세계 시민 의식\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EconomyLifeGlobal ex:hasContentElement ex:EconomyLifeGlobal_Elem_2_1 .\nex:EconomyLifeGlobal_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"지구촌 환경 문제\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EconomyLifeGlobal ex:hasContentElement ex:EconomyLifeGlobal_Elem_2_2 .\nex:EconomyLifeGlobal_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"국제 협력\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EconomyLifeGlobal ex:hasContentElement ex:EconomyLifeGlobal_Elem_2_3 .\nex:EconomyLifeGlobal_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"가계·기업 경제활동 분석하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EconomyLifeGlobal ex:hasContentElement ex:EconomyLifeGlobal_Skill_1 .\nex:EconomyLifeGlobal_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"지구촌 문제 원인 조사하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EconomyLifeGlobal ex:hasContentElement ex:EconomyLifeGlobal_Skill_2 .\nex:EconomyLifeGlobal_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"캠페인 및 제안서 작성하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:EconomyLifeGlobal ex:hasContentElement ex:EconomyLifeGlobal_Skill_3 .\n\n# [영역] 우리나라의 역사와 문화\nex:HistoryHeritage a ex:LearningArea ;\n    rdfs:label \"우리나라의 역사와 문화\"@ko .\nex:HistoryHeritage_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"우리나라의 역사와 문화 핵심 아이디어 1\"@ko ;\n    ex:description \"우리 역사의 주요 발전 과정과 인물들의 활약을 통해 역사의식과 정체성을 확립한다.\"@ko .\nex:HistoryHeritage ex:hasCoreIdea ex:HistoryHeritage_CoreIdea_1 .\nex:HistoryHeritage_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"선사시대부터 현대까지의 발전\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HistoryHeritage ex:hasContentElement ex:HistoryHeritage_Elem_1_1 .\nex:HistoryHeritage_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"주요 역사적 사건과 인물\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HistoryHeritage ex:hasContentElement ex:HistoryHeritage_Elem_1_2 .\nex:HistoryHeritage_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"국난 극복\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HistoryHeritage ex:hasContentElement ex:HistoryHeritage_Elem_1_3 .\nex:HistoryHeritage_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"우리나라의 역사와 문화 핵심 아이디어 2\"@ko ;\n    ex:description \"역사적 사료와 유물을 비판적으로 검토하며 과거와 현재를 연결하여 조망한다.\"@ko .\nex:HistoryHeritage ex:hasCoreIdea ex:HistoryHeritage_CoreIdea_2 .\nex:HistoryHeritage_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"사료 비판\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HistoryHeritage ex:hasContentElement ex:HistoryHeritage_Elem_2_1 .\nex:HistoryHeritage_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"문화재 보호\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HistoryHeritage ex:hasContentElement ex:HistoryHeritage_Elem_2_2 .\nex:HistoryHeritage_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"역사적 상상력\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HistoryHeritage ex:hasContentElement ex:HistoryHeritage_Elem_2_3 .\nex:HistoryHeritage_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"역사 연표 만들기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HistoryHeritage ex:hasContentElement ex:HistoryHeritage_Skill_1 .\nex:HistoryHeritage_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"사료 비교 분석하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HistoryHeritage ex:hasContentElement ex:HistoryHeritage_Skill_2 .\nex:HistoryHeritage_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"역사적 인물 가상 인터뷰하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HistoryHeritage ex:hasContentElement ex:HistoryHeritage_Skill_3 .\n",
  "수학과.ttl": "@prefix ex:   <https://example.org/curriculum/mathematics#> .\n@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix owl:  <http://www.w3.org/2002/07/owl#> .\n@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .\n@prefix dc:   <http://purl.org/dc/elements/1.1/> .\n\nex:MathematicsCurriculum a owl:Ontology ;\n    dc:title \"2022 개정 초등학교 수학과 교육과정 구조화\"@ko ;\n    dc:description \"2022 개정 초등학교 수학과 영역, 핵심 아이디어, 내용 범주 및 교과 역량을 표현한 온톨로지\"@ko .\n\n# --- RDFS: 클래스 정의 ---\nex:Curriculum a owl:Class ; rdfs:label \"교육과정\"@ko .\nex:Subject a owl:Class ; rdfs:subClassOf ex:Curriculum ; rdfs:label \"교과\"@ko .\nex:LearningArea a owl:Class ; rdfs:label \"내용 영역\"@ko .\nex:CoreIdea a owl:Class ; rdfs:label \"핵심 아이디어\"@ko .\nex:ContentElement a owl:Class ; rdfs:label \"내용 요소\"@ko .\nex:Competency a owl:Class ; rdfs:label \"역량\"@ko .\nex:ProcessSkill a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"과정·기능\"@ko .\nex:ValueAttitude a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"가치·태도\"@ko .\nex:KnowledgeUnderstanding a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"지식·이해\"@ko .\n\n# --- 속성 정의 (Object & Datatype Properties) ---\nex:hasArea a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:LearningArea ; rdfs:label \"포함 영역\"@ko .\nex:hasCoreIdea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:CoreIdea ; rdfs:label \"핵심 아이디어\"@ko .\nex:hasContentElement a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:ContentElement ; rdfs:label \"내용 요소\"@ko .\nex:developsCompetency a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:Competency ; rdfs:label \"함양 역량\"@ko .\nex:relatedToArea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:LearningArea ; rdfs:label \"관련 영역\"@ko .\nex:gradeBand a owl:DatatypeProperty ;\n    rdfs:domain ex:ContentElement ; rdfs:range xsd:string ; rdfs:label \"학년군\"@ko .\nex:description a owl:DatatypeProperty ;\n    rdfs:range xsd:string ; rdfs:label \"설명\"@ko .\n\n# --- OWL: 제약 및 공리 ---\nex:LearningArea owl:disjointWith ex:CoreIdea, ex:ContentElement, ex:Competency .\nex:CoreIdea owl:disjointWith ex:ContentElement, ex:Competency .\nex:KnowledgeUnderstanding owl:disjointWith ex:ProcessSkill, ex:ValueAttitude .\nex:ProcessSkill owl:disjointWith ex:ValueAttitude .\n\n# --- RDF: 교과 개체 ---\nex:Mathematics a ex:Subject ;\n    rdfs:label \"수학\"@ko ;\n    ex:description \"수학적 개념, 원리, 법칙을 이해하고 수학적 사고력과 문제해결력을 길러 합리적으로 판단하는 교과\"@ko ;\n    ex:hasArea ex:NumberOperations, ex:PatternsRelationships, ex:GeometryMeasurement, ex:DataPossibility .\n\n# --- 교과 역량 인스턴스 ---\nex:Comp_1 a ex:Competency ;\n    rdfs:label \"문제해결 역량\"@ko ;\n    ex:description \"해결 방법을 스스로 탐색하고 다양한 전략을 활용하여 문제를 해결하는 역량\"@ko .\nex:Mathematics ex:developsCompetency ex:Comp_1 .\nex:Comp_2 a ex:Competency ;\n    rdfs:label \"추론 역량\"@ko ;\n    ex:description \"수학적 사실을 관찰·귀납·연역적으로 분석하여 정당화하고 수학적으로 사고하는 역량\"@ko .\nex:Mathematics ex:developsCompetency ex:Comp_2 .\nex:Comp_3 a ex:Competency ;\n    rdfs:label \"의사소통 역량\"@ko ;\n    ex:description \"수학적 아이디어를 기호, 문자, 시각 자료 등으로 정확히 표현하고 소통하는 역량\"@ko .\nex:Mathematics ex:developsCompetency ex:Comp_3 .\nex:Comp_4 a ex:Competency ;\n    rdfs:label \"연결 역량\"@ko ;\n    ex:description \"수학의 개념·원리 간의 상호연관성을 파악하고 타 교과 및 실생활과 융합하는 역량\"@ko .\nex:Mathematics ex:developsCompetency ex:Comp_4 .\nex:Comp_5 a ex:Competency ;\n    rdfs:label \"정보처리 역량\"@ko ;\n    ex:description \"다양한 공학적 도구 및 교구를 활용하여 수학적 자료를 탐구하고 분석하는 역량\"@ko .\nex:Mathematics ex:developsCompetency ex:Comp_5 .\n\n# --- 내용 영역 및 핵심 아이디어, 내용 요소 ---\n# [영역] 수와 연산\nex:NumberOperations a ex:LearningArea ;\n    rdfs:label \"수와 연산\"@ko .\nex:NumberOperations_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"수와 연산 핵심 아이디어 1\"@ko ;\n    ex:description \"수는 양의 크기를 수량화하고 체계화하여 나타낸 수학의 기본 언어이다.\"@ko .\nex:NumberOperations ex:hasCoreIdea ex:NumberOperations_CoreIdea_1 .\nex:NumberOperations_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"자연수·분수·소수의 개념\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NumberOperations ex:hasContentElement ex:NumberOperations_Elem_1_1 .\nex:NumberOperations_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"자릿값 원리\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NumberOperations ex:hasContentElement ex:NumberOperations_Elem_1_2 .\nex:NumberOperations_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"수의 대소 비교\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NumberOperations ex:hasContentElement ex:NumberOperations_Elem_1_3 .\nex:NumberOperations_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"수와 연산 핵심 아이디어 2\"@ko ;\n    ex:description \"연산은 수 사이의 관계를 나타내고 문제를 해결하는 연산 감각의 기초이다.\"@ko .\nex:NumberOperations ex:hasCoreIdea ex:NumberOperations_CoreIdea_2 .\nex:NumberOperations_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"사칙연산의 계산 원리\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NumberOperations ex:hasContentElement ex:NumberOperations_Elem_2_1 .\nex:NumberOperations_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"어림하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NumberOperations ex:hasContentElement ex:NumberOperations_Elem_2_2 .\nex:NumberOperations_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"혼합 계산\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NumberOperations ex:hasContentElement ex:NumberOperations_Elem_2_3 .\nex:NumberOperations_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"수 세기 및 자릿값 이해하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NumberOperations ex:hasContentElement ex:NumberOperations_Skill_1 .\nex:NumberOperations_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"사칙계산 원리 조작하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NumberOperations ex:hasContentElement ex:NumberOperations_Skill_2 .\nex:NumberOperations_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"어림셈 및 계산 결과 검산하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NumberOperations ex:hasContentElement ex:NumberOperations_Skill_3 .\n\n# [영역] 도형과 측정\nex:GeometryMeasurement a ex:LearningArea ;\n    rdfs:label \"도형과 측정\"@ko .\nex:GeometryMeasurement_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"도형과 측정 핵심 아이디어 1\"@ko ;\n    ex:description \"평면 및 입체도형은 공간 감각을 기르고 세상의 공간적 형태를 이해하는 틀이다.\"@ko .\nex:GeometryMeasurement ex:hasCoreIdea ex:GeometryMeasurement_CoreIdea_1 .\nex:GeometryMeasurement_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"평면도형의 성질\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GeometryMeasurement ex:hasContentElement ex:GeometryMeasurement_Elem_1_1 .\nex:GeometryMeasurement_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"입체도형의 특징\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GeometryMeasurement ex:hasContentElement ex:GeometryMeasurement_Elem_1_2 .\nex:GeometryMeasurement_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"공간 지각력\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GeometryMeasurement ex:hasContentElement ex:GeometryMeasurement_Elem_1_3 .\nex:GeometryMeasurement_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"도형과 측정 핵심 아이디어 2\"@ko ;\n    ex:description \"측정은 길이, 들이, 무게, 각도, 넓이, 부피 등을 단위와 수치로 수량화하는 과정이다.\"@ko .\nex:GeometryMeasurement ex:hasCoreIdea ex:GeometryMeasurement_CoreIdea_2 .\nex:GeometryMeasurement_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"측정 단위의 이해\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GeometryMeasurement ex:hasContentElement ex:GeometryMeasurement_Elem_2_1 .\nex:GeometryMeasurement_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"어림과 실측\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GeometryMeasurement ex:hasContentElement ex:GeometryMeasurement_Elem_2_2 .\nex:GeometryMeasurement_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"도형의 둘레와 넓이 산출\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GeometryMeasurement ex:hasContentElement ex:GeometryMeasurement_Elem_2_3 .\nex:GeometryMeasurement_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"도형 작도 및 분류하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GeometryMeasurement ex:hasContentElement ex:GeometryMeasurement_Skill_1 .\nex:GeometryMeasurement_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"도형의 합동과 대칭 파악하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GeometryMeasurement ex:hasContentElement ex:GeometryMeasurement_Skill_2 .\nex:GeometryMeasurement_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"측정 도구 사용 및 공식 유도하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:GeometryMeasurement ex:hasContentElement ex:GeometryMeasurement_Skill_3 .\n\n# [영역] 변화와 관계\nex:PatternsRelationships a ex:LearningArea ;\n    rdfs:label \"변화와 관계\"@ko .\nex:PatternsRelationships_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"변화와 관계 핵심 아이디어 1\"@ko ;\n    ex:description \"패턴과 규칙성은 사물과 수의 반복적인 질서를 발견하고 일반화하는 도구이다.\"@ko .\nex:PatternsRelationships ex:hasCoreIdea ex:PatternsRelationships_CoreIdea_1 .\nex:PatternsRelationships_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"규칙 찾기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PatternsRelationships ex:hasContentElement ex:PatternsRelationships_Elem_1_1 .\nex:PatternsRelationships_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"규칙의 수치화 및 표현\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PatternsRelationships ex:hasContentElement ex:PatternsRelationships_Elem_1_2 .\nex:PatternsRelationships_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"무늬 꾸미기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PatternsRelationships ex:hasContentElement ex:PatternsRelationships_Elem_1_3 .\nex:PatternsRelationships_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"변화와 관계 핵심 아이디어 2\"@ko ;\n    ex:description \"비와 비율, 비례식은 두 양 사이의 관계를 상대적 크기로 비교 분석하는 개념이다.\"@ko .\nex:PatternsRelationships ex:hasCoreIdea ex:PatternsRelationships_CoreIdea_2 .\nex:PatternsRelationships_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"비와 비율\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PatternsRelationships ex:hasContentElement ex:PatternsRelationships_Elem_2_1 .\nex:PatternsRelationships_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"백분율\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PatternsRelationships ex:hasContentElement ex:PatternsRelationships_Elem_2_2 .\nex:PatternsRelationships_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"비례배분과 반비례\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PatternsRelationships ex:hasContentElement ex:PatternsRelationships_Elem_2_3 .\nex:PatternsRelationships_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"규칙성 탐색 및 확장하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PatternsRelationships ex:hasContentElement ex:PatternsRelationships_Skill_1 .\nex:PatternsRelationships_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"비율 계산하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PatternsRelationships ex:hasContentElement ex:PatternsRelationships_Skill_2 .\nex:PatternsRelationships_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"대응 관계식 세우기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PatternsRelationships ex:hasContentElement ex:PatternsRelationships_Skill_3 .\n\n# [영역] 자료와 가능성\nex:DataPossibility a ex:LearningArea ;\n    rdfs:label \"자료와 가능성\"@ko .\nex:DataPossibility_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"자료와 가능성 핵심 아이디어 1\"@ko ;\n    ex:description \"자료의 수집, 분류, 정리는 통계적 문제 해결을 위한 필수적 탐구 과정이다.\"@ko .\nex:DataPossibility ex:hasCoreIdea ex:DataPossibility_CoreIdea_1 .\nex:DataPossibility_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"표와 막대·꺾은선·원그래프\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DataPossibility ex:hasContentElement ex:DataPossibility_Elem_1_1 .\nex:DataPossibility_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"자료 분류\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DataPossibility ex:hasContentElement ex:DataPossibility_Elem_1_2 .\nex:DataPossibility_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"평균 구하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DataPossibility ex:hasContentElement ex:DataPossibility_Elem_1_3 .\nex:DataPossibility_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"자료와 가능성 핵심 아이디어 2\"@ko ;\n    ex:description \"가능성은 미래의 불확실한 사건에 대한 논리적 예측과 확률적 사고를 가능하게 한다.\"@ko .\nex:DataPossibility ex:hasCoreIdea ex:DataPossibility_CoreIdea_2 .\nex:DataPossibility_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"일어날 가능성 표현\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DataPossibility ex:hasContentElement ex:DataPossibility_Elem_2_1 .\nex:DataPossibility_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"사건의 가짓수\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DataPossibility ex:hasContentElement ex:DataPossibility_Elem_2_2 .\nex:DataPossibility_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"자료의 해석과 비판\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DataPossibility ex:hasContentElement ex:DataPossibility_Elem_2_3 .\nex:DataPossibility_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"자료 수집 및 그래프 변환하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DataPossibility ex:hasContentElement ex:DataPossibility_Skill_1 .\nex:DataPossibility_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"통계 표와 그래프 해석하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DataPossibility ex:hasContentElement ex:DataPossibility_Skill_2 .\nex:DataPossibility_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"사건 가능성 판단하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DataPossibility ex:hasContentElement ex:DataPossibility_Skill_3 .\n",
  "실과.ttl": "@prefix ex:   <https://example.org/curriculum/practical-arts#> .\n@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix owl:  <http://www.w3.org/2002/07/owl#> .\n@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .\n@prefix dc:   <http://purl.org/dc/elements/1.1/> .\n\nex:PracticalArtsCurriculum a owl:Ontology ;\n    dc:title \"2022 개정 초등학교 실과 교육과정 구조화\"@ko ;\n    dc:description \"2022 개정 초등학교 실과 영역, 핵심 아이디어, 내용 범주 및 교과 역량을 표현한 온톨로지\"@ko .\n\n# --- RDFS: 클래스 정의 ---\nex:Curriculum a owl:Class ; rdfs:label \"교육과정\"@ko .\nex:Subject a owl:Class ; rdfs:subClassOf ex:Curriculum ; rdfs:label \"교과\"@ko .\nex:LearningArea a owl:Class ; rdfs:label \"내용 영역\"@ko .\nex:CoreIdea a owl:Class ; rdfs:label \"핵심 아이디어\"@ko .\nex:ContentElement a owl:Class ; rdfs:label \"내용 요소\"@ko .\nex:Competency a owl:Class ; rdfs:label \"역량\"@ko .\nex:ProcessSkill a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"과정·기능\"@ko .\nex:ValueAttitude a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"가치·태도\"@ko .\nex:KnowledgeUnderstanding a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"지식·이해\"@ko .\n\n# --- 속성 정의 (Object & Datatype Properties) ---\nex:hasArea a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:LearningArea ; rdfs:label \"포함 영역\"@ko .\nex:hasCoreIdea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:CoreIdea ; rdfs:label \"핵심 아이디어\"@ko .\nex:hasContentElement a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:ContentElement ; rdfs:label \"내용 요소\"@ko .\nex:developsCompetency a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:Competency ; rdfs:label \"함양 역량\"@ko .\nex:relatedToArea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:LearningArea ; rdfs:label \"관련 영역\"@ko .\nex:gradeBand a owl:DatatypeProperty ;\n    rdfs:domain ex:ContentElement ; rdfs:range xsd:string ; rdfs:label \"학년군\"@ko .\nex:description a owl:DatatypeProperty ;\n    rdfs:range xsd:string ; rdfs:label \"설명\"@ko .\n\n# --- OWL: 제약 및 공리 ---\nex:LearningArea owl:disjointWith ex:CoreIdea, ex:ContentElement, ex:Competency .\nex:CoreIdea owl:disjointWith ex:ContentElement, ex:Competency .\nex:KnowledgeUnderstanding owl:disjointWith ex:ProcessSkill, ex:ValueAttitude .\nex:ProcessSkill owl:disjointWith ex:ValueAttitude .\n\n# --- RDF: 교과 개체 ---\nex:PracticalArts a ex:Subject ;\n    rdfs:label \"실과\"@ko ;\n    ex:description \"가정과 기술, 디지털 정보 사회에서의 실생활 능력을 기르고 자립적인 삶과 창의적 메이커 능력을 함양하는 교과\"@ko ;\n    ex:hasArea ex:HumanDevelopmentLiving, ex:LifeResourcesLivingEnvironment, ex:TechnologyWorldMaking, ex:SustainableTechConvergence, ex:DigitalInformationTechnology .\n\n# --- 교과 역량 인스턴스 ---\nex:Comp_1 a ex:Competency ;\n    rdfs:label \"관계 형성 및 자기관리 역량\"@ko ;\n    ex:description \"자신과 가족의 건강한 발달을 도모하고 균형 잡힌 생활을 설계하는 역량\"@ko .\nex:PracticalArts ex:developsCompetency ex:Comp_1 .\nex:Comp_2 a ex:Competency ;\n    rdfs:label \"실천적 문제 해결 역량\"@ko ;\n    ex:description \"일상생활 속 의식주 및 자원 관리 문제를 창의적·비판적으로 해결하는 역량\"@ko .\nex:PracticalArts ex:developsCompetency ex:Comp_2 .\nex:Comp_3 a ex:Competency ;\n    rdfs:label \"기술적 문제 해결 역량\"@ko ;\n    ex:description \"기술적 지식과 실천 도구를 활용하여 유용한 발명품 및 구조물을 설계·제작하는 역량\"@ko .\nex:PracticalArts ex:developsCompetency ex:Comp_3 .\nex:Comp_4 a ex:Competency ;\n    rdfs:label \"기술 시스템 역량\"@ko ;\n    ex:description \"생명 기술, 수송 기술 등의 원리를 이해하고 지속가능한 시스템을 탐색하는 역량\"@ko .\nex:PracticalArts ex:developsCompetency ex:Comp_4 .\nex:Comp_5 a ex:Competency ;\n    rdfs:label \"디지털 소양\"@ko ;\n    ex:description \"소프트웨어와 인공지능 기초 원리를 이해하고 알고리즘을 설계하여 프로그래밍하는 역량\"@ko .\nex:PracticalArts ex:developsCompetency ex:Comp_5 .\n\n# --- 내용 영역 및 핵심 아이디어, 내용 요소 ---\n# [영역] 인간 발달과 가족\nex:HumanDevelopmentLiving a ex:LearningArea ;\n    rdfs:label \"인간 발달과 주도적 삶\"@ko .\nex:HumanDevelopmentLiving_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"인간 발달과 가족 핵심 아이디어 1\"@ko ;\n    ex:description \"인간은 생애주기에 따라 발달하며 가족은 상호존중과 돌봄의 공간이다.\"@ko .\nex:HumanDevelopmentLiving ex:hasCoreIdea ex:HumanDevelopmentLiving_CoreIdea_1 .\nex:HumanDevelopmentLiving_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"아동기 신체·정서 발달\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HumanDevelopmentLiving ex:hasContentElement ex:HumanDevelopmentLiving_Elem_1_1 .\nex:HumanDevelopmentLiving_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"가족의 역할과 배려\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HumanDevelopmentLiving ex:hasContentElement ex:HumanDevelopmentLiving_Elem_1_2 .\nex:HumanDevelopmentLiving_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"소통하는 가정\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HumanDevelopmentLiving ex:hasContentElement ex:HumanDevelopmentLiving_Elem_1_3 .\nex:HumanDevelopmentLiving_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"인간 발달과 가족 핵심 아이디어 2\"@ko ;\n    ex:description \"균형 잡힌 식생활과 바른 의생활은 개인의 건강과 지속가능한 환경에 기여한다.\"@ko .\nex:HumanDevelopmentLiving ex:hasCoreIdea ex:HumanDevelopmentLiving_CoreIdea_2 .\nex:HumanDevelopmentLiving_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"균형 잡힌 식사\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HumanDevelopmentLiving ex:hasContentElement ex:HumanDevelopmentLiving_Elem_2_1 .\nex:HumanDevelopmentLiving_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"간단한 조리 실습\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeResourcesLivingEnvironment ex:hasContentElement ex:HumanDevelopmentLiving_Elem_2_2 .\nex:HumanDevelopmentLiving_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"옷 관리와 바느질\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeResourcesLivingEnvironment ex:hasContentElement ex:HumanDevelopmentLiving_Elem_2_3 .\nex:HumanDevelopmentLiving_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"영양소 분석 및 식단 계획하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HumanDevelopmentLiving ex:hasContentElement ex:HumanDevelopmentLiving_Skill_1 .\nex:HumanDevelopmentLiving_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"간단한 조리 도구 다루기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeResourcesLivingEnvironment ex:hasContentElement ex:HumanDevelopmentLiving_Skill_2 .\nex:HumanDevelopmentLiving_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"손바느질 및 의복 수선하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeResourcesLivingEnvironment ex:hasContentElement ex:HumanDevelopmentLiving_Skill_3 .\n\n# [영역] 생활 자원과 생활환경\nex:LifeResourcesLivingEnvironment a ex:LearningArea ;\n    rdfs:label \"생활환경과 지속가능한 선택\"@ko .\nex:LifeResourcesLivingEnvironment_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"생활 자원과 생활환경 핵심 아이디어 1\"@ko ;\n    ex:description \"시간과 용돈 등 생활 자원을 계획적으로 관리하여 합리적인 소비를 실천한다.\"@ko .\nex:LifeResourcesLivingEnvironment ex:hasCoreIdea ex:LifeResourcesLivingEnvironment_CoreIdea_1 .\nex:LifeResourcesLivingEnvironment_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"시간 관리\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeResourcesLivingEnvironment ex:hasContentElement ex:LifeResourcesLivingEnvironment_Elem_1_1 .\nex:LifeResourcesLivingEnvironment_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"용돈 기입장\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeResourcesLivingEnvironment ex:hasContentElement ex:LifeResourcesLivingEnvironment_Elem_1_2 .\nex:LifeResourcesLivingEnvironment_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"친환경 소비\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeResourcesLivingEnvironment ex:hasContentElement ex:LifeResourcesLivingEnvironment_Elem_1_3 .\nex:LifeResourcesLivingEnvironment_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"생활 자원과 생활환경 핵심 아이디어 2\"@ko ;\n    ex:description \"쾌적하고 안전한 주거 환경을 유지하며 자원 재활용을 실천한다.\"@ko .\nex:LifeResourcesLivingEnvironment ex:hasCoreIdea ex:LifeResourcesLivingEnvironment_CoreIdea_2 .\nex:LifeResourcesLivingEnvironment_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"정리와 수납\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeResourcesLivingEnvironment ex:hasContentElement ex:LifeResourcesLivingEnvironment_Elem_2_1 .\nex:LifeResourcesLivingEnvironment_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"생활 쓰레기 분리배출\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeResourcesLivingEnvironment ex:hasContentElement ex:LifeResourcesLivingEnvironment_Elem_2_2 .\nex:LifeResourcesLivingEnvironment_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"안전사고 예방\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeResourcesLivingEnvironment ex:hasContentElement ex:LifeResourcesLivingEnvironment_Elem_2_3 .\nex:LifeResourcesLivingEnvironment_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"생활 자원 계획표 수립하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeResourcesLivingEnvironment ex:hasContentElement ex:LifeResourcesLivingEnvironment_Skill_1 .\nex:LifeResourcesLivingEnvironment_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"정리정돈 실습하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeResourcesLivingEnvironment ex:hasContentElement ex:LifeResourcesLivingEnvironment_Skill_2 .\nex:LifeResourcesLivingEnvironment_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"자원 재활용 프로젝트 수행하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:LifeResourcesLivingEnvironment ex:hasContentElement ex:LifeResourcesLivingEnvironment_Skill_3 .\n\n# [영역] 기술의 세계와 메이킹\nex:TechnologyWorldMaking a ex:LearningArea ;\n    rdfs:label \"기술적 문제해결과 혁신\"@ko .\nex:TechnologyWorldMaking_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"기술의 세계와 메이킹 핵심 아이디어 1\"@ko ;\n    ex:description \"기술은 인간 생활의 문제를 해결하고 편익을 증진하는 창의적 산물이다.\"@ko .\nex:TechnologyWorldMaking ex:hasCoreIdea ex:TechnologyWorldMaking_CoreIdea_1 .\nex:TechnologyWorldMaking_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"기술의 발전과 발명\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:TechnologyWorldMaking ex:hasContentElement ex:TechnologyWorldMaking_Elem_1_1 .\nex:TechnologyWorldMaking_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"목재·플라스틱 재료 활용\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:TechnologyWorldMaking ex:hasContentElement ex:TechnologyWorldMaking_Elem_1_2 .\nex:TechnologyWorldMaking_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"창의적 제품 구상\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:TechnologyWorldMaking ex:hasContentElement ex:TechnologyWorldMaking_Elem_1_3 .\nex:TechnologyWorldMaking_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"기술의 세계와 메이킹 핵심 아이디어 2\"@ko ;\n    ex:description \"동식물 자원을 친환경적으로 기르고 활용하는 생명 기술의 가치를 인식한다.\"@ko .\nex:TechnologyWorldMaking ex:hasCoreIdea ex:TechnologyWorldMaking_CoreIdea_2 .\nex:TechnologyWorldMaking_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"식물 가꾸기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SustainableTechConvergence ex:hasContentElement ex:TechnologyWorldMaking_Elem_2_1 .\nex:TechnologyWorldMaking_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"동물 돌보기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SustainableTechConvergence ex:hasContentElement ex:TechnologyWorldMaking_Elem_2_2 .\nex:TechnologyWorldMaking_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"생명 자원의 이용\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SustainableTechConvergence ex:hasContentElement ex:TechnologyWorldMaking_Elem_2_3 .\nex:TechnologyWorldMaking_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"아이디어 스케치하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:TechnologyWorldMaking ex:hasContentElement ex:TechnologyWorldMaking_Skill_1 .\nex:TechnologyWorldMaking_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"생활용품 제작 도구 조작하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:TechnologyWorldMaking ex:hasContentElement ex:TechnologyWorldMaking_Skill_2 .\nex:TechnologyWorldMaking_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"재배 및 사육 일지 작성하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SustainableTechConvergence ex:hasContentElement ex:TechnologyWorldMaking_Skill_3 .\n\n# [영역] 디지털과 정보 기술\nex:DigitalInformationTechnology a ex:LearningArea ;\n    rdfs:label \"디지털 사회와 인공지능\"@ko .\nex:DigitalInformationTechnology_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"디지털과 정보 기술 핵심 아이디어 1\"@ko ;\n    ex:description \"소프트웨어와 인공지능은 데이터와 알고리즘을 기반으로 복잡한 문제를 자동화한다.\"@ko .\nex:DigitalInformationTechnology ex:hasCoreIdea ex:DigitalInformationTechnology_CoreIdea_1 .\nex:DigitalInformationTechnology_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"알고리즘의 개념\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DigitalInformationTechnology ex:hasContentElement ex:DigitalInformationTechnology_Elem_1_1 .\nex:DigitalInformationTechnology_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"블록 코딩(순차·선택·반복)\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DigitalInformationTechnology ex:hasContentElement ex:DigitalInformationTechnology_Elem_1_2 .\nex:DigitalInformationTechnology_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"인공지능의 이해\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DigitalInformationTechnology ex:hasContentElement ex:DigitalInformationTechnology_Elem_1_3 .\nex:DigitalInformationTechnology_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"디지털과 정보 기술 핵심 아이디어 2\"@ko ;\n    ex:description \"정보통신윤리와 저작권을 준수하며 안전하고 책임감 있게 디지털 사회에 참여한다.\"@ko .\nex:DigitalInformationTechnology ex:hasCoreIdea ex:DigitalInformationTechnology_CoreIdea_2 .\nex:DigitalInformationTechnology_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"개인정보 보호\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DigitalInformationTechnology ex:hasContentElement ex:DigitalInformationTechnology_Elem_2_1 .\nex:DigitalInformationTechnology_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"저작권 준수\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DigitalInformationTechnology ex:hasContentElement ex:DigitalInformationTechnology_Elem_2_2 .\nex:DigitalInformationTechnology_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"사이버 폭력 예방\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DigitalInformationTechnology ex:hasContentElement ex:DigitalInformationTechnology_Elem_2_3 .\nex:DigitalInformationTechnology_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"알고리즘 순서도 작성하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DigitalInformationTechnology ex:hasContentElement ex:DigitalInformationTechnology_Skill_1 .\nex:DigitalInformationTechnology_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"엔트리/스크래치 프로그래밍하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DigitalInformationTechnology ex:hasContentElement ex:DigitalInformationTechnology_Skill_2 .\nex:DigitalInformationTechnology_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"디지털 콘텐츠 제작하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:DigitalInformationTechnology ex:hasContentElement ex:DigitalInformationTechnology_Skill_3 .\n\n# [영역] 지속가능한 기술과 융합\nex:SustainableTechConvergence a ex:LearningArea ;\n    rdfs:label \"지속가능한 기술과 융합\"@ko .\nex:SustainableTechConvergence_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"지속가능한 기술과 융합 핵심 아이디어 1\"@ko ;\n    ex:description \"건설, 로봇, 생명 기술은 지속가능한 생활을 위해 서로 융합하며 발전한다.\"@ko .\nex:SustainableTechConvergence ex:hasCoreIdea ex:SustainableTechConvergence_CoreIdea_1 .\nex:SustainableTechConvergence_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"친환경 건설 구조물\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SustainableTechConvergence ex:hasContentElement ex:SustainableTechConvergence_Elem_1_1 .\nex:SustainableTechConvergence_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"로봇의 구조와 작동\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SustainableTechConvergence ex:hasContentElement ex:SustainableTechConvergence_Elem_1_2 .\nex:SustainableTechConvergence_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"간단한 로봇 만들고 동작시키기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SustainableTechConvergence ex:hasContentElement ex:SustainableTechConvergence_Skill_1 .\nex:SustainableTechConvergence_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"동식물 기르고 가꾸기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SustainableTechConvergence ex:hasContentElement ex:SustainableTechConvergence_Skill_2 .\n",
  "영어과.ttl": "@prefix ex:   <https://example.org/curriculum/english#> .\n@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix owl:  <http://www.w3.org/2002/07/owl#> .\n@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .\n@prefix dc:   <http://purl.org/dc/elements/1.1/> .\n\nex:EnglishCurriculum a owl:Ontology ;\n    dc:title \"2022 개정 초등학교 영어과 교육과정 구조화\"@ko ;\n    dc:description \"2022 개정 초등학교 영어과 영역, 핵심 아이디어, 내용 범주 및 교과 역량을 표현한 온톨로지\"@ko .\n\n# --- RDFS: 클래스 정의 ---\nex:Curriculum a owl:Class ; rdfs:label \"교육과정\"@ko .\nex:Subject a owl:Class ; rdfs:subClassOf ex:Curriculum ; rdfs:label \"교과\"@ko .\nex:LearningArea a owl:Class ; rdfs:label \"내용 영역\"@ko .\nex:CoreIdea a owl:Class ; rdfs:label \"핵심 아이디어\"@ko .\nex:ContentElement a owl:Class ; rdfs:label \"내용 요소\"@ko .\nex:Competency a owl:Class ; rdfs:label \"역량\"@ko .\nex:ProcessSkill a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"과정·기능\"@ko .\nex:ValueAttitude a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"가치·태도\"@ko .\nex:KnowledgeUnderstanding a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"지식·이해\"@ko .\n\n# --- 속성 정의 (Object & Datatype Properties) ---\nex:hasArea a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:LearningArea ; rdfs:label \"포함 영역\"@ko .\nex:hasCoreIdea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:CoreIdea ; rdfs:label \"핵심 아이디어\"@ko .\nex:hasContentElement a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:ContentElement ; rdfs:label \"내용 요소\"@ko .\nex:developsCompetency a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:Competency ; rdfs:label \"함양 역량\"@ko .\nex:relatedToArea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:LearningArea ; rdfs:label \"관련 영역\"@ko .\nex:gradeBand a owl:DatatypeProperty ;\n    rdfs:domain ex:ContentElement ; rdfs:range xsd:string ; rdfs:label \"학년군\"@ko .\nex:description a owl:DatatypeProperty ;\n    rdfs:range xsd:string ; rdfs:label \"설명\"@ko .\n\n# --- OWL: 제약 및 공리 ---\nex:LearningArea owl:disjointWith ex:CoreIdea, ex:ContentElement, ex:Competency .\nex:CoreIdea owl:disjointWith ex:ContentElement, ex:Competency .\nex:KnowledgeUnderstanding owl:disjointWith ex:ProcessSkill, ex:ValueAttitude .\nex:ProcessSkill owl:disjointWith ex:ValueAttitude .\n\n# --- RDF: 교과 개체 ---\nex:English a ex:Subject ;\n    rdfs:label \"영어\"@ko ;\n    ex:description \"기초적인 영어 의사소통 능력을 기르고 다양한 세계 문화를 이해하여 글로벌 역량을 함양하는 교과\"@ko ;\n    ex:hasArea ex:ReceptiveSkills, ex:ProductiveSkills .\n\n# --- 교과 역량 인스턴스 ---\nex:Comp_1 a ex:Competency ;\n    rdfs:label \"영어 의사소통 역량\"@ko ;\n    ex:description \"일상생활 속 기초 영어를 듣고 말하고 읽고 쓰며 의미를 주고받는 역량\"@ko .\nex:English ex:developsCompetency ex:Comp_1 .\nex:Comp_2 a ex:Competency ;\n    rdfs:label \"자기관리 역량\"@ko ;\n    ex:description \"영어 학습에 대한 흥미와 자신감을 가지고 자기주도적으로 학습을 실천하는 역량\"@ko .\nex:English ex:developsCompetency ex:Comp_2 .\nex:Comp_3 a ex:Competency ;\n    rdfs:label \"공동체 역량\"@ko ;\n    ex:description \"글로벌 사회의 구성원으로서 세계 다양한 문화를 편견 없이 수용하고 존중하는 역량\"@ko .\nex:English ex:developsCompetency ex:Comp_3 .\nex:Comp_4 a ex:Competency ;\n    rdfs:label \"지식정보처리 역량\"@ko ;\n    ex:description \"다양한 영어 텍스트와 디지털 도구를 활용하여 필요한 정보를 탐색·활용하는 역량\"@ko .\nex:English ex:developsCompetency ex:Comp_4 .\n\n# --- 내용 영역 및 핵심 아이디어, 내용 요소 ---\n# [영역] 이해(Listening & Reading)\nex:ReceptiveSkills a ex:LearningArea ;\n    rdfs:label \"이해(Listening & Reading)\"@ko .\nex:ReceptiveSkills_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"이해(Listening & Reading) 핵심 아이디어 1\"@ko ;\n    ex:description \"음성 언어와 문자 언어로 제시되는 기초적인 영어 표현을 듣고 읽으며 맥락을 파악한다.\"@ko .\nex:ReceptiveSkills ex:hasCoreIdea ex:ReceptiveSkills_CoreIdea_1 .\nex:ReceptiveSkills_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"알파벳과 파닉스 소리 규칙\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ReceptiveSkills ex:hasContentElement ex:ReceptiveSkills_Elem_1_1 .\nex:ReceptiveSkills_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"기초 낱말과 짧은 문장 이해\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ReceptiveSkills ex:hasContentElement ex:ReceptiveSkills_Elem_1_2 .\nex:ReceptiveSkills_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"그림 단서를 활용한 읽기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ReceptiveSkills ex:hasContentElement ex:ReceptiveSkills_Elem_1_3 .\nex:ReceptiveSkills_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"이해(Listening & Reading) 핵심 아이디어 2\"@ko ;\n    ex:description \"일상생활 속 대화, 쉬운 이야기, 안내문에서 주요 정보와 세부 내용을 추출한다.\"@ko .\nex:ReceptiveSkills ex:hasCoreIdea ex:ReceptiveSkills_CoreIdea_2 .\nex:ReceptiveSkills_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"주제 및 중심 내용 파악\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ReceptiveSkills ex:hasContentElement ex:ReceptiveSkills_Elem_2_1 .\nex:ReceptiveSkills_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"지시문 수행하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ReceptiveSkills ex:hasContentElement ex:ReceptiveSkills_Elem_2_2 .\nex:ReceptiveSkills_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"육하원칙(Wh-questions) 정보 파악\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ReceptiveSkills ex:hasContentElement ex:ReceptiveSkills_Elem_2_3 .\nex:ReceptiveSkills_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"소리와 철자 식별하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ReceptiveSkills ex:hasContentElement ex:ReceptiveSkills_Skill_1 .\nex:ReceptiveSkills_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"그림과 텍스트 연결하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ReceptiveSkills ex:hasContentElement ex:ReceptiveSkills_Skill_2 .\nex:ReceptiveSkills_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"음성 자료의 핵심어 파악하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ReceptiveSkills ex:hasContentElement ex:ReceptiveSkills_Skill_3 .\nex:ReceptiveSkills_Skill_4 a ex:ProcessSkill ;\n    rdfs:label \"짧은 글 읽고 질문에 답하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ReceptiveSkills ex:hasContentElement ex:ReceptiveSkills_Skill_4 .\n\n# [영역] 표현(Speaking & Writing)\nex:ProductiveSkills a ex:LearningArea ;\n    rdfs:label \"표현(Speaking & Writing)\"@ko .\nex:ProductiveSkills_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"표현(Speaking & Writing) 핵심 아이디어 1\"@ko ;\n    ex:description \"기초적인 낱말과 어구를 활용하여 일상적인 주제에 관해 묻고 답하며 말한다.\"@ko .\nex:ProductiveSkills ex:hasCoreIdea ex:ProductiveSkills_CoreIdea_1 .\nex:ProductiveSkills_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"인사하기 및 자기소개\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ProductiveSkills ex:hasContentElement ex:ProductiveSkills_Elem_1_1 .\nex:ProductiveSkills_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"주변 사물과 사람 묘사\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ProductiveSkills ex:hasContentElement ex:ProductiveSkills_Elem_1_2 .\nex:ProductiveSkills_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"감정과 상태 표현\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ProductiveSkills ex:hasContentElement ex:ProductiveSkills_Elem_1_3 .\nex:ProductiveSkills_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"표현(Speaking & Writing) 핵심 아이디어 2\"@ko ;\n    ex:description \"철자 규칙에 맞추어 낱말을 바르게 쓰고, 간단한 문장으로 자신의 생각이나 일과를 쓴다.\"@ko .\nex:ProductiveSkills ex:hasCoreIdea ex:ProductiveSkills_CoreIdea_2 .\nex:ProductiveSkills_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"알파벳 대소문자 바르게 쓰기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ProductiveSkills ex:hasContentElement ex:ProductiveSkills_Elem_2_1 .\nex:ProductiveSkills_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"낱말 철자 쓰기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ProductiveSkills ex:hasContentElement ex:ProductiveSkills_Elem_2_2 .\nex:ProductiveSkills_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"짧은 카드나 메모 작성\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ProductiveSkills ex:hasContentElement ex:ProductiveSkills_Elem_2_3 .\nex:ProductiveSkills_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"정확한 발음과 억양으로 따라 말하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ProductiveSkills ex:hasContentElement ex:ProductiveSkills_Skill_1 .\nex:ProductiveSkills_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"짝 활동으로 묻고 답하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ProductiveSkills ex:hasContentElement ex:ProductiveSkills_Skill_2 .\nex:ProductiveSkills_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"철자 쓰기 및 단어 완성하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ProductiveSkills ex:hasContentElement ex:ProductiveSkills_Skill_3 .\nex:ProductiveSkills_Skill_4 a ex:ProcessSkill ;\n    rdfs:label \"예시문을 활용하여 짧은 문장 쓰기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ProductiveSkills ex:hasContentElement ex:ProductiveSkills_Skill_4 .\n\n# [영역] 상호작용 및 문화(Interaction & Culture)\nex:SocioCulturalAspects_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"영어권 문화의 일상생활\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ReceptiveSkills ex:hasContentElement ex:SocioCulturalAspects_Elem_1_1 .\nex:SocioCulturalAspects_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"세계 명절과 풍습\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ReceptiveSkills ex:hasContentElement ex:SocioCulturalAspects_Elem_1_2 .\nex:SocioCulturalAspects_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"언어 예절과 제스처\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ProductiveSkills ex:hasContentElement ex:SocioCulturalAspects_Elem_1_3 .\nex:SocioCulturalAspects_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"문화 다양성 존중\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ReceptiveSkills ex:hasContentElement ex:SocioCulturalAspects_Elem_2_1 .\nex:SocioCulturalAspects_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"글로벌 에티켓\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ProductiveSkills ex:hasContentElement ex:SocioCulturalAspects_Elem_2_2 .\nex:SocioCulturalAspects_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"상호문화적 공감\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ReceptiveSkills ex:hasContentElement ex:SocioCulturalAspects_Elem_2_3 .\nex:SocioCulturalAspects_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"세계 문화 차이 비교하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ReceptiveSkills ex:hasContentElement ex:SocioCulturalAspects_Skill_1 .\nex:SocioCulturalAspects_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"상황에 맞는 인사 예절 실천하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ProductiveSkills ex:hasContentElement ex:SocioCulturalAspects_Skill_2 .\nex:SocioCulturalAspects_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"문화 소개 자료 만들기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ProductiveSkills ex:hasContentElement ex:SocioCulturalAspects_Skill_3 .\n",
  "음악과.ttl": "@prefix ex:   <https://example.org/curriculum/music#> .\n@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix owl:  <http://www.w3.org/2002/07/owl#> .\n@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .\n@prefix dc:   <http://purl.org/dc/elements/1.1/> .\n\nex:MusicCurriculum a owl:Ontology ;\n    dc:title \"2022 개정 초등학교 음악과 교육과정 구조화\"@ko ;\n    dc:description \"2022 개정 초등학교 음악과 영역, 핵심 아이디어, 내용 범주 및 교과 역량을 표현한 온톨로지\"@ko .\n\n# --- RDFS: 클래스 정의 ---\nex:Curriculum a owl:Class ; rdfs:label \"교육과정\"@ko .\nex:Subject a owl:Class ; rdfs:subClassOf ex:Curriculum ; rdfs:label \"교과\"@ko .\nex:LearningArea a owl:Class ; rdfs:label \"내용 영역\"@ko .\nex:CoreIdea a owl:Class ; rdfs:label \"핵심 아이디어\"@ko .\nex:ContentElement a owl:Class ; rdfs:label \"내용 요소\"@ko .\nex:Competency a owl:Class ; rdfs:label \"역량\"@ko .\nex:ProcessSkill a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"과정·기능\"@ko .\nex:ValueAttitude a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"가치·태도\"@ko .\nex:KnowledgeUnderstanding a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"지식·이해\"@ko .\n\n# --- 속성 정의 (Object & Datatype Properties) ---\nex:hasArea a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:LearningArea ; rdfs:label \"포함 영역\"@ko .\nex:hasCoreIdea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:CoreIdea ; rdfs:label \"핵심 아이디어\"@ko .\nex:hasContentElement a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:ContentElement ; rdfs:label \"내용 요소\"@ko .\nex:developsCompetency a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:Competency ; rdfs:label \"함양 역량\"@ko .\nex:relatedToArea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:LearningArea ; rdfs:label \"관련 영역\"@ko .\nex:gradeBand a owl:DatatypeProperty ;\n    rdfs:domain ex:ContentElement ; rdfs:range xsd:string ; rdfs:label \"학년군\"@ko .\nex:description a owl:DatatypeProperty ;\n    rdfs:range xsd:string ; rdfs:label \"설명\"@ko .\n\n# --- OWL: 제약 및 공리 ---\nex:LearningArea owl:disjointWith ex:CoreIdea, ex:ContentElement, ex:Competency .\nex:CoreIdea owl:disjointWith ex:ContentElement, ex:Competency .\nex:KnowledgeUnderstanding owl:disjointWith ex:ProcessSkill, ex:ValueAttitude .\nex:ProcessSkill owl:disjointWith ex:ValueAttitude .\n\n# --- RDF: 교과 개체 ---\nex:Music a ex:Subject ;\n    rdfs:label \"음악\"@ko ;\n    ex:description \"음악적 감수성과 창의적 표현력을 기르고 음악 문화를 향유하며 소통하는 교과\"@ko ;\n    ex:hasArea ex:MusicExpression, ex:MusicAppreciation, ex:MusicCreation .\n\n# --- 교과 역량 인스턴스 ---\nex:Comp_1 a ex:Competency ;\n    rdfs:label \"음악적 감수성 역량\"@ko ;\n    ex:description \"음악의 요소와 아름다움을 오감으로 느끼고 반응하는 역량\"@ko .\nex:Music ex:developsCompetency ex:Comp_1 .\nex:Comp_2 a ex:Competency ;\n    rdfs:label \"음악적 창의·융합 사고 역량\"@ko ;\n    ex:description \"음악 요소를 바탕으로 새로운 음악을 창작하고 타 분야와 융합하는 역량\"@ko .\nex:Music ex:developsCompetency ex:Comp_2 .\nex:Comp_3 a ex:Competency ;\n    rdfs:label \"음악적 소통 역량\"@ko ;\n    ex:description \"음악을 통해 자신의 생각과 감정을 표현하고 타인과 공감하며 교류하는 역량\"@ko .\nex:Music ex:developsCompetency ex:Comp_3 .\nex:Comp_4 a ex:Competency ;\n    rdfs:label \"문화적 공동체 역량\"@ko ;\n    ex:description \"전통음악 및 세계 다양한 음악 문화를 존중하고 음악 활동에 참여하는 역량\"@ko .\nex:Music ex:developsCompetency ex:Comp_4 .\n\n# --- 내용 영역 및 핵심 아이디어, 내용 요소 ---\n# [영역] 연주(가창·기악)\nex:MusicExpression a ex:LearningArea ;\n    rdfs:label \"연주\"@ko .\nex:MusicExpression_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"연주(가창·기악) 핵심 아이디어 1\"@ko ;\n    ex:description \"노래 부르기와 악기 연주는 음악 요소를 신체와 악기로 구현하는 표현 활동이다.\"@ko .\nex:MusicExpression ex:hasCoreIdea ex:MusicExpression_CoreIdea_1 .\nex:MusicExpression_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"바른 발성과 호흡\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicExpression ex:hasContentElement ex:MusicExpression_Elem_1_1 .\nex:MusicExpression_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"다양한 악기 주법(리코더, 실로폰, 장구)\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicExpression ex:hasContentElement ex:MusicExpression_Elem_1_2 .\nex:MusicExpression_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"앙상블과 하모니\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicExpression ex:hasContentElement ex:MusicExpression_Elem_1_3 .\nex:MusicExpression_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"연주(가창·기악) 핵심 아이디어 2\"@ko ;\n    ex:description \"악곡의 분위기와 특징을 살려 감정을 담아 능동적으로 연주한다.\"@ko .\nex:MusicExpression ex:hasCoreIdea ex:MusicExpression_CoreIdea_2 .\nex:MusicExpression_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"셈여림과 빠르기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicExpression ex:hasContentElement ex:MusicExpression_Elem_2_1 .\nex:MusicExpression_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"장단과 리듬꼴\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicExpression ex:hasContentElement ex:MusicExpression_Elem_2_2 .\nex:MusicExpression_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"협주와 화음\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicExpression ex:hasContentElement ex:MusicExpression_Elem_2_3 .\nex:MusicExpression_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"악보 읽고 계이름 부르기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicExpression ex:hasContentElement ex:MusicExpression_Skill_1 .\nex:MusicExpression_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"악기 주법 익혀 연주하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicExpression ex:hasContentElement ex:MusicExpression_Skill_2 .\nex:MusicExpression_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"합창 및 합주 호흡 맞추기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicExpression ex:hasContentElement ex:MusicExpression_Skill_3 .\n\n# [영역] 창작\nex:MusicCreation a ex:LearningArea ;\n    rdfs:label \"창작\"@ko .\nex:MusicCreation_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"창작 핵심 아이디어 1\"@ko ;\n    ex:description \"음악 창작은 소리의 성질과 음악 요소를 탐색하여 새로운 소리를 조직하는 행위이다.\"@ko .\nex:MusicCreation ex:hasCoreIdea ex:MusicCreation_CoreIdea_1 .\nex:MusicCreation_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"주변 소리 탐색\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicCreation ex:hasContentElement ex:MusicCreation_Elem_1_1 .\nex:MusicCreation_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"리듬꼴 만들기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicCreation ex:hasContentElement ex:MusicCreation_Elem_1_2 .\nex:MusicCreation_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"가사 바꾸기 및 간단한 가락 짓기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicCreation ex:hasContentElement ex:MusicCreation_Elem_1_3 .\nex:MusicCreation_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"창작 핵심 아이디어 2\"@ko ;\n    ex:description \"디지털 음악 도구를 활용하여 다양한 음악적 아이디어를 자유롭게 구현한다.\"@ko .\nex:MusicCreation ex:hasCoreIdea ex:MusicCreation_CoreIdea_2 .\nex:MusicCreation_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"신체 타악기 창작\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicCreation ex:hasContentElement ex:MusicCreation_Elem_2_1 .\nex:MusicCreation_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"디지털 음원 제작\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicCreation ex:hasContentElement ex:MusicCreation_Elem_2_2 .\nex:MusicCreation_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"극음악 배경음악 만들기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicCreation ex:hasContentElement ex:MusicCreation_Elem_2_3 .\nex:MusicCreation_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"말리듬 짓기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicCreation ex:hasContentElement ex:MusicCreation_Skill_1 .\nex:MusicCreation_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"오스티나토 만들기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicCreation ex:hasContentElement ex:MusicCreation_Skill_2 .\nex:MusicCreation_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"디지털 악기 앱으로 음악 만들기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicCreation ex:hasContentElement ex:MusicCreation_Skill_3 .\n\n# [영역] 감상\nex:MusicAppreciation a ex:LearningArea ;\n    rdfs:label \"감상\"@ko .\nex:MusicAppreciation_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"감상 핵심 아이디어 1\"@ko ;\n    ex:description \"음악 감상은 음악의 요소와 형식을 이해하고 심미적 반응을 경험하는 과정이다.\"@ko .\nex:MusicAppreciation ex:hasCoreIdea ex:MusicAppreciation_CoreIdea_1 .\nex:MusicAppreciation_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"악기 음색 구별\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicAppreciation ex:hasContentElement ex:MusicAppreciation_Elem_1_1 .\nex:MusicAppreciation_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"음악의 구조와 형식\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicAppreciation ex:hasContentElement ex:MusicAppreciation_Elem_1_2 .\nex:MusicAppreciation_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"표제음악과 순수음악\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicAppreciation ex:hasContentElement ex:MusicAppreciation_Elem_1_3 .\nex:MusicAppreciation_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"감상 핵심 아이디어 2\"@ko ;\n    ex:description \"우리 국악의 멋과 세계 여러 나라의 다양한 음악적 특징을 비교 감상한다.\"@ko .\nex:MusicAppreciation ex:hasCoreIdea ex:MusicAppreciation_CoreIdea_2 .\nex:MusicAppreciation_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"판소리·민요·사물놀이\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicAppreciation ex:hasContentElement ex:MusicAppreciation_Elem_2_1 .\nex:MusicAppreciation_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"세계 민속음악\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicAppreciation ex:hasContentElement ex:MusicAppreciation_Elem_2_2 .\nex:MusicAppreciation_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"시대별 클래식 음악\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicAppreciation ex:hasContentElement ex:MusicAppreciation_Elem_2_3 .\nex:MusicAppreciation_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"음악 요소 집중하여 듣기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicAppreciation ex:hasContentElement ex:MusicAppreciation_Skill_1 .\nex:MusicAppreciation_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"악곡의 특징 신체나 그림으로 표현하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicAppreciation ex:hasContentElement ex:MusicAppreciation_Skill_2 .\nex:MusicAppreciation_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"감상평 작성하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicAppreciation ex:hasContentElement ex:MusicAppreciation_Skill_3 .\n\n# [영역] 생활화\nex:MusicEverydayLife_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"생활 속 행사 음악\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicAppreciation ex:hasContentElement ex:MusicEverydayLife_Elem_1_1 .\nex:MusicEverydayLife_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"음악을 통한 치유와 휴식\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicAppreciation ex:hasContentElement ex:MusicEverydayLife_Elem_1_2 .\nex:MusicEverydayLife_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"교내외 음악 축제\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicAppreciation ex:hasContentElement ex:MusicEverydayLife_Elem_1_3 .\nex:MusicEverydayLife_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"공연 관람 에티켓\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicAppreciation ex:hasContentElement ex:MusicEverydayLife_Elem_2_1 .\nex:MusicEverydayLife_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"음악 저작권 존중\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicCreation ex:hasContentElement ex:MusicEverydayLife_Elem_2_2 .\nex:MusicEverydayLife_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"지속적인 음악 활동 참여\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicExpression ex:hasContentElement ex:MusicEverydayLife_Elem_2_3 .\nex:MusicEverydayLife_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"공연 관람 예절 지키기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicAppreciation ex:hasContentElement ex:MusicEverydayLife_Skill_1 .\nex:MusicEverydayLife_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"음악 플레이리스트 만들기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicAppreciation ex:hasContentElement ex:MusicEverydayLife_Skill_2 .\nex:MusicEverydayLife_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"음악 봉사 및 발표회 참여하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:MusicExpression ex:hasContentElement ex:MusicEverydayLife_Skill_3 .\n",
  "체육과.ttl": "@prefix ex:   <https://example.org/curriculum/physical-education#> .\n@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix owl:  <http://www.w3.org/2002/07/owl#> .\n@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .\n@prefix dc:   <http://purl.org/dc/elements/1.1/> .\n\nex:PhysicalEducationCurriculum a owl:Ontology ;\n    dc:title \"2022 개정 초등학교 체육과 교육과정 구조화\"@ko ;\n    dc:description \"2022 개정 초등학교 체육과 영역, 핵심 아이디어, 내용 범주 및 교과 역량을 표현한 온톨로지\"@ko .\n\n# --- RDFS: 클래스 정의 ---\nex:Curriculum a owl:Class ; rdfs:label \"교육과정\"@ko .\nex:Subject a owl:Class ; rdfs:subClassOf ex:Curriculum ; rdfs:label \"교과\"@ko .\nex:LearningArea a owl:Class ; rdfs:label \"내용 영역\"@ko .\nex:CoreIdea a owl:Class ; rdfs:label \"핵심 아이디어\"@ko .\nex:ContentElement a owl:Class ; rdfs:label \"내용 요소\"@ko .\nex:Competency a owl:Class ; rdfs:label \"역량\"@ko .\nex:ProcessSkill a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"과정·기능\"@ko .\nex:ValueAttitude a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"가치·태도\"@ko .\nex:KnowledgeUnderstanding a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"지식·이해\"@ko .\n\n# --- 속성 정의 (Object & Datatype Properties) ---\nex:hasArea a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:LearningArea ; rdfs:label \"포함 영역\"@ko .\nex:hasCoreIdea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:CoreIdea ; rdfs:label \"핵심 아이디어\"@ko .\nex:hasContentElement a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:ContentElement ; rdfs:label \"내용 요소\"@ko .\nex:developsCompetency a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:Competency ; rdfs:label \"함양 역량\"@ko .\nex:relatedToArea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:LearningArea ; rdfs:label \"관련 영역\"@ko .\nex:gradeBand a owl:DatatypeProperty ;\n    rdfs:domain ex:ContentElement ; rdfs:range xsd:string ; rdfs:label \"학년군\"@ko .\nex:description a owl:DatatypeProperty ;\n    rdfs:range xsd:string ; rdfs:label \"설명\"@ko .\n\n# --- OWL: 제약 및 공리 ---\nex:LearningArea owl:disjointWith ex:CoreIdea, ex:ContentElement, ex:Competency .\nex:CoreIdea owl:disjointWith ex:ContentElement, ex:Competency .\nex:KnowledgeUnderstanding owl:disjointWith ex:ProcessSkill, ex:ValueAttitude .\nex:ProcessSkill owl:disjointWith ex:ValueAttitude .\n\n# --- RDF: 교과 개체 ---\nex:PhysicalEducation a ex:Subject ;\n    rdfs:label \"체육\"@ko ;\n    ex:description \"신체활동 가치를 내면화하여 건강을 증진하고 스포츠 정신과 안전 의식을 함양하는 교과\"@ko ;\n    ex:hasArea ex:HealthMovement, ex:ChallengeMovement, ex:ExpressionMovement .\n\n# --- 교과 역량 인스턴스 ---\nex:Comp_1 a ex:Competency ;\n    rdfs:label \"신체활동 역량\"@ko ;\n    ex:description \"다양한 신체활동에 능동적으로 참여하며 신체 움직임 능력을 개발하는 역량\"@ko .\nex:PhysicalEducation ex:developsCompetency ex:Comp_1 .\nex:Comp_2 a ex:Competency ;\n    rdfs:label \"건강 관리 역량\"@ko ;\n    ex:description \"신체 건강과 체력을 스스로 진단하고 지속적으로 운동을 실천하는 역량\"@ko .\nex:PhysicalEducation ex:developsCompetency ex:Comp_2 .\nex:Comp_3 a ex:Competency ;\n    rdfs:label \"스포츠맨십 역량\"@ko ;\n    ex:description \"경기 규칙을 준수하고 타인을 존중하며 협력과 페어플레이를 실천하는 역량\"@ko .\nex:PhysicalEducation ex:developsCompetency ex:Comp_3 .\nex:Comp_4 a ex:Competency ;\n    rdfs:label \"안전 의식 역량\"@ko ;\n    ex:description \"신체활동 중 발생할 수 있는 위험을 인지하고 예방 및 대처하는 역량\"@ko .\nex:PhysicalEducation ex:developsCompetency ex:Comp_4 .\n\n# --- 내용 영역 및 핵심 아이디어, 내용 요소 ---\n# [영역] 건강\nex:HealthMovement a ex:LearningArea ;\n    rdfs:label \"운동\"@ko .\nex:HealthMovement_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"건강 핵심 아이디어 1\"@ko ;\n    ex:description \"건강은 신체적, 정신적, 사회적 안녕을 포괄하며 규칙적인 운동으로 유지된다.\"@ko .\nex:HealthMovement ex:hasCoreIdea ex:HealthMovement_CoreIdea_1 .\nex:HealthMovement_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"체력 측정 및 운동 처방\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:HealthMovement_Elem_1_1 .\nex:HealthMovement_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"생활 습관과 면역\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:HealthMovement_Elem_1_2 .\nex:HealthMovement_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"자세와 체형 관리\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:HealthMovement_Elem_1_3 .\nex:HealthMovement_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"건강 핵심 아이디어 2\"@ko ;\n    ex:description \"신체 성장에 따른 변화를 긍정적으로 수용하고 자기 존중감을 함양한다.\"@ko .\nex:HealthMovement ex:hasCoreIdea ex:HealthMovement_CoreIdea_2 .\nex:HealthMovement_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"성장과 발달\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:HealthMovement_Elem_2_1 .\nex:HealthMovement_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"비만 예방\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:HealthMovement_Elem_2_2 .\nex:HealthMovement_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"스트레스 해소\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:HealthMovement_Elem_2_3 .\nex:HealthMovement_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"체력 측정하기(PAPS)\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:HealthMovement_Skill_1 .\nex:HealthMovement_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"체력 증진 운동 계획하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:HealthMovement_Skill_2 .\nex:HealthMovement_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"스트레칭 및 바른 자세 실천하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:HealthMovement_Skill_3 .\n\n# [영역] 도전\nex:ChallengeMovement a ex:LearningArea ;\n    rdfs:label \"스포츠\"@ko .\nex:ChallengeMovement_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"도전 핵심 아이디어 1\"@ko ;\n    ex:description \"도전 활동은 자신의 한계를 극복하고 목표를 달성하는 과정에서 성취감을 준다.\"@ko .\nex:ChallengeMovement ex:hasCoreIdea ex:ChallengeMovement_CoreIdea_1 .\nex:ChallengeMovement_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"기록 도전(육상, 수영)\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:ChallengeMovement_Elem_1_1 .\nex:ChallengeMovement_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"동작 도전(체조, 매트 운동)\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:ChallengeMovement_Elem_1_2 .\nex:ChallengeMovement_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"자신감과 인내심\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:ChallengeMovement_Elem_1_3 .\nex:ChallengeMovement_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"도전 핵심 아이디어 2\"@ko ;\n    ex:description \"안전 장비와 규칙을 준수하며 두려움을 극복하고 끈기 있게 수련한다.\"@ko .\nex:ChallengeMovement ex:hasCoreIdea ex:ChallengeMovement_CoreIdea_2 .\nex:ChallengeMovement_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"위험 극복\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:ChallengeMovement_Elem_2_1 .\nex:ChallengeMovement_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"정확한 기본 동작\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:ChallengeMovement_Elem_2_2 .\nex:ChallengeMovement_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"지속적 연습\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:ChallengeMovement_Elem_2_3 .\nex:ChallengeMovement_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"도전 목표 설정하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:ChallengeMovement_Skill_1 .\nex:ChallengeMovement_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"기록 측정 및 비교하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:ChallengeMovement_Skill_2 .\nex:ChallengeMovement_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"동작 분석 및 피드백하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:ChallengeMovement_Skill_3 .\n\n# [영역] 경쟁\nex:CompetitionMovement_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"경쟁 핵심 아이디어 1\"@ko ;\n    ex:description \"경쟁 활동은 팀워크와 전략을 통해 상호작용하며 페어플레이 정신을 함양한다.\"@ko .\nex:ChallengeMovement ex:hasCoreIdea ex:CompetitionMovement_CoreIdea_1 .\nex:CompetitionMovement_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"영역형 경쟁(축구, 농구)\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:CompetitionMovement_Elem_1_1 .\nex:CompetitionMovement_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"필드형 경쟁(발야구, 티볼)\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:CompetitionMovement_Elem_1_2 .\nex:CompetitionMovement_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"네트형 경쟁(배드민턴)\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:CompetitionMovement_Elem_1_3 .\nex:CompetitionMovement_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"경쟁 핵심 아이디어 2\"@ko ;\n    ex:description \"규칙을 준수하고 상대방을 배려하며 승패를 겸허히 수용하는 태도를 기른다.\"@ko .\nex:ChallengeMovement ex:hasCoreIdea ex:CompetitionMovement_CoreIdea_2 .\nex:CompetitionMovement_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"경기 전략 수립\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:CompetitionMovement_Elem_2_1 .\nex:CompetitionMovement_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"역할 분담과 소통\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:CompetitionMovement_Elem_2_2 .\nex:CompetitionMovement_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"스포츠맨십 발휘\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:CompetitionMovement_Elem_2_3 .\nex:CompetitionMovement_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"공 다루기 및 패스하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:CompetitionMovement_Skill_1 .\nex:CompetitionMovement_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"경기 전략 적용하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:CompetitionMovement_Skill_2 .\nex:CompetitionMovement_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"심판 판정 수용 및 상호 존중하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ChallengeMovement ex:hasContentElement ex:CompetitionMovement_Skill_3 .\n\n# [영역] 표현\nex:ExpressionMovement a ex:LearningArea ;\n    rdfs:label \"표현\"@ko .\nex:ExpressionMovement_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"표현 핵심 아이디어 1\"@ko ;\n    ex:description \"표현 활동은 신체 움직임을 통해 생각과 감정을 심미적으로 나타내는 예술적 행위이다.\"@ko .\nex:ExpressionMovement ex:hasCoreIdea ex:ExpressionMovement_CoreIdea_1 .\nex:ExpressionMovement_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"기본 움직임 표현\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ExpressionMovement ex:hasContentElement ex:ExpressionMovement_Elem_1_1 .\nex:ExpressionMovement_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"리듬 표현(포크댄스, 음악줄넘기)\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ExpressionMovement ex:hasContentElement ex:ExpressionMovement_Elem_1_2 .\nex:ExpressionMovement_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"주제 표현(창작 무용)\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ExpressionMovement ex:hasContentElement ex:ExpressionMovement_Elem_1_3 .\nex:ExpressionMovement_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"표현 핵심 아이디어 2\"@ko ;\n    ex:description \"자신과 타인의 움직임을 감상하며 독창성과 다양성을 존중한다.\"@ko .\nex:ExpressionMovement ex:hasCoreIdea ex:ExpressionMovement_CoreIdea_2 .\nex:ExpressionMovement_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"움직임 요소 활용\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ExpressionMovement ex:hasContentElement ex:ExpressionMovement_Elem_2_1 .\nex:ExpressionMovement_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"창의적 표현\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ExpressionMovement ex:hasContentElement ex:ExpressionMovement_Elem_2_2 .\nex:ExpressionMovement_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"감상과 비평\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ExpressionMovement ex:hasContentElement ex:ExpressionMovement_Elem_2_3 .\nex:ExpressionMovement_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"리듬에 맞춰 신체 움직이기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ExpressionMovement ex:hasContentElement ex:ExpressionMovement_Skill_1 .\nex:ExpressionMovement_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"주제에 어울리는 동작 창작하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ExpressionMovement ex:hasContentElement ex:ExpressionMovement_Skill_2 .\nex:ExpressionMovement_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"신체 표현 작품 감상하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:ExpressionMovement ex:hasContentElement ex:ExpressionMovement_Skill_3 .\n\n# [영역] 안전\nex:SafetyMovement_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"안전 핵심 아이디어 1\"@ko ;\n    ex:description \"신체활동과 일상생활의 안전 수칙을 준수하여 사고를 미연에 방지한다.\"@ko .\nex:HealthMovement ex:hasCoreIdea ex:SafetyMovement_CoreIdea_1 .\nex:SafetyMovement_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"운동장·체육관 안전\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:SafetyMovement_Elem_1_1 .\nex:SafetyMovement_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"수상 안전 및 생존 수영\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:SafetyMovement_Elem_1_2 .\nex:SafetyMovement_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"응급처치와 심폐소생술\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:SafetyMovement_Elem_1_3 .\nex:SafetyMovement_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"안전 핵심 아이디어 2\"@ko ;\n    ex:description \"위기 상황 발생 시 신속하고 침착하게 대처하는 능력을 기른다.\"@ko .\nex:HealthMovement ex:hasCoreIdea ex:SafetyMovement_CoreIdea_2 .\nex:SafetyMovement_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"대피 요령 숙지\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:SafetyMovement_Elem_2_1 .\nex:SafetyMovement_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"보호 장구 착용\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:SafetyMovement_Elem_2_2 .\nex:SafetyMovement_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"안전 의식 생활화\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:SafetyMovement_Elem_2_3 .\nex:SafetyMovement_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"생존 수영 실습하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:SafetyMovement_Skill_1 .\nex:SafetyMovement_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"간단한 응급처치(RICE) 수행하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:SafetyMovement_Skill_2 .\nex:SafetyMovement_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"안전 점검 체크리스트 작성하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:HealthMovement ex:hasContentElement ex:SafetyMovement_Skill_3 .\n",
  "통합교과.ttl": "@prefix ex:   <https://example.org/curriculum/integrated-subjects#> .\n@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n@prefix owl:  <http://www.w3.org/2002/07/owl#> .\n@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .\n@prefix dc:   <http://purl.org/dc/elements/1.1/> .\n\nex:IntegratedSubjectsCurriculum a owl:Ontology ;\n    dc:title \"2022 개정 초등학교 통합교과(바른생활·슬기로운생활·즐거운생활) 교육과정 구조화\"@ko ;\n    dc:description \"2022 개정 초등학교 1-2학년군 바른 생활, 슬기로운 생활, 즐거운 생활의 영역, 핵심 아이디어, 내용 범주 및 역량을 표현한 온톨로지\"@ko .\n\n# --- RDFS: 클래스 정의 ---\nex:Curriculum a owl:Class ; rdfs:label \"교육과정\"@ko .\nex:Subject a owl:Class ; rdfs:subClassOf ex:Curriculum ; rdfs:label \"교과\"@ko .\nex:LearningArea a owl:Class ; rdfs:label \"내용 영역\"@ko .\nex:CoreIdea a owl:Class ; rdfs:label \"핵심 아이디어\"@ko .\nex:ContentElement a owl:Class ; rdfs:label \"내용 요소\"@ko .\nex:Competency a owl:Class ; rdfs:label \"역량\"@ko .\nex:ProcessSkill a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"과정·기능\"@ko .\nex:ValueAttitude a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"가치·태도\"@ko .\nex:KnowledgeUnderstanding a owl:Class ; rdfs:subClassOf ex:ContentElement ; rdfs:label \"지식·이해\"@ko .\n\n# --- 속성 정의 (Object & Datatype Properties) ---\nex:hasArea a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:LearningArea ; rdfs:label \"포함 영역\"@ko .\nex:hasCoreIdea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:CoreIdea ; rdfs:label \"핵심 아이디어\"@ko .\nex:hasContentElement a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:ContentElement ; rdfs:label \"내용 요소\"@ko .\nex:developsCompetency a owl:ObjectProperty ;\n    rdfs:domain ex:Subject ; rdfs:range ex:Competency ; rdfs:label \"함양 역량\"@ko .\nex:relatedToArea a owl:ObjectProperty ;\n    rdfs:domain ex:LearningArea ; rdfs:range ex:LearningArea ; rdfs:label \"관련 영역\"@ko .\nex:gradeBand a owl:DatatypeProperty ;\n    rdfs:domain ex:ContentElement ; rdfs:range xsd:string ; rdfs:label \"학년군\"@ko .\nex:description a owl:DatatypeProperty ;\n    rdfs:range xsd:string ; rdfs:label \"설명\"@ko .\n\n# --- OWL: 제약 및 공리 ---\nex:LearningArea owl:disjointWith ex:CoreIdea, ex:ContentElement, ex:Competency .\nex:CoreIdea owl:disjointWith ex:ContentElement, ex:Competency .\nex:KnowledgeUnderstanding owl:disjointWith ex:ProcessSkill, ex:ValueAttitude .\nex:ProcessSkill owl:disjointWith ex:ValueAttitude .\n\n# --- RDF: 교과 개체 ---\nex:IntegratedSubjects a ex:Subject ;\n    rdfs:label \"통합교과\"@ko ;\n    ex:description \"초등학교 1-2학년 학생의 발달 특성을 고려하여 자신, 학교, 마을, 계절 등 학생의 삶과 밀접한 주제를 통합적으로 탐구하고 실천하는 교과\"@ko ;\n    ex:hasArea ex:SchoolAndI, ex:PeopleAndVillage, ex:NatureAndSeasons, ex:WorldAndFuture .\n\n# --- 교과 역량 인스턴스 ---\nex:Comp_1 a ex:Competency ;\n    rdfs:label \"지금-여기-우리 삶 역량\"@ko ;\n    ex:description \"자신의 일상과 주변 세계를 주체적으로 인식하고 건강하게 살아가는 역량\"@ko .\nex:IntegratedSubjects ex:developsCompetency ex:Comp_1 .\nex:Comp_2 a ex:Competency ;\n    rdfs:label \"탐구 역량\"@ko ;\n    ex:description \"주변의 사람, 사물, 자연에 호기심을 가지고 관찰하며 질문하고 탐구하는 역량\"@ko .\nex:IntegratedSubjects ex:developsCompetency ex:Comp_2 .\nex:Comp_3 a ex:Competency ;\n    rdfs:label \"표현 역량\"@ko ;\n    ex:description \"신체, 음악, 미술, 놀이 등 다양한 감각과 방법으로 자신의 생각과 느낌을 표현하는 역량\"@ko .\nex:IntegratedSubjects ex:developsCompetency ex:Comp_3 .\nex:Comp_4 a ex:Competency ;\n    rdfs:label \"실천 역량\"@ko ;\n    ex:description \"기본적인 생활 습관과 안전 수칙을 지키며 공동체 속에서 배려하고 협력하는 역량\"@ko .\nex:IntegratedSubjects ex:developsCompetency ex:Comp_4 .\n\n# --- 내용 영역 및 핵심 아이디어, 내용 요소 ---\n# [영역] 학교와 나\nex:SchoolAndI a ex:LearningArea ;\n    rdfs:label \"우리는 누구로 살아갈까\"@ko .\nex:SchoolAndI_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"학교와 나 핵심 아이디어 1\"@ko ;\n    ex:description \"학교는 다양한 친구들과 선생님이 함께 생활하며 배우고 성장하는 배움터이다.\"@ko .\nex:SchoolAndI ex:hasCoreIdea ex:SchoolAndI_CoreIdea_1 .\nex:SchoolAndI_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"학교 시설과 친구들\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SchoolAndI ex:hasContentElement ex:SchoolAndI_Elem_1_1 .\nex:SchoolAndI_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"학급 규칙과 약속\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SchoolAndI ex:hasContentElement ex:SchoolAndI_Elem_1_2 .\nex:SchoolAndI_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"나의 몸과 마음 돌보기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SchoolAndI ex:hasContentElement ex:SchoolAndI_Elem_1_3 .\nex:SchoolAndI_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"학교와 나 핵심 아이디어 2\"@ko ;\n    ex:description \"기본 생활 습관을 바르게 익히고 건강한 자아를 형성한다.\"@ko .\nex:SchoolAndI ex:hasCoreIdea ex:SchoolAndI_CoreIdea_2 .\nex:SchoolAndI_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"바른 생활 습관\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SchoolAndI ex:hasContentElement ex:SchoolAndI_Elem_2_1 .\nex:SchoolAndI_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"안전한 등하굣길\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SchoolAndI ex:hasContentElement ex:SchoolAndI_Elem_2_2 .\nex:SchoolAndI_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"친구와 사이좋게 지내기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SchoolAndI ex:hasContentElement ex:SchoolAndI_Elem_2_3 .\nex:SchoolAndI_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"학교 탐방하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SchoolAndI ex:hasContentElement ex:SchoolAndI_Skill_1 .\nex:SchoolAndI_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"약속 정하고 지키기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SchoolAndI ex:hasContentElement ex:SchoolAndI_Skill_2 .\nex:SchoolAndI_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"자기소개 놀이하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:SchoolAndI ex:hasContentElement ex:SchoolAndI_Skill_3 .\n\n# [영역] 사람과 마을\nex:PeopleAndVillage a ex:LearningArea ;\n    rdfs:label \"우리는 어디서 살아갈까\"@ko .\nex:PeopleAndVillage_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"사람과 마을 핵심 아이디어 1\"@ko ;\n    ex:description \"마을은 다양한 사람들의 삶의 터전이며 서로 도우며 살아가는 공동체이다.\"@ko .\nex:PeopleAndVillage ex:hasCoreIdea ex:PeopleAndVillage_CoreIdea_1 .\nex:PeopleAndVillage_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"마을의 다양한 직업\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PeopleAndVillage ex:hasContentElement ex:PeopleAndVillage_Elem_1_1 .\nex:PeopleAndVillage_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"고마운 이웃들\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PeopleAndVillage ex:hasContentElement ex:PeopleAndVillage_Elem_1_2 .\nex:PeopleAndVillage_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"우리 마을의 여러 장소\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PeopleAndVillage ex:hasContentElement ex:PeopleAndVillage_Elem_1_3 .\nex:PeopleAndVillage_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"사람과 마을 핵심 아이디어 2\"@ko ;\n    ex:description \"이웃과 어울려 소통하고 공공장소의 예절과 질서를 실천한다.\"@ko .\nex:PeopleAndVillage ex:hasCoreIdea ex:PeopleAndVillage_CoreIdea_2 .\nex:PeopleAndVillage_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"이웃 배려하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PeopleAndVillage ex:hasContentElement ex:PeopleAndVillage_Elem_2_1 .\nex:PeopleAndVillage_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"공공시설 올바르게 이용하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PeopleAndVillage ex:hasContentElement ex:PeopleAndVillage_Elem_2_2 .\nex:PeopleAndVillage_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"마을 축제 참여\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PeopleAndVillage ex:hasContentElement ex:PeopleAndVillage_Elem_2_3 .\nex:PeopleAndVillage_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"마을 지도 그리기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PeopleAndVillage ex:hasContentElement ex:PeopleAndVillage_Skill_1 .\nex:PeopleAndVillage_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"고마운 분들께 편지 쓰기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PeopleAndVillage ex:hasContentElement ex:PeopleAndVillage_Skill_2 .\nex:PeopleAndVillage_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"역할놀이(가게 놀이, 직업 놀이)\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PeopleAndVillage ex:hasContentElement ex:PeopleAndVillage_Skill_3 .\n\n# [영역] 자연과 계절(봄·여름·가을·겨울)\nex:NatureAndSeasons a ex:LearningArea ;\n    rdfs:label \"우리는 지금 어떻게 살아갈까\"@ko .\nex:NatureAndSeasons_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"자연과 계절(봄·여름·가을·겨울) 핵심 아이디어 1\"@ko ;\n    ex:description \"자연은 계절의 흐름에 따라 변화하며 생명들이 저마다의 모습으로 살아간다.\"@ko .\nex:NatureAndSeasons ex:hasCoreIdea ex:NatureAndSeasons_CoreIdea_1 .\nex:NatureAndSeasons_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"사계절의 날씨 변화\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureAndSeasons ex:hasContentElement ex:NatureAndSeasons_Elem_1_1 .\nex:NatureAndSeasons_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"계절별 동식물의 모습\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureAndSeasons ex:hasContentElement ex:NatureAndSeasons_Elem_1_2 .\nex:NatureAndSeasons_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"자연의 아름다움 느끼기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureAndSeasons ex:hasContentElement ex:NatureAndSeasons_Elem_1_3 .\nex:NatureAndSeasons_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"자연과 계절(봄·여름·가을·겨울) 핵심 아이디어 2\"@ko ;\n    ex:description \"계절의 변화에 알맞게 생활하며 생명을 소중히 여기고 환경을 보호한다.\"@ko .\nex:NatureAndSeasons ex:hasCoreIdea ex:NatureAndSeasons_CoreIdea_2 .\nex:NatureAndSeasons_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"계절별 생활 모습\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureAndSeasons ex:hasContentElement ex:NatureAndSeasons_Elem_2_1 .\nex:NatureAndSeasons_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"생명 존중 실천\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureAndSeasons ex:hasContentElement ex:NatureAndSeasons_Elem_2_2 .\nex:NatureAndSeasons_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"자연물 놀이\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureAndSeasons ex:hasContentElement ex:NatureAndSeasons_Elem_2_3 .\nex:NatureAndSeasons_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"자연물 관찰하고 채집하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureAndSeasons ex:hasContentElement ex:NatureAndSeasons_Skill_1 .\nex:NatureAndSeasons_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"계절 노래 부르고 신체 표현하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureAndSeasons ex:hasContentElement ex:NatureAndSeasons_Skill_2 .\nex:NatureAndSeasons_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"자연물로 만들기 놀이\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:NatureAndSeasons ex:hasContentElement ex:NatureAndSeasons_Skill_3 .\n\n# [영역] 세계와 미래\nex:WorldAndFuture a ex:LearningArea ;\n    rdfs:label \"우리는 무엇을 하며 살아갈까\"@ko .\nex:WorldAndFuture_CoreIdea_1 a ex:CoreIdea ;\n    rdfs:label \"세계와 미래 핵심 아이디어 1\"@ko ;\n    ex:description \"세상에는 다양한 나라와 문화가 존재하며 우리는 서로 연결되어 있다.\"@ko .\nex:WorldAndFuture ex:hasCoreIdea ex:WorldAndFuture_CoreIdea_1 .\nex:WorldAndFuture_Elem_1_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"다양한 나라의 문화와 놀이\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PeopleAndVillage ex:hasContentElement ex:WorldAndFuture_Elem_1_1 .\nex:WorldAndFuture_Elem_1_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"미래의 모습 상상하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:WorldAndFuture ex:hasContentElement ex:WorldAndFuture_Elem_1_2 .\nex:WorldAndFuture_Elem_1_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"통일과 평화\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:WorldAndFuture ex:hasContentElement ex:WorldAndFuture_Elem_1_3 .\nex:WorldAndFuture_CoreIdea_2 a ex:CoreIdea ;\n    rdfs:label \"세계와 미래 핵심 아이디어 2\"@ko ;\n    ex:description \"새로운 세계에 대한 호기심을 가지고 상상력과 창의성을 발휘한다.\"@ko .\nex:WorldAndFuture ex:hasCoreIdea ex:WorldAndFuture_CoreIdea_2 .\nex:WorldAndFuture_Elem_2_1 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"미래 기술 상상 놀이\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:WorldAndFuture ex:hasContentElement ex:WorldAndFuture_Elem_2_1 .\nex:WorldAndFuture_Elem_2_2 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"세계 전통 놀이 체험\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PeopleAndVillage ex:hasContentElement ex:WorldAndFuture_Elem_2_2 .\nex:WorldAndFuture_Elem_2_3 a ex:KnowledgeUnderstanding ;\n    rdfs:label \"지구촌 친구들에게 인사하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PeopleAndVillage ex:hasContentElement ex:WorldAndFuture_Elem_2_3 .\nex:WorldAndFuture_Skill_1 a ex:ProcessSkill ;\n    rdfs:label \"세계 여러 나라 전통의상 꾸미기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PeopleAndVillage ex:hasContentElement ex:WorldAndFuture_Skill_1 .\nex:WorldAndFuture_Skill_2 a ex:ProcessSkill ;\n    rdfs:label \"미래 마을 상상화 그리기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:WorldAndFuture ex:hasContentElement ex:WorldAndFuture_Skill_2 .\nex:WorldAndFuture_Skill_3 a ex:ProcessSkill ;\n    rdfs:label \"다문화 놀이하기\"@ko ;\n    ex:gradeBand \"초등\"@ko .\nex:PeopleAndVillage ex:hasContentElement ex:WorldAndFuture_Skill_3 .\n",
};
// Auto-generated module for Educational Platform Integration
window.INQUIRY_DATA = {
  "metadata": {
    "title": "초등 11개 교과 표준 수행동사 및 개념기반 탐구·독서·정보활용 연계 데이터베이스",
    "version": "2026.1.0",
    "curriculumRevision": "2022 개정 초등 교육과정",
    "totalRawItems": 576,
    "totalStandardVerbs": 113,
    "totalStrategies": 29
  },
  "inquiryPhases": {
    "1단계": {
      "phase": "1단계",
      "phaseName": "1단계: 관계맺기 (Engage)",
      "corePurpose": "호기심 유발 및 학생 삶/배경지식 연결",
      "uniqueVerbCount": 24,
      "totalFrequency": 85,
      "topVerbs": "탐색하기(27), 인식하기(7), 생각하기(6), 놀이하기(5), 반응하기(3)",
      "recommendedStrategies": "도발적 자극(Provocation), See-Think-Wonder, Chalk Talk, K-W-L-S"
    },
    "2단계": {
      "phase": "2단계",
      "phaseName": "2단계: 집중하기 (Focus)",
      "corePurpose": "탐구 초점 명료화, 개념 속성 정의, 질문 구체화",
      "uniqueVerbCount": 8,
      "totalFrequency": 24,
      "topVerbs": "설계하기(7), 선택하기(5), 식별하기(4), 계획하기(2), 구별하기(2)",
      "recommendedStrategies": "개념 획득 모델, 프레이어 모델(Frayer Model), QFT(질문생성기법), 개념 카드 소팅"
    },
    "3단계": {
      "phase": "3단계",
      "phaseName": "3단계: 조사하기 (Investigate)",
      "corePurpose": "다양한 텍스트·데이터 탐색, 사실적 증거 수집",
      "uniqueVerbCount": 15,
      "totalFrequency": 98,
      "topVerbs": "탐구하기(18), 읽기(18), 조사하기(17), 듣기(8), 수집하기(8)",
      "recommendedStrategies": "Big6 정보탐색, SQ3R, 직소(Jigsaw) 협동독서, 다중 사례 연구, 출처 추적"
    },
    "4단계": {
      "phase": "4단계",
      "phaseName": "4단계: 조직하기 (Organize)",
      "corePurpose": "수집 데이터 범주화, 인과관계 및 패턴 구조화",
      "uniqueVerbCount": 12,
      "totalFrequency": 84,
      "topVerbs": "파악하기(28), 분석하기(11), 비교하기(10), 이해하기(7), 계산하기(7)",
      "recommendedStrategies": "개념도(Concept Map), C-E-C(연결·확장·도전), 벤다이어그램, 인과관계 사슬망, PMI"
    },
    "5단계": {
      "phase": "5단계",
      "phaseName": "5단계: 일반화하기 (Generalize)",
      "corePurpose": "개념 간의 관계 도출, 보편적 일반화 진술 형성",
      "uniqueVerbCount": 8,
      "totalFrequency": 40,
      "topVerbs": "설명하기(16), 해석하기(6), 추론하기(6), 도출하기(4), 요약하기(3)",
      "recommendedStrategies": "귀납적 일반화 유도(Erickson Stems), 헤드라인(Headlines), 문·구·단(S-P-W) 루틴"
    },
    "6단계": {
      "phase": "6단계",
      "phaseName": "6단계: 전이하기 (Transfer)",
      "corePurpose": "일반화된 개념 이해를 실생활 문제 및 새 맥락에 적용",
      "uniqueVerbCount": 32,
      "totalFrequency": 188,
      "topVerbs": "표현하기(31), 활용하기(26), 활동하기(15), 쓰기(15), 문제해결하기(11)",
      "recommendedStrategies": "GRASPS 참과제, 유추적 전이(Analogical Transfer), 행동 실천 프로젝트(Action), 4칸 문제해결"
    },
    "7단계": {
      "phase": "7단계",
      "phaseName": "7단계: 성찰하기 (Reflect)",
      "corePurpose": "사고 변화 메타인지 성찰 및 후속 탐구 연계",
      "uniqueVerbCount": 14,
      "totalFrequency": 57,
      "topVerbs": "소통하기(10), 점검하기(10), 공유하기(8), 고려하기(8), 평가하기(6)",
      "recommendedStrategies": "예전에는-지금은(I used to think...), 3-2-1 다리놓기, 나침반(Compass Points), 배움 여정 지도"
    }
  },
  "processSkills": {
    "표현하기": {
      "rank": 1,
      "verb": "표현하기",
      "subjectCount": 8,
      "totalFrequency": 31,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "새로운 산출물 구현",
      "recommendedStrategies": [
        "미니북 제작",
        "스케치 노트",
        "정보 스케치"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과",
        "사회과",
        "수학과",
        "과학과",
        "체육과",
        "음악과",
        "영어과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "국어과": 8,
        "사회과": 3,
        "수학과": 3,
        "과학과": 4,
        "체육과": 1,
        "음악과": 4,
        "영어과": 6,
        "바슬즐(통합)": 2
      }
    },
    "탐색하기": {
      "rank": 2,
      "verb": "탐색하기",
      "subjectCount": 8,
      "totalFrequency": 27,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "초기 소재 및 주변 탐색",
      "recommendedStrategies": [
        "KWLS",
        "질문 그물망"
      ],
      "recommendedInfoStage": "2단계(탐색전략)",
      "subjects": [
        "국어과",
        "도덕과",
        "사회과",
        "실과/정보과",
        "체육과",
        "음악과",
        "미술과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "국어과": 1,
        "도덕과": 7,
        "사회과": 2,
        "실과/정보과": 8,
        "체육과": 1,
        "음악과": 1,
        "미술과": 3,
        "바슬즐(통합)": 4
      }
    },
    "활용하기": {
      "rank": 3,
      "verb": "활용하기",
      "subjectCount": 8,
      "totalFrequency": 26,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "새 맥락에 지식 적용",
      "recommendedStrategies": [
        "GRASPS 참과제",
        "유추적 전이"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과",
        "사회과",
        "과학과",
        "체육과",
        "음악과",
        "미술과",
        "영어과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "국어과": 5,
        "사회과": 4,
        "과학과": 4,
        "체육과": 2,
        "음악과": 1,
        "미술과": 4,
        "영어과": 4,
        "바슬즐(통합)": 2
      }
    },
    "설명하기": {
      "rank": 4,
      "verb": "설명하기",
      "subjectCount": 7,
      "totalFrequency": 16,
      "inquiryPhase": "5단계",
      "phaseEnglish": "Generalize",
      "phaseCharacter": "원리 및 인과 서술",
      "recommendedStrategies": [
        "말풍선 설명",
        "핵심 한 장 카드",
        "토큰 대화"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "도덕과",
        "수학과",
        "과학과",
        "실과/정보과",
        "음악과",
        "미술과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "도덕과": 3,
        "수학과": 4,
        "과학과": 5,
        "실과/정보과": 1,
        "음악과": 1,
        "미술과": 1,
        "바슬즐(통합)": 1
      }
    },
    "소통하기": {
      "rank": 5,
      "verb": "소통하기",
      "subjectCount": 6,
      "totalFrequency": 10,
      "inquiryPhase": "7단계",
      "phaseEnglish": "Reflect",
      "phaseCharacter": "성찰 공유 및 상호작용",
      "recommendedStrategies": [
        "띵페세(Think-Pair-Share)",
        "토큰 대화"
      ],
      "recommendedInfoStage": "6단계(평가·성찰)",
      "subjects": [
        "국어과",
        "도덕과",
        "과학과",
        "음악과",
        "영어과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "국어과": 2,
        "도덕과": 1,
        "과학과": 1,
        "음악과": 2,
        "영어과": 2,
        "바슬즐(통합)": 2
      }
    },
    "제작하기": {
      "rank": 6,
      "verb": "제작하기",
      "subjectCount": 6,
      "totalFrequency": 9,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "메이커 및 실물 제작",
      "recommendedStrategies": [
        "미니북 제작",
        "프로젝트 보드",
        "창작물"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과",
        "수학과",
        "실과/정보과",
        "음악과",
        "미술과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "국어과": 2,
        "수학과": 1,
        "실과/정보과": 3,
        "음악과": 1,
        "미술과": 1,
        "바슬즐(통합)": 1
      }
    },
    "파악하기": {
      "rank": 7,
      "verb": "파악하기",
      "subjectCount": 5,
      "totalFrequency": 28,
      "inquiryPhase": "4단계",
      "phaseEnglish": "Organize",
      "phaseCharacter": "맥락 및 핵심 파악",
      "recommendedStrategies": [
        "사슬 그리기",
        "SQ3R",
        "스케치 노트"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "국어과",
        "사회과",
        "실과/정보과",
        "체육과",
        "영어과"
      ],
      "subjectFrequencies": {
        "국어과": 9,
        "사회과": 3,
        "실과/정보과": 2,
        "체육과": 10,
        "영어과": 4
      }
    },
    "문제해결하기": {
      "rank": 8,
      "verb": "문제해결하기",
      "subjectCount": 5,
      "totalFrequency": 11,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "실제 상황 문제 해결",
      "recommendedStrategies": [
        "4칸 문제해결",
        "GRASPS 참과제"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과",
        "사회과",
        "수학과",
        "과학과",
        "실과/정보과"
      ],
      "subjectFrequencies": {
        "국어과": 2,
        "사회과": 3,
        "수학과": 4,
        "과학과": 1,
        "실과/정보과": 1
      }
    },
    "생각하기": {
      "rank": 9,
      "verb": "생각하기",
      "subjectCount": 5,
      "totalFrequency": 6,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "선수지식 상기 및 착상",
      "recommendedStrategies": [
        "라면 대화(만약~라면?)",
        "브레인라이팅"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "국어과",
        "도덕과",
        "음악과",
        "미술과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "국어과": 2,
        "도덕과": 1,
        "음악과": 1,
        "미술과": 1,
        "바슬즐(통합)": 1
      }
    },
    "참여하기": {
      "rank": 10,
      "verb": "참여하기",
      "subjectCount": 5,
      "totalFrequency": 5,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "공동체 실천 및 연대",
      "recommendedStrategies": [
        "월드카페",
        "아하 대화",
        "캠페인"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과",
        "사회과",
        "실과/정보과",
        "미술과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "국어과": 1,
        "사회과": 1,
        "실과/정보과": 1,
        "미술과": 1,
        "바슬즐(통합)": 1
      }
    },
    "탐구하기": {
      "rank": 11,
      "verb": "탐구하기",
      "subjectCount": 4,
      "totalFrequency": 18,
      "inquiryPhase": "3단계",
      "phaseEnglish": "Investigate",
      "phaseCharacter": "체계적 조사 및 실험",
      "recommendedStrategies": [
        "직소(Jigsaw) 협동 탐구",
        "실험 관찰"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "도덕과",
        "사회과",
        "수학과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "도덕과": 1,
        "사회과": 4,
        "수학과": 10,
        "바슬즐(통합)": 3
      }
    },
    "조사하기": {
      "rank": 12,
      "verb": "조사하기",
      "subjectCount": 4,
      "totalFrequency": 17,
      "inquiryPhase": "3단계",
      "phaseEnglish": "Investigate",
      "phaseCharacter": "자료 및 데이터 탐색",
      "recommendedStrategies": [
        "Big6 정보탐색",
        "출처 추적",
        "SQ3R"
      ],
      "recommendedInfoStage": "3단계(소재파악·접근)",
      "subjects": [
        "도덕과",
        "사회과",
        "과학과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "도덕과": 3,
        "사회과": 11,
        "과학과": 1,
        "바슬즐(통합)": 2
      }
    },
    "활동하기": {
      "rank": 13,
      "verb": "활동하기",
      "subjectCount": 4,
      "totalFrequency": 15,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "실천적 과제 수행",
      "recommendedStrategies": [
        "행동 실천 프로젝트",
        "역할극"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "실과/정보과",
        "체육과",
        "음악과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "실과/정보과": 5,
        "체육과": 3,
        "음악과": 4,
        "바슬즐(통합)": 3
      }
    },
    "분석하기": {
      "rank": 14,
      "verb": "분석하기",
      "subjectCount": 4,
      "totalFrequency": 11,
      "inquiryPhase": "4단계",
      "phaseEnglish": "Organize",
      "phaseCharacter": "요소 분해 및 심층 파악",
      "recommendedStrategies": [
        "PMI",
        "질문 해부 전략",
        "Y차트"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "국어과",
        "사회과",
        "과학과",
        "미술과"
      ],
      "subjectFrequencies": {
        "국어과": 2,
        "사회과": 5,
        "과학과": 3,
        "미술과": 1
      }
    },
    "비교하기": {
      "rank": 15,
      "verb": "비교하기",
      "subjectCount": 4,
      "totalFrequency": 10,
      "inquiryPhase": "4단계",
      "phaseEnglish": "Organize",
      "phaseCharacter": "공통점과 차이점 대조",
      "recommendedStrategies": [
        "벤다이어그램",
        "비교 매트릭스"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "국어과",
        "사회과",
        "수학과",
        "과학과"
      ],
      "subjectFrequencies": {
        "국어과": 3,
        "사회과": 2,
        "수학과": 2,
        "과학과": 3
      }
    },
    "공유하기": {
      "rank": 16,
      "verb": "공유하기",
      "subjectCount": 4,
      "totalFrequency": 8,
      "inquiryPhase": "7단계",
      "phaseEnglish": "Reflect",
      "phaseCharacter": "배움 나눔 및 환류",
      "recommendedStrategies": [
        "띵페세",
        "브레인라이팅",
        "의견벽"
      ],
      "recommendedInfoStage": "6단계(평가·성찰)",
      "subjects": [
        "국어과",
        "과학과",
        "실과/정보과",
        "미술과"
      ],
      "subjectFrequencies": {
        "국어과": 2,
        "과학과": 4,
        "실과/정보과": 1,
        "미술과": 1
      }
    },
    "적용하기": {
      "rank": 17,
      "verb": "적용하기",
      "subjectCount": 4,
      "totalFrequency": 7,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "타 영역/실생활 전이",
      "recommendedStrategies": [
        "유추적 전이",
        "행동 실천 프로젝트"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "과학과",
        "실과/정보과",
        "체육과",
        "미술과"
      ],
      "subjectFrequencies": {
        "과학과": 4,
        "실과/정보과": 1,
        "체육과": 1,
        "미술과": 1
      }
    },
    "해석하기": {
      "rank": 18,
      "verb": "해석하기",
      "subjectCount": 4,
      "totalFrequency": 6,
      "inquiryPhase": "5단계",
      "phaseEnglish": "Generalize",
      "phaseCharacter": "자료 및 현상 의미화",
      "recommendedStrategies": [
        "이야기별 그리기",
        "관점 분석"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "사회과",
        "수학과",
        "과학과",
        "미술과"
      ],
      "subjectFrequencies": {
        "사회과": 1,
        "수학과": 1,
        "과학과": 2,
        "미술과": 2
      }
    },
    "확인하기": {
      "rank": 19,
      "verb": "확인하기",
      "subjectCount": 4,
      "totalFrequency": 6,
      "inquiryPhase": "3단계",
      "phaseEnglish": "Investigate",
      "phaseCharacter": "사실 확인 및 검증",
      "recommendedStrategies": [
        "출처 추적",
        "팩트체크"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "국어과",
        "사회과",
        "실과/정보과",
        "영어과"
      ],
      "subjectFrequencies": {
        "국어과": 2,
        "사회과": 2,
        "실과/정보과": 1,
        "영어과": 1
      }
    },
    "관찰하기": {
      "rank": 20,
      "verb": "관찰하기",
      "subjectCount": 4,
      "totalFrequency": 5,
      "inquiryPhase": "3단계",
      "phaseEnglish": "Investigate",
      "phaseCharacter": "현상 및 대상 정밀 관찰",
      "recommendedStrategies": [
        "관찰 일지",
        "사실 수집 카드"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "국어과",
        "도덕과",
        "사회과",
        "과학과"
      ],
      "subjectFrequencies": {
        "국어과": 2,
        "도덕과": 1,
        "사회과": 1,
        "과학과": 1
      }
    },
    "읽기": {
      "rank": 21,
      "verb": "읽기",
      "subjectCount": 3,
      "totalFrequency": 18,
      "inquiryPhase": "3단계",
      "phaseEnglish": "Investigate",
      "phaseCharacter": "텍스트 심층 독해",
      "recommendedStrategies": [
        "SQ3R",
        "문맥 단서 추론"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "국어과",
        "수학과",
        "영어과"
      ],
      "subjectFrequencies": {
        "국어과": 10,
        "수학과": 1,
        "영어과": 7
      }
    },
    "쓰기": {
      "rank": 22,
      "verb": "쓰기",
      "subjectCount": 3,
      "totalFrequency": 15,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "글 및 제안서 작성",
      "recommendedStrategies": [
        "제안서 쓰기",
        "주장하는 글",
        "캠페인"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과",
        "수학과",
        "영어과"
      ],
      "subjectFrequencies": {
        "국어과": 6,
        "수학과": 1,
        "영어과": 8
      }
    },
    "점검하기": {
      "rank": 23,
      "verb": "점검하기",
      "subjectCount": 3,
      "totalFrequency": 10,
      "inquiryPhase": "7단계",
      "phaseEnglish": "Reflect",
      "phaseCharacter": "과정 및 결과 모니터링",
      "recommendedStrategies": [
        "자기점검 체크리스트",
        "예전에는-지금은"
      ],
      "recommendedInfoStage": "6단계(평가·성찰)",
      "subjects": [
        "국어과",
        "도덕과",
        "영어과"
      ],
      "subjectFrequencies": {
        "국어과": 6,
        "도덕과": 2,
        "영어과": 2
      }
    },
    "듣기": {
      "rank": 24,
      "verb": "듣기",
      "subjectCount": 3,
      "totalFrequency": 8,
      "inquiryPhase": "3단계",
      "phaseEnglish": "Investigate",
      "phaseCharacter": "구어 정보 청취 및 이해",
      "recommendedStrategies": [
        "경청 기록지",
        "음성자료 분석"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "국어과",
        "음악과",
        "영어과"
      ],
      "subjectFrequencies": {
        "국어과": 1,
        "음악과": 2,
        "영어과": 5
      }
    },
    "수집하기": {
      "rank": 25,
      "verb": "수집하기",
      "subjectCount": 3,
      "totalFrequency": 8,
      "inquiryPhase": "3단계",
      "phaseEnglish": "Investigate",
      "phaseCharacter": "정보원 및 사례 수집",
      "recommendedStrategies": [
        "정보 장바구니",
        "발췌록 작성"
      ],
      "recommendedInfoStage": "3단계(소재파악·접근)",
      "subjects": [
        "사회과",
        "수학과",
        "과학과"
      ],
      "subjectFrequencies": {
        "사회과": 2,
        "수학과": 2,
        "과학과": 4
      }
    },
    "살펴보기": {
      "rank": 26,
      "verb": "살펴보기",
      "subjectCount": 3,
      "totalFrequency": 7,
      "inquiryPhase": "3단계",
      "phaseEnglish": "Investigate",
      "phaseCharacter": "전반적 훑어보기",
      "recommendedStrategies": [
        "SQ3R(Survey)",
        "훑어읽기"
      ],
      "recommendedInfoStage": "3단계(소재파악·접근)",
      "subjects": [
        "도덕과",
        "실과/정보과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "도덕과": 3,
        "실과/정보과": 2,
        "바슬즐(통합)": 2
      }
    },
    "이해하기": {
      "rank": 27,
      "verb": "이해하기",
      "subjectCount": 3,
      "totalFrequency": 7,
      "inquiryPhase": "4단계",
      "phaseEnglish": "Organize",
      "phaseCharacter": "개념적 의미 파악",
      "recommendedStrategies": [
        "이야기별 그리기",
        "사슬 그리기"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "국어과",
        "체육과",
        "영어과"
      ],
      "subjectFrequencies": {
        "국어과": 3,
        "체육과": 1,
        "영어과": 3
      }
    },
    "인식하기": {
      "rank": 28,
      "verb": "인식하기",
      "subjectCount": 3,
      "totalFrequency": 7,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "문제 및 상황 인식",
      "recommendedStrategies": [
        "도발적 자극",
        "질문 그물망"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "국어과",
        "과학과",
        "음악과"
      ],
      "subjectFrequencies": {
        "국어과": 1,
        "과학과": 5,
        "음악과": 1
      }
    },
    "구성하기": {
      "rank": 29,
      "verb": "구성하기",
      "subjectCount": 3,
      "totalFrequency": 6,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "새 모델/체계 구축",
      "recommendedStrategies": [
        "미니북 제작",
        "융합 모델링"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과",
        "사회과",
        "체육과"
      ],
      "subjectFrequencies": {
        "국어과": 2,
        "사회과": 3,
        "체육과": 1
      }
    },
    "나타내기": {
      "rank": 30,
      "verb": "나타내기",
      "subjectCount": 3,
      "totalFrequency": 6,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "시각적/조형적 표출",
      "recommendedStrategies": [
        "인포그래픽",
        "시각 디자인"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "수학과",
        "음악과",
        "미술과"
      ],
      "subjectFrequencies": {
        "수학과": 4,
        "음악과": 1,
        "미술과": 1
      }
    },
    "사용하기": {
      "rank": 31,
      "verb": "사용하기",
      "subjectCount": 3,
      "totalFrequency": 6,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "도구 및 매체 실사용",
      "recommendedStrategies": [
        "도구 조작 실습"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과",
        "수학과",
        "과학과"
      ],
      "subjectFrequencies": {
        "국어과": 2,
        "수학과": 1,
        "과학과": 3
      }
    },
    "추론하기": {
      "rank": 32,
      "verb": "추론하기",
      "subjectCount": 3,
      "totalFrequency": 6,
      "inquiryPhase": "5단계",
      "phaseEnglish": "Generalize",
      "phaseCharacter": "논리적 법칙 유도",
      "recommendedStrategies": [
        "라면 대화",
        "귀납적 일반화 유도"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "국어과",
        "사회과",
        "수학과"
      ],
      "subjectFrequencies": {
        "국어과": 2,
        "사회과": 2,
        "수학과": 2
      }
    },
    "놀이하기": {
      "rank": 33,
      "verb": "놀이하기",
      "subjectCount": 3,
      "totalFrequency": 5,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "동기유발 및 신체활동",
      "recommendedStrategies": [
        "놀이 기반 탐색"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "국어과",
        "음악과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "국어과": 1,
        "음악과": 1,
        "바슬즐(통합)": 3
      }
    },
    "선택하기": {
      "rank": 34,
      "verb": "선택하기",
      "subjectCount": 3,
      "totalFrequency": 5,
      "inquiryPhase": "2단계",
      "phaseEnglish": "Focus",
      "phaseCharacter": "탐구 주제/방향 선정",
      "recommendedStrategies": [
        "QFT(질문생성기법)",
        "토큰 대화"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "국어과",
        "도덕과",
        "사회과"
      ],
      "subjectFrequencies": {
        "국어과": 1,
        "도덕과": 1,
        "사회과": 3
      }
    },
    "실천하기": {
      "rank": 35,
      "verb": "실천하기",
      "subjectCount": 3,
      "totalFrequency": 5,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "생활 속 행동 실천",
      "recommendedStrategies": [
        "행동 실천 프로젝트",
        "생활 습관 점검"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과",
        "실과/정보과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "국어과": 1,
        "실과/정보과": 2,
        "바슬즐(통합)": 2
      }
    },
    "연결하기": {
      "rank": 36,
      "verb": "연결하기",
      "subjectCount": 3,
      "totalFrequency": 5,
      "inquiryPhase": "4단계",
      "phaseEnglish": "Organize",
      "phaseCharacter": "개념 간 관계 잇기",
      "recommendedStrategies": [
        "사슬 그리기",
        "생각 그물망",
        "C-E-C 루틴"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "수학과",
        "미술과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "수학과": 2,
        "미술과": 2,
        "바슬즐(통합)": 1
      }
    },
    "분류하기": {
      "rank": 37,
      "verb": "분류하기",
      "subjectCount": 3,
      "totalFrequency": 4,
      "inquiryPhase": "4단계",
      "phaseEnglish": "Organize",
      "phaseCharacter": "기준별 정보 구분",
      "recommendedStrategies": [
        "그래픽 조직자",
        "벤다이어그램",
        "의견벽"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "사회과",
        "수학과",
        "과학과"
      ],
      "subjectFrequencies": {
        "사회과": 1,
        "수학과": 2,
        "과학과": 1
      }
    },
    "찾기": {
      "rank": 38,
      "verb": "찾기",
      "subjectCount": 3,
      "totalFrequency": 4,
      "inquiryPhase": "3단계",
      "phaseEnglish": "Investigate",
      "phaseCharacter": "정보 검색 및 발췌",
      "recommendedStrategies": [
        "도서관 서지 검색",
        "키워드 불리언 탐색"
      ],
      "recommendedInfoStage": "3단계(소재파악·접근)",
      "subjects": [
        "도덕과",
        "사회과",
        "영어과"
      ],
      "subjectFrequencies": {
        "도덕과": 2,
        "사회과": 1,
        "영어과": 1
      }
    },
    "돌아보기": {
      "rank": 39,
      "verb": "돌아보기",
      "subjectCount": 3,
      "totalFrequency": 3,
      "inquiryPhase": "7단계",
      "phaseEnglish": "Reflect",
      "phaseCharacter": "배움의 과정 성찰",
      "recommendedStrategies": [
        "나침반(Compass Points) 루틴"
      ],
      "recommendedInfoStage": "6단계(평가·성찰)",
      "subjects": [
        "음악과",
        "미술과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "음악과": 1,
        "미술과": 1,
        "바슬즐(통합)": 1
      }
    },
    "반응하기": {
      "rank": 40,
      "verb": "반응하기",
      "subjectCount": 3,
      "totalFrequency": 3,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "자극에 대한 정서적 감응",
      "recommendedStrategies": [
        "See-Think-Wonder",
        "감상 나눔"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "국어과",
        "음악과",
        "미술과"
      ],
      "subjectFrequencies": {
        "국어과": 1,
        "음악과": 1,
        "미술과": 1
      }
    },
    "정리하기": {
      "rank": 41,
      "verb": "정리하기",
      "subjectCount": 3,
      "totalFrequency": 3,
      "inquiryPhase": "4단계",
      "phaseEnglish": "Organize",
      "phaseCharacter": "정보 요약 및 정돈",
      "recommendedStrategies": [
        "스케치 노트",
        "정보 스케치",
        "프로젝트 보드"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과",
        "수학과",
        "과학과"
      ],
      "subjectFrequencies": {
        "국어과": 1,
        "수학과": 1,
        "과학과": 1
      }
    },
    "생성하기": {
      "rank": 42,
      "verb": "생성하기",
      "subjectCount": 2,
      "totalFrequency": 8,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "새로운 대안 창출",
      "recommendedStrategies": [
        "브레인라이팅(6-3-5)",
        "질문 그물망"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과",
        "사회과"
      ],
      "subjectFrequencies": {
        "국어과": 3,
        "사회과": 5
      }
    },
    "말하기": {
      "rank": 43,
      "verb": "말하기",
      "subjectCount": 2,
      "totalFrequency": 7,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "생각과 정보 구어 표현",
      "recommendedStrategies": [
        "띵페세",
        "발표하기"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과",
        "영어과"
      ],
      "subjectFrequencies": {
        "국어과": 3,
        "영어과": 4
      }
    },
    "설계하기": {
      "rank": 44,
      "verb": "설계하기",
      "subjectCount": 2,
      "totalFrequency": 7,
      "inquiryPhase": "2단계",
      "phaseEnglish": "Focus",
      "phaseCharacter": "탐구·실험 설계",
      "recommendedStrategies": [
        "프로젝트 보드",
        "4칸 문제해결"
      ],
      "recommendedInfoStage": "2단계(탐색전략)",
      "subjects": [
        "과학과",
        "실과/정보과"
      ],
      "subjectFrequencies": {
        "과학과": 5,
        "실과/정보과": 2
      }
    },
    "평가하기": {
      "rank": 45,
      "verb": "평가하기",
      "subjectCount": 2,
      "totalFrequency": 6,
      "inquiryPhase": "7단계",
      "phaseEnglish": "Reflect",
      "phaseCharacter": "타당성 및 질적 판별",
      "recommendedStrategies": [
        "PMI",
        "출처 추적",
        "3-2-1 다리놓기"
      ],
      "recommendedInfoStage": "6단계(평가·성찰)",
      "subjects": [
        "국어과",
        "사회과"
      ],
      "subjectFrequencies": {
        "국어과": 5,
        "사회과": 1
      }
    },
    "감상하기": {
      "rank": 46,
      "verb": "감상하기",
      "subjectCount": 2,
      "totalFrequency": 3,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "호기심 및 심미적 인식",
      "recommendedStrategies": [
        "Y차트 확장",
        "See-Think-Wonder"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "국어과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "국어과": 2,
        "바슬즐(통합)": 1
      }
    },
    "경험하기": {
      "rank": 47,
      "verb": "경험하기",
      "subjectCount": 2,
      "totalFrequency": 3,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "직접/간접 경험 체득",
      "recommendedStrategies": [
        "도발적 자극",
        "실물 탐색"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "실과/정보과",
        "미술과"
      ],
      "subjectFrequencies": {
        "실과/정보과": 2,
        "미술과": 1
      }
    },
    "묘사하기": {
      "rank": 48,
      "verb": "묘사하기",
      "subjectCount": 2,
      "totalFrequency": 3,
      "inquiryPhase": "4단계",
      "phaseEnglish": "Organize",
      "phaseCharacter": "대상과 현상 상세 서술",
      "recommendedStrategies": [
        "CSI 루틴",
        "상세 묘사 기록"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "음악과",
        "영어과"
      ],
      "subjectFrequencies": {
        "음악과": 1,
        "영어과": 2
      }
    },
    "바꾸기": {
      "rank": 49,
      "verb": "바꾸기",
      "subjectCount": 2,
      "totalFrequency": 3,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "관점 전환 및 변형",
      "recommendedStrategies": [
        "이야기 이어쓰기",
        "관점 바꾸기"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "음악과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "음악과": 2,
        "바슬즐(통합)": 1
      }
    },
    "발견하기": {
      "rank": 50,
      "verb": "발견하기",
      "subjectCount": 2,
      "totalFrequency": 3,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "호기심 포착",
      "recommendedStrategies": [
        "See-Think-Wonder"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "음악과",
        "미술과"
      ],
      "subjectFrequencies": {
        "음악과": 1,
        "미술과": 2
      }
    },
    "발표하기": {
      "rank": 51,
      "verb": "발표하기",
      "subjectCount": 2,
      "totalFrequency": 3,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "청중 대상 브리핑",
      "recommendedStrategies": [
        "핵심 한 장 카드",
        "스케치 발표"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "체육과",
        "음악과"
      ],
      "subjectFrequencies": {
        "체육과": 1,
        "음악과": 2
      }
    },
    "보기": {
      "rank": 52,
      "verb": "보기",
      "subjectCount": 2,
      "totalFrequency": 3,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "시각적 대상 관찰",
      "recommendedStrategies": [
        "See-Think-Wonder"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "미술과",
        "영어과"
      ],
      "subjectFrequencies": {
        "미술과": 1,
        "영어과": 2
      }
    },
    "상상하기": {
      "rank": 53,
      "verb": "상상하기",
      "subjectCount": 2,
      "totalFrequency": 3,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "아이디어 발상",
      "recommendedStrategies": [
        "라면 대화",
        "Y차트 확장"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "국어과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "국어과": 1,
        "바슬즐(통합)": 2
      }
    },
    "소개하기": {
      "rank": 54,
      "verb": "소개하기",
      "subjectCount": 2,
      "totalFrequency": 3,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "타인 대상 안내 및 브리핑",
      "recommendedStrategies": [
        "핵심 한 장 카드",
        "미니북"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과",
        "영어과"
      ],
      "subjectFrequencies": {
        "국어과": 1,
        "영어과": 2
      }
    },
    "예측하기": {
      "rank": 55,
      "verb": "예측하기",
      "subjectCount": 2,
      "totalFrequency": 3,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "가설 및 결과 추측",
      "recommendedStrategies": [
        "KWLS",
        "예측하며 읽기"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "국어과",
        "영어과"
      ],
      "subjectFrequencies": {
        "국어과": 2,
        "영어과": 1
      }
    },
    "추측하기": {
      "rank": 56,
      "verb": "추측하기",
      "subjectCount": 2,
      "totalFrequency": 3,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "사전 정보 기반 짐작",
      "recommendedStrategies": [
        "가설 설정",
        "See-Think-Wonder"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "수학과",
        "영어과"
      ],
      "subjectFrequencies": {
        "수학과": 2,
        "영어과": 1
      }
    },
    "검색하기": {
      "rank": 57,
      "verb": "검색하기",
      "subjectCount": 2,
      "totalFrequency": 2,
      "inquiryPhase": "3단계",
      "phaseEnglish": "Investigate",
      "phaseCharacter": "디지털 및 서지 검색",
      "recommendedStrategies": [
        "Big6 정보탐색",
        "불리언 검색"
      ],
      "recommendedInfoStage": "3단계(소재파악·접근)",
      "subjects": [
        "국어과",
        "실과/정보과"
      ],
      "subjectFrequencies": {
        "국어과": 1,
        "실과/정보과": 1
      }
    },
    "계획하기": {
      "rank": 58,
      "verb": "계획하기",
      "subjectCount": 2,
      "totalFrequency": 2,
      "inquiryPhase": "2단계",
      "phaseEnglish": "Focus",
      "phaseCharacter": "탐구 계획 수립",
      "recommendedStrategies": [
        "프로젝트 보드",
        "탐색 계획서"
      ],
      "recommendedInfoStage": "2단계(탐색전략)",
      "subjects": [
        "도덕과",
        "실과/정보과"
      ],
      "subjectFrequencies": {
        "도덕과": 1,
        "실과/정보과": 1
      }
    },
    "구별하기": {
      "rank": 59,
      "verb": "구별하기",
      "subjectCount": 2,
      "totalFrequency": 2,
      "inquiryPhase": "2단계",
      "phaseEnglish": "Focus",
      "phaseCharacter": "개념 간 경계 파악",
      "recommendedStrategies": [
        "벤다이어그램",
        "프레이어 모델"
      ],
      "recommendedInfoStage": "2단계(탐색전략)",
      "subjects": [
        "국어과",
        "음악과"
      ],
      "subjectFrequencies": {
        "국어과": 1,
        "음악과": 1
      }
    },
    "질문하기": {
      "rank": 60,
      "verb": "질문하기",
      "subjectCount": 2,
      "totalFrequency": 2,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "탐구 질문 형성",
      "recommendedStrategies": [
        "KWLS",
        "질문 그물망",
        "질문 해부 전략"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "국어과",
        "미술과"
      ],
      "subjectFrequencies": {
        "국어과": 1,
        "미술과": 1
      }
    },
    "형성하기": {
      "rank": 61,
      "verb": "형성하기",
      "subjectCount": 2,
      "totalFrequency": 2,
      "inquiryPhase": "5단계",
      "phaseEnglish": "Generalize",
      "phaseCharacter": "개념 및 가치 내면화",
      "recommendedStrategies": [
        "문·구·단 루틴",
        "가치 정립"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "실과/정보과",
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "실과/정보과": 1,
        "바슬즐(통합)": 1
      }
    },
    "고려하기": {
      "rank": 62,
      "verb": "고려하기",
      "subjectCount": 1,
      "totalFrequency": 8,
      "inquiryPhase": "7단계",
      "phaseEnglish": "Reflect",
      "phaseCharacter": "다각적 맥락 숙고",
      "recommendedStrategies": [
        "PMI",
        "다관점 성찰"
      ],
      "recommendedInfoStage": "6단계(평가·성찰)",
      "subjects": [
        "국어과"
      ],
      "subjectFrequencies": {
        "국어과": 8
      }
    },
    "계산하기": {
      "rank": 63,
      "verb": "계산하기",
      "subjectCount": 1,
      "totalFrequency": 7,
      "inquiryPhase": "4단계",
      "phaseEnglish": "Organize",
      "phaseCharacter": "수학적 연산 및 데이터 처리",
      "recommendedStrategies": [
        "수치 데이터 계산표"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "수학과"
      ],
      "subjectFrequencies": {
        "수학과": 7
      }
    },
    "시도하기": {
      "rank": 64,
      "verb": "시도하기",
      "subjectCount": 1,
      "totalFrequency": 6,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "새로운 도전 과제 실행",
      "recommendedStrategies": [
        "GRASPS 시나리오 실행"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "체육과"
      ],
      "subjectFrequencies": {
        "체육과": 6
      }
    },
    "도출하기": {
      "rank": 65,
      "verb": "도출하기",
      "subjectCount": 1,
      "totalFrequency": 4,
      "inquiryPhase": "5단계",
      "phaseEnglish": "Generalize",
      "phaseCharacter": "결론 및 법칙 이끌어내기",
      "recommendedStrategies": [
        "헤드라인 루틴"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "과학과"
      ],
      "subjectFrequencies": {
        "과학과": 4
      }
    },
    "식별하기": {
      "rank": 66,
      "verb": "식별하기",
      "subjectCount": 1,
      "totalFrequency": 4,
      "inquiryPhase": "2단계",
      "phaseEnglish": "Focus",
      "phaseCharacter": "개념 요소 및 특징 식별",
      "recommendedStrategies": [
        "프레이어 모델",
        "개념 카드 소팅"
      ],
      "recommendedInfoStage": "2단계(탐색전략)",
      "subjects": [
        "영어과"
      ],
      "subjectFrequencies": {
        "영어과": 4
      }
    },
    "조정하기": {
      "rank": 67,
      "verb": "조정하기",
      "subjectCount": 1,
      "totalFrequency": 4,
      "inquiryPhase": "7단계",
      "phaseEnglish": "Reflect",
      "phaseCharacter": "전략 및 협력 재조정",
      "recommendedStrategies": [
        "월드카페",
        "아하 대화",
        "네모퉁이 토론"
      ],
      "recommendedInfoStage": "6단계(평가·성찰)",
      "subjects": [
        "국어과"
      ],
      "subjectFrequencies": {
        "국어과": 4
      }
    },
    "조직하기": {
      "rank": 68,
      "verb": "조직하기",
      "subjectCount": 1,
      "totalFrequency": 4,
      "inquiryPhase": "4단계",
      "phaseEnglish": "Organize",
      "phaseCharacter": "구조화 및 체계화",
      "recommendedStrategies": [
        "개념도(Concept Map)",
        "그래픽 조직자"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과"
      ],
      "subjectFrequencies": {
        "국어과": 4
      }
    },
    "요약하기": {
      "rank": 69,
      "verb": "요약하기",
      "subjectCount": 1,
      "totalFrequency": 3,
      "inquiryPhase": "5단계",
      "phaseEnglish": "Generalize",
      "phaseCharacter": "핵심 아이디어 압축",
      "recommendedStrategies": [
        "헤드라인 루틴",
        "문·구·단 루틴"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과"
      ],
      "subjectFrequencies": {
        "국어과": 3
      }
    },
    "체험하기": {
      "rank": 70,
      "verb": "체험하기",
      "subjectCount": 1,
      "totalFrequency": 3,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "오감 기반 실감 체험",
      "recommendedStrategies": [
        "현장 체험학습",
        "실물 조작"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "실과/정보과"
      ],
      "subjectFrequencies": {
        "실과/정보과": 3
      }
    },
    "구상하기": {
      "rank": 71,
      "verb": "구상하기",
      "subjectCount": 1,
      "totalFrequency": 2,
      "inquiryPhase": "2단계",
      "phaseEnglish": "Focus",
      "phaseCharacter": "개념 및 설계 구상",
      "recommendedStrategies": [
        "QFT",
        "아이디어 스케치"
      ],
      "recommendedInfoStage": "2단계(탐색전략)",
      "subjects": [
        "실과/정보과"
      ],
      "subjectFrequencies": {
        "실과/정보과": 2
      }
    },
    "그리기": {
      "rank": 72,
      "verb": "그리기",
      "subjectCount": 1,
      "totalFrequency": 2,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "시각적 드로잉 및 표현",
      "recommendedStrategies": [
        "스케치 노트",
        "정보 스케치"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "수학과"
      ],
      "subjectFrequencies": {
        "수학과": 2
      }
    },
    "답하기": {
      "rank": 73,
      "verb": "답하기",
      "subjectCount": 1,
      "totalFrequency": 2,
      "inquiryPhase": "5단계",
      "phaseEnglish": "Generalize",
      "phaseCharacter": "질문에 대한 답변 서술",
      "recommendedStrategies": [
        "토큰 대화",
        "띵페세"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "영어과"
      ],
      "subjectFrequencies": {
        "영어과": 2
      }
    },
    "묻기": {
      "rank": 74,
      "verb": "묻기",
      "subjectCount": 1,
      "totalFrequency": 2,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "질문 던지기",
      "recommendedStrategies": [
        "KWLS",
        "QFT"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "영어과"
      ],
      "subjectFrequencies": {
        "영어과": 2
      }
    },
    "준수하기": {
      "rank": 75,
      "verb": "준수하기",
      "subjectCount": 1,
      "totalFrequency": 2,
      "inquiryPhase": "7단계",
      "phaseEnglish": "Reflect",
      "phaseCharacter": "규칙 및 윤리 준수",
      "recommendedStrategies": [
        "연구/정보윤리 체크리스트"
      ],
      "recommendedInfoStage": "6단계(평가·성찰)",
      "subjects": [
        "국어과"
      ],
      "subjectFrequencies": {
        "국어과": 2
      }
    },
    "지시하기": {
      "rank": 76,
      "verb": "지시하기",
      "subjectCount": 1,
      "totalFrequency": 2,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "안내 및 규칙 전달",
      "recommendedStrategies": [
        "역할 분담 및 가이드"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "영어과"
      ],
      "subjectFrequencies": {
        "영어과": 2
      }
    },
    "감지하기": {
      "rank": 77,
      "verb": "감지하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "자극 인지",
      "recommendedStrategies": [
        "See-Think-Wonder"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "음악과"
      ],
      "subjectFrequencies": {
        "음악과": 1
      }
    },
    "개선하기": {
      "rank": 78,
      "verb": "개선하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "7단계",
      "phaseEnglish": "Reflect",
      "phaseCharacter": "피드백 기반 보완",
      "recommendedStrategies": [
        "동료 피드백 및 수정 루틴"
      ],
      "recommendedInfoStage": "6단계(평가·성찰)",
      "subjects": [
        "미술과"
      ],
      "subjectFrequencies": {
        "미술과": 1
      }
    },
    "고안하기": {
      "rank": 79,
      "verb": "고안하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "새 아이디어 및 방안 고안",
      "recommendedStrategies": [
        "브레인라이팅",
        "4칸 문제해결"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "도덕과"
      ],
      "subjectFrequencies": {
        "도덕과": 1
      }
    },
    "관계맺기": {
      "rank": 80,
      "verb": "관계맺기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "관계맺기",
      "recommendedStrategies": [
        "보·생·궁(See-Think-Wonder)",
        "Chalk Talk",
        "K-W-L"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "바슬즐(통합)": 1
      }
    },
    "관련짓기": {
      "rank": 81,
      "verb": "관련짓기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "4단계",
      "phaseEnglish": "Organize",
      "phaseCharacter": "상호 연관성 규명",
      "recommendedStrategies": [
        "생각 그물망",
        "인과관계 사슬망"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "미술과"
      ],
      "subjectFrequencies": {
        "미술과": 1
      }
    },
    "관리하기": {
      "rank": 82,
      "verb": "관리하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "자원 및 산출물 유지 관리",
      "recommendedStrategies": [
        "프로젝트 보드"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "바슬즐(통합)": 1
      }
    },
    "교환하기": {
      "rank": 83,
      "verb": "교환하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "7단계",
      "phaseEnglish": "Reflect",
      "phaseCharacter": "의견 및 피드백 교환",
      "recommendedStrategies": [
        "월드카페",
        "동료 평가"
      ],
      "recommendedInfoStage": "6단계(평가·성찰)",
      "subjects": [
        "국어과"
      ],
      "subjectFrequencies": {
        "국어과": 1
      }
    },
    "구현하기": {
      "rank": 84,
      "verb": "구현하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "아이디어의 실제적 구현",
      "recommendedStrategies": [
        "메이커 활동",
        "코딩/제작"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "바슬즐(통합)": 1
      }
    },
    "권리누리기??": {
      "rank": 85,
      "verb": "권리누리기??",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "시민적 권리 실천",
      "recommendedStrategies": [
        "행동 실천 프로젝트"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "바슬즐(통합)": 1
      }
    },
    "나열하기": {
      "rank": 86,
      "verb": "나열하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "4단계",
      "phaseEnglish": "Organize",
      "phaseCharacter": "순서적 목록화",
      "recommendedStrategies": [
        "그래픽 조직자",
        "타임라인"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "사회과"
      ],
      "subjectFrequencies": {
        "사회과": 1
      }
    },
    "답사하기": {
      "rank": 87,
      "verb": "답사하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "3단계",
      "phaseEnglish": "Investigate",
      "phaseCharacter": "현장 답사 및 조사",
      "recommendedStrategies": [
        "현장 답사 일지",
        "인터뷰"
      ],
      "recommendedInfoStage": "3단계(소재파악·접근)",
      "subjects": [
        "사회과"
      ],
      "subjectFrequencies": {
        "사회과": 1
      }
    },
    "대응하기": {
      "rank": 88,
      "verb": "대응하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "상황에 맞는 능동적 대처",
      "recommendedStrategies": [
        "역할극",
        "시나리오 대응"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "바슬즐(통합)": 1
      }
    },
    "대처하기": {
      "rank": 89,
      "verb": "대처하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "위기 및 문제 대처",
      "recommendedStrategies": [
        "안전 매뉴얼 제작",
        "시뮬레이션"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "체육과"
      ],
      "subjectFrequencies": {
        "체육과": 1
      }
    },
    "모방하기": {
      "rank": 90,
      "verb": "모방하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "시범 관찰 후 따라하기",
      "recommendedStrategies": [
        "기본 동작 모델링"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "음악과"
      ],
      "subjectFrequencies": {
        "음악과": 1
      }
    },
    "바라보기": {
      "rank": 91,
      "verb": "바라보기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "관점 인식 및 관찰",
      "recommendedStrategies": [
        "See-Think-Wonder"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "도덕과"
      ],
      "subjectFrequencies": {
        "도덕과": 1
      }
    },
    "반영하기": {
      "rank": 92,
      "verb": "반영하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "7단계",
      "phaseEnglish": "Reflect",
      "phaseCharacter": "피드백 수용 및 적용",
      "recommendedStrategies": [
        "동료 피드백 수정 루틴"
      ],
      "recommendedInfoStage": "6단계(평가·성찰)",
      "subjects": [
        "도덕과"
      ],
      "subjectFrequencies": {
        "도덕과": 1
      }
    },
    "사고하기": {
      "rank": 93,
      "verb": "사고하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "5단계",
      "phaseEnglish": "Generalize",
      "phaseCharacter": "고차원적 사고 전개",
      "recommendedStrategies": [
        "라면 대화",
        "PMI"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "실과/정보과"
      ],
      "subjectFrequencies": {
        "실과/정보과": 1
      }
    },
    "선별하기": {
      "rank": 94,
      "verb": "선별하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "3단계",
      "phaseEnglish": "Investigate",
      "phaseCharacter": "적합한 자료 선택",
      "recommendedStrategies": [
        "정보 장바구니",
        "출처 추적"
      ],
      "recommendedInfoStage": "3단계(소재파악·접근)",
      "subjects": [
        "국어과"
      ],
      "subjectFrequencies": {
        "국어과": 1
      }
    },
    "설정하기": {
      "rank": 95,
      "verb": "설정하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "2단계",
      "phaseEnglish": "Focus",
      "phaseCharacter": "목표 및 조건 설정",
      "recommendedStrategies": [
        "탐구 계획서",
        "조건 설정표"
      ],
      "recommendedInfoStage": "2단계(탐색전략)",
      "subjects": [
        "수학과"
      ],
      "subjectFrequencies": {
        "수학과": 1
      }
    },
    "성찰하기": {
      "rank": 96,
      "verb": "성찰하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "7단계",
      "phaseEnglish": "Reflect",
      "phaseCharacter": "사고 변화 메타인지 회고",
      "recommendedStrategies": [
        "예전에는-지금은 루틴",
        "배움 여정 지도"
      ],
      "recommendedInfoStage": "6단계(평가·성찰)",
      "subjects": [
        "도덕과"
      ],
      "subjectFrequencies": {
        "도덕과": 1
      }
    },
    "세기": {
      "rank": 97,
      "verb": "세기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "3단계",
      "phaseEnglish": "Investigate",
      "phaseCharacter": "수량 데이터 측정",
      "recommendedStrategies": [
        "수량 데이터 시트"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "수학과"
      ],
      "subjectFrequencies": {
        "수학과": 1
      }
    },
    "수용하기": {
      "rank": 98,
      "verb": "수용하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "7단계",
      "phaseEnglish": "Reflect",
      "phaseCharacter": "타인의견 및 다양성 포용",
      "recommendedStrategies": [
        "월드카페",
        "공감적 경청"
      ],
      "recommendedInfoStage": "6단계(평가·성찰)",
      "subjects": [
        "국어과"
      ],
      "subjectFrequencies": {
        "국어과": 1
      }
    },
    "예상하기": {
      "rank": 99,
      "verb": "예상하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "앞선 전개 가설 설정",
      "recommendedStrategies": [
        "KWLS",
        "예측하며 읽기"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "수학과"
      ],
      "subjectFrequencies": {
        "수학과": 1
      }
    },
    "움직이기": {
      "rank": 100,
      "verb": "움직이기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "신체 움직임 구현",
      "recommendedStrategies": [
        "움직임 표현 활동"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "체육과"
      ],
      "subjectFrequencies": {
        "체육과": 1
      }
    },
    "융합하기": {
      "rank": 101,
      "verb": "융합하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "이종 영역 지식 결합",
      "recommendedStrategies": [
        "융합 프로젝트 보드"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "미술과"
      ],
      "subjectFrequencies": {
        "미술과": 1
      }
    },
    "인지하기": {
      "rank": 102,
      "verb": "인지하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "기본 개념 인지",
      "recommendedStrategies": [
        "프레이어 모델",
        "어휘 카드"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "국어과"
      ],
      "subjectFrequencies": {
        "국어과": 1
      }
    },
    "재미느끼기": {
      "rank": 103,
      "verb": "재미느끼기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "흥미 및 정서적 몰입",
      "recommendedStrategies": [
        "놀이 기반 탐색"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "국어과"
      ],
      "subjectFrequencies": {
        "국어과": 1
      }
    },
    "전달하기": {
      "rank": 104,
      "verb": "전달하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "메시지 소통",
      "recommendedStrategies": [
        "핵심 한 장 카드",
        "카드뉴스"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과"
      ],
      "subjectFrequencies": {
        "국어과": 1
      }
    },
    "전시하기": {
      "rank": 105,
      "verb": "전시하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "산출물 갤러리 공개",
      "recommendedStrategies": [
        "갤러리 워크",
        "학급 전시회"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "바슬즐(통합)": 1
      }
    },
    "접근하기": {
      "rank": 106,
      "verb": "접근하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "3단계",
      "phaseEnglish": "Investigate",
      "phaseCharacter": "정보원 소재 도달",
      "recommendedStrategies": [
        "도서관 DDC 서가 접근"
      ],
      "recommendedInfoStage": "3단계(소재파악·접근)",
      "subjects": [
        "국어과"
      ],
      "subjectFrequencies": {
        "국어과": 1
      }
    },
    "제시하기": {
      "rank": 107,
      "verb": "제시하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "아이디어 공유 및 발제",
      "recommendedStrategies": [
        "핵심 한 장 카드",
        "네모퉁이 토론"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "국어과"
      ],
      "subjectFrequencies": {
        "국어과": 1
      }
    },
    "제안하기": {
      "rank": 108,
      "verb": "제안하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "6단계",
      "phaseEnglish": "Transfer",
      "phaseCharacter": "해결책 및 정책 건의",
      "recommendedStrategies": [
        "제안서 쓰기",
        "네모퉁이 토론"
      ],
      "recommendedInfoStage": "5단계(종합·표현)",
      "subjects": [
        "도덕과"
      ],
      "subjectFrequencies": {
        "도덕과": 1
      }
    },
    "짐작하기": {
      "rank": 109,
      "verb": "짐작하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "단서 기반 상황 추측",
      "recommendedStrategies": [
        "문맥 단서 추론"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "국어과"
      ],
      "subjectFrequencies": {
        "국어과": 1
      }
    },
    "집중하기": {
      "rank": 110,
      "verb": "집중하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "2단계",
      "phaseEnglish": "Focus",
      "phaseCharacter": "초점 맞추기",
      "recommendedStrategies": [
        "QFT",
        "질문 초점(Q-Focus)"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "국어과"
      ],
      "subjectFrequencies": {
        "국어과": 1
      }
    },
    "측정하기": {
      "rank": 111,
      "verb": "측정하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "3단계",
      "phaseEnglish": "Investigate",
      "phaseCharacter": "양적 데이터 계측",
      "recommendedStrategies": [
        "측정 기록표"
      ],
      "recommendedInfoStage": "4단계(정보추출·분석)",
      "subjects": [
        "체육과"
      ],
      "subjectFrequencies": {
        "체육과": 1
      }
    },
    "협력하기": {
      "rank": 112,
      "verb": "협력하기",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "7단계",
      "phaseEnglish": "Reflect",
      "phaseCharacter": "동료와의 상호 협력",
      "recommendedStrategies": [
        "띵페세",
        "월드카페"
      ],
      "recommendedInfoStage": "6단계(평가·성찰)",
      "subjects": [
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "바슬즐(통합)": 1
      }
    },
    "호기심갖기??": {
      "rank": 113,
      "verb": "호기심갖기??",
      "subjectCount": 1,
      "totalFrequency": 1,
      "inquiryPhase": "1단계",
      "phaseEnglish": "Engage",
      "phaseCharacter": "탐구 동기 유발",
      "recommendedStrategies": [
        "도발적 자극",
        "질문 그물망"
      ],
      "recommendedInfoStage": "1단계(과제정의)",
      "subjects": [
        "바슬즐(통합)"
      ],
      "subjectFrequencies": {
        "바슬즐(통합)": 1
      }
    }
  },
  "subjectSkills": {
    "국어과": [
      "표현하기",
      "탐색하기",
      "활용하기",
      "소통하기",
      "제작하기",
      "파악하기",
      "문제해결하기",
      "생각하기",
      "참여하기",
      "분석하기",
      "비교하기",
      "공유하기",
      "확인하기",
      "관찰하기",
      "읽기",
      "쓰기",
      "점검하기",
      "듣기",
      "이해하기",
      "인식하기",
      "구성하기",
      "사용하기",
      "추론하기",
      "놀이하기",
      "선택하기",
      "실천하기",
      "반응하기",
      "정리하기",
      "생성하기",
      "말하기",
      "평가하기",
      "감상하기",
      "상상하기",
      "소개하기",
      "예측하기",
      "검색하기",
      "구별하기",
      "질문하기",
      "고려하기",
      "조정하기",
      "조직하기",
      "요약하기",
      "준수하기",
      "교환하기",
      "선별하기",
      "수용하기",
      "인지하기",
      "재미느끼기",
      "전달하기",
      "접근하기",
      "제시하기",
      "짐작하기",
      "집중하기"
    ],
    "도덕과": [
      "탐색하기",
      "설명하기",
      "소통하기",
      "생각하기",
      "탐구하기",
      "조사하기",
      "관찰하기",
      "점검하기",
      "살펴보기",
      "선택하기",
      "찾기",
      "계획하기",
      "고안하기",
      "바라보기",
      "반영하기",
      "성찰하기",
      "제안하기"
    ],
    "사회과": [
      "표현하기",
      "탐색하기",
      "활용하기",
      "파악하기",
      "문제해결하기",
      "참여하기",
      "탐구하기",
      "조사하기",
      "분석하기",
      "비교하기",
      "해석하기",
      "확인하기",
      "관찰하기",
      "수집하기",
      "구성하기",
      "추론하기",
      "선택하기",
      "분류하기",
      "찾기",
      "생성하기",
      "평가하기",
      "나열하기",
      "답사하기"
    ],
    "수학과": [
      "표현하기",
      "설명하기",
      "제작하기",
      "문제해결하기",
      "탐구하기",
      "비교하기",
      "해석하기",
      "읽기",
      "쓰기",
      "수집하기",
      "나타내기",
      "사용하기",
      "추론하기",
      "연결하기",
      "분류하기",
      "정리하기",
      "추측하기",
      "계산하기",
      "그리기",
      "설정하기",
      "세기",
      "예상하기"
    ],
    "과학과": [
      "표현하기",
      "활용하기",
      "설명하기",
      "소통하기",
      "문제해결하기",
      "조사하기",
      "분석하기",
      "비교하기",
      "공유하기",
      "적용하기",
      "해석하기",
      "관찰하기",
      "수집하기",
      "인식하기",
      "사용하기",
      "분류하기",
      "정리하기",
      "설계하기",
      "도출하기"
    ],
    "실과/정보과": [
      "탐색하기",
      "설명하기",
      "제작하기",
      "파악하기",
      "문제해결하기",
      "참여하기",
      "활동하기",
      "공유하기",
      "적용하기",
      "확인하기",
      "살펴보기",
      "실천하기",
      "설계하기",
      "경험하기",
      "검색하기",
      "계획하기",
      "형성하기",
      "체험하기",
      "구상하기",
      "사고하기"
    ],
    "체육과": [
      "표현하기",
      "탐색하기",
      "활용하기",
      "파악하기",
      "활동하기",
      "적용하기",
      "이해하기",
      "구성하기",
      "발표하기",
      "시도하기",
      "대처하기",
      "움직이기",
      "측정하기"
    ],
    "음악과": [
      "표현하기",
      "탐색하기",
      "활용하기",
      "설명하기",
      "소통하기",
      "제작하기",
      "생각하기",
      "활동하기",
      "듣기",
      "인식하기",
      "나타내기",
      "놀이하기",
      "돌아보기",
      "반응하기",
      "묘사하기",
      "바꾸기",
      "발견하기",
      "발표하기",
      "구별하기",
      "감지하기",
      "모방하기"
    ],
    "미술과": [
      "탐색하기",
      "활용하기",
      "설명하기",
      "제작하기",
      "생각하기",
      "참여하기",
      "분석하기",
      "공유하기",
      "적용하기",
      "해석하기",
      "나타내기",
      "연결하기",
      "돌아보기",
      "반응하기",
      "경험하기",
      "발견하기",
      "보기",
      "질문하기",
      "개선하기",
      "관련짓기",
      "융합하기"
    ],
    "영어과": [
      "표현하기",
      "활용하기",
      "소통하기",
      "파악하기",
      "확인하기",
      "읽기",
      "쓰기",
      "점검하기",
      "듣기",
      "이해하기",
      "찾기",
      "말하기",
      "묘사하기",
      "보기",
      "소개하기",
      "예측하기",
      "추측하기",
      "식별하기",
      "답하기",
      "묻기",
      "지시하기"
    ],
    "바슬즐(통합)": [
      "표현하기",
      "탐색하기",
      "활용하기",
      "설명하기",
      "소통하기",
      "제작하기",
      "생각하기",
      "참여하기",
      "탐구하기",
      "조사하기",
      "활동하기",
      "살펴보기",
      "놀이하기",
      "실천하기",
      "연결하기",
      "돌아보기",
      "감상하기",
      "바꾸기",
      "상상하기",
      "형성하기",
      "관계맺기",
      "관리하기",
      "구현하기",
      "권리누리기??",
      "대응하기",
      "전시하기",
      "협력하기",
      "호기심갖기??"
    ]
  },
  "strategies": [
    {
      "id": 1,
      "name": "KWLS",
      "description": "KWL에 S(Still wondering) 추가해 '아직 궁금한 것' 을 기록",
      "linkedVerbs": [
        "예측하기",
        "질문하기",
        "탐색하기"
      ],
      "genre": "논픽션(주장-근거)",
      "targetGrade": "전학년",
      "infoLiteracyStage": "1단계"
    },
    {
      "id": 2,
      "name": "SQ3R",
      "description": "Survey-Question-Read-Recite-Review 5단계로 읽기 전·중·후 활동 구조화",
      "linkedVerbs": [
        "읽기",
        "파악하기",
        "질문하기",
        "요약하기"
      ],
      "genre": "논픽션(주장-근거)",
      "targetGrade": "고",
      "infoLiteracyStage": "1단계"
    },
    {
      "id": 3,
      "name": "그래픽 조직자",
      "description": "순서·비교·인과 등 정보 유형별 도표 활용",
      "linkedVerbs": [
        "정리하기",
        "분류하기",
        "조직하기",
        "조사하기"
      ],
      "genre": "논픽션(원인-결과, 비교-대조)",
      "targetGrade": "전학년",
      "infoLiteracyStage": "1단계"
    },
    {
      "id": 4,
      "name": "벤다이어그램",
      "description": "중첩 원으로 두 개념 공통점·차이점 시각화",
      "linkedVerbs": [
        "비교하기",
        "구별하기",
        "분류하기"
      ],
      "genre": "논픽션(비교-대조)",
      "targetGrade": "전학년",
      "infoLiteracyStage": "1단계"
    },
    {
      "id": 5,
      "name": "사슬 그리기",
      "description": "사건의 인과를 연속 고리로 시각화",
      "linkedVerbs": [
        "연결하기",
        "이해하기",
        "파악하기"
      ],
      "genre": "논픽션(원인-결과)",
      "targetGrade": "중·고",
      "infoLiteracyStage": "1단계"
    },
    {
      "id": 6,
      "name": "생각 그물망",
      "description": "알고 있는 개념과 새 정보를 선으로 연결해 개념 관계 시각화",
      "linkedVerbs": [
        "연결하기",
        "추론하기",
        "조직하기",
        "조사하기"
      ],
      "genre": "논픽션(비교-대조, 원인-결과)",
      "targetGrade": "중·고",
      "infoLiteracyStage": "1단계"
    },
    {
      "id": 7,
      "name": "라면 대화",
      "description": "‘만약~라면?’ 가정으로 사고 확장",
      "linkedVerbs": [
        "생각하기",
        "추론하기",
        "토론하기"
      ],
      "genre": "논픽션, 픽션",
      "targetGrade": "전학년",
      "infoLiteracyStage": "2단계"
    },
    {
      "id": 8,
      "name": "4칸 문제해결",
      "description": "문제–조건–풀이–해결을 4개면에 정리",
      "linkedVerbs": [
        "해결하기",
        "조직하기",
        "설명하기"
      ],
      "genre": "논픽션(원인-결과)",
      "targetGrade": "중·고",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 9,
      "name": "PMI",
      "description": "Plus/Minus/Interesting 관점으로 제안 평가",
      "linkedVerbs": [
        "평가하기",
        "고려하기",
        "분석하기"
      ],
      "genre": "논픽션, 픽션",
      "targetGrade": "중·고",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 10,
      "name": "Y차트 확장",
      "description": "보이는/느끼는/상상하는 칸에 작성 후 아이디어 연결 및 질문 추가",
      "linkedVerbs": [
        "감상하기",
        "분석하기",
        "표현하기"
      ],
      "genre": "픽션, 논픽션(비교-대조)",
      "targetGrade": "저·중",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 11,
      "name": "네모퉁이 토론",
      "description": "4입장 위치 선정 후 근거 토의",
      "linkedVerbs": [
        "비교하기",
        "조정하기",
        "주장하기"
      ],
      "genre": "논픽션, 픽션",
      "targetGrade": "중·고",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 12,
      "name": "띵페세(Think-Pair-Share)",
      "description": "개별 사고→짝 토의→전체 공유 3단계",
      "linkedVerbs": [
        "말하기",
        "소통하기",
        "공유하기"
      ],
      "genre": "논픽션, 픽션",
      "targetGrade": "전학년",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 13,
      "name": "말풍선 설명",
      "description": "말풍선으로 설명 이어붙여 작성하거나 다른의견 제시",
      "linkedVerbs": [
        "표현하기",
        "설명하기",
        "생각하기"
      ],
      "genre": "픽션",
      "targetGrade": "저·중",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 14,
      "name": "미니북 제작",
      "description": "A4 한 장 접어 만든 8p 소책자 제작",
      "linkedVerbs": [
        "제작하기",
        "구성하기",
        "표현하기"
      ],
      "genre": "논픽션, 픽션",
      "targetGrade": "저·중",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 15,
      "name": "브레인라이팅 (6-3-5)",
      "description": "6명·3아이디어·5분 릴레이 작성",
      "linkedVerbs": [
        "생성하기",
        "연결하기",
        "공유하기"
      ],
      "genre": "논픽션, 픽션",
      "targetGrade": "중·고",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 16,
      "name": "스케치 노트",
      "description": "그림+텍스트로 핵심 정보 시각 요약",
      "linkedVerbs": [
        "표현하기",
        "요약하기",
        "정리하기",
        "조사하기"
      ],
      "genre": "픽션, 논픽션(설명문)",
      "targetGrade": "중·고",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 17,
      "name": "아하 대화",
      "description": "아하!라고 답하며 설명듣기",
      "linkedVerbs": [
        "소통하기",
        "조정하기",
        "참여하기"
      ],
      "genre": "논픽션, 픽션",
      "targetGrade": "전학년",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 18,
      "name": "월드카페",
      "description": "테이블 순환 대화로 아이디어 확산",
      "linkedVerbs": [
        "교환하기",
        "조정하기",
        "참여하기"
      ],
      "genre": "논픽션, 픽션",
      "targetGrade": "중·고",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 19,
      "name": "의견벽",
      "description": "포스트잇 등등으로 의견 수렴 후 분류",
      "linkedVerbs": [
        "공유하기",
        "분류하기",
        "관련짓기"
      ],
      "genre": "논픽션(비교-대조)",
      "targetGrade": "전학년",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 20,
      "name": "이야기별 그리기",
      "description": "이야기나 관찰 내용을 읽고 이해한 후, 사건의 흐름을 재구성함",
      "linkedVerbs": [
        "이해하기",
        "표현하기",
        "추론하기",
        "분석하기",
        "정리하기"
      ],
      "genre": "픽션",
      "targetGrade": "중·고",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 21,
      "name": "정보 스케치",
      "description": "키워드·아이콘 자유 배치로 정보 구조 시각화",
      "linkedVerbs": [
        "표현하기",
        "조직하기",
        "정리하기",
        "조사하기"
      ],
      "genre": "논픽션(비교-대조)",
      "targetGrade": "중·고",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 22,
      "name": "정보 장바구니",
      "description": "시각적 공간에 자료를 수집·분류",
      "linkedVerbs": [
        "수집하기",
        "분류하기",
        "선별하기"
      ],
      "genre": "논픽션(주장-근거)",
      "targetGrade": "중·고",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 23,
      "name": "질문 그물망",
      "description": "중심 질문에서 파생 질문을 그물 형태로 확장",
      "linkedVerbs": [
        "질문하기",
        "생성하기",
        "탐색하기"
      ],
      "genre": "논픽션(주장-근거)",
      "targetGrade": "전학년",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 24,
      "name": "질문 해부 전략",
      "description": "누가?·왜?,어떻게? 등으로 질문 세분화[5W1H]",
      "linkedVerbs": [
        "질문하기",
        "분석하기"
      ],
      "genre": "논픽션",
      "targetGrade": "중·고",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 25,
      "name": "출처 추적",
      "description": "정보출처를 시각화하여 정보의 신뢰성 판단",
      "linkedVerbs": [
        "조사하기",
        "분석하기",
        "정리하기",
        "평가하기"
      ],
      "genre": "논픽션, 픽션",
      "targetGrade": "중·고",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 26,
      "name": "토큰 대화",
      "description": "토큰을 가지고 타인과 대화를 진행",
      "linkedVerbs": [
        "소통하기",
        "공유하기",
        "설명하기"
      ],
      "genre": "논픽션, 픽션",
      "targetGrade": "전학년",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 27,
      "name": "프레이어 모델",
      "description": "핵심개념을 바탕으로 4개면에 정의, 속성, 해당사례, 해당하지 않는 것을 기재",
      "linkedVerbs": [
        "분류하기",
        "식별하기",
        "이해하기"
      ],
      "genre": "논픽션(비교-대조)",
      "targetGrade": "중·고",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 28,
      "name": "프로젝트 보드",
      "description": "단계별 과정 사진·메모를 스티커에 기록해 게시",
      "linkedVerbs": [
        "정리하기",
        "계획하기",
        "공유하기"
      ],
      "genre": "논픽션(설명문)",
      "targetGrade": "중·고",
      "infoLiteracyStage": "전 단계 공통"
    },
    {
      "id": 29,
      "name": "핵심 한 장 카드",
      "description": "중요 개념을 카드 한 장에 요약 전시·교환",
      "linkedVerbs": [
        "제시하기",
        "설명하기",
        "전달하기"
      ],
      "genre": "픽션(단편), 논픽션(설명문)",
      "targetGrade": "중·고",
      "infoLiteracyStage": "전 단계 공통"
    }
  ]
};

