/* =====================================================================
 *  온톨로지 지식 베이스(KB) 구성
 *  TTL 원본 → 교과/도서관/탐구단계/수업전략/독서전략 정규화 객체
 * ===================================================================== */
(function (global) {
  'use strict';
  const { Graph, localName, parse } = global.TTL;

  // 파일명 → 교과 키
  const SUBJECT_FILES = {
    '국어과.ttl': { key: 'korean', name: '국어', dbName: '국어과', icon: '📖', grades: [1, 2, 3, 4, 5, 6] },
    '수학과.ttl': { key: 'math', name: '수학', dbName: '수학과', icon: '➗', grades: [1, 2, 3, 4, 5, 6] },
    '통합교과.ttl': { key: 'integrated', name: '통합교과(바른 생활·슬기로운 생활·즐거운 생활)', short: '통합교과', dbName: '바슬즐(통합)', icon: '🌱', grades: [1, 2] },
    '사회과.ttl': { key: 'social', name: '사회', dbName: '사회과', icon: '🗺️', grades: [3, 4, 5, 6] },
    '과학과.ttl': { key: 'science', name: '과학', dbName: '과학과', icon: '🔬', grades: [3, 4, 5, 6] },
    '도덕과.ttl': { key: 'moral', name: '도덕', dbName: '도덕과', icon: '🤝', grades: [3, 4, 5, 6] },
    '영어과.ttl': { key: 'english', name: '영어', dbName: '영어과', icon: '🔤', grades: [3, 4, 5, 6] },
    '체육과.ttl': { key: 'pe', name: '체육', dbName: '체육과', icon: '⚽', grades: [3, 4, 5, 6] },
    '음악과.ttl': { key: 'music', name: '음악', dbName: '음악과', icon: '🎵', grades: [3, 4, 5, 6] },
    '미술과.ttl': { key: 'art', name: '미술', dbName: '미술과', icon: '🎨', grades: [3, 4, 5, 6] },
    '실과.ttl': { key: 'practical', name: '실과', dbName: '실과/정보과', icon: '🛠️', grades: [5, 6] },
  };
  const LIBRARY_FILE = 'library_information_life_2022.ttl';

  function gradeBandOf(grade) { return grade <= 2 ? '1-2' : grade <= 4 ? '3-4' : '5-6'; }

  /**
   * TTL의 targetSchoolLevel 문자열("전학년", "저", "중", "고", "저·중", "중·고")을
   * 앱 내부 학년군 배열(['1-2','3-4','5-6'])로 변환
   */
  function parseSchoolLevelToBands(levelStr) {
    const raw = String(levelStr || '').replace(/\s+/g, '');
    if (!raw || raw.includes('전학년')) return ['1-2', '3-4', '5-6'];
    const bands = [];
    if (raw.includes('저')) bands.push('1-2');
    if (raw.includes('중')) bands.push('3-4');
    if (raw.includes('고')) bands.push('5-6');
    return bands.length ? bands : ['1-2', '3-4', '5-6'];
  }

  function formatLevelLabelFromBands(bands) {
    const set = new Set(bands || ['1-2', '3-4', '5-6']);
    const has12 = set.has('1-2'), has34 = set.has('3-4'), has56 = set.has('5-6');
    if (has12 && has34 && has56) return '전학년 (1~6학년)';
    if (has12 && has34) return '저·중학년 (1~4학년)';
    if (has34 && has56) return '중·고학년 (3~6학년)';
    if (has12) return '저학년 전용 (1~2학년)';
    if (has34) return '중학년 전용 (3~4학년)';
    if (has56) return '고학년 전용 (5~6학년)';
    return '전학년 (1~6학년)';
  }

  function buildSubject(g, file, meta) {
    const subjIri = g.ofType('Subject', file)[0];
    if (!subjIri) return null;
    const areas = g.all(subjIri, 'hasArea').map(o => o.v);
    const competencies = g.all(subjIri, 'developsCompetency').map(o => ({
      name: g.label(o.v), desc: g.text(o.v, 'description'),
    }));
    // developsCompetency 가 개별 문장으로 흩어져 있으므로 역방향도 수집
    if (!competencies.length) {
      g.ofType('Competency', file).forEach(c => competencies.push({ name: g.label(c), desc: g.text(c, 'description') }));
    }
    const areaObjs = areas.map(a => {
      const coreIris = g.all(a, 'hasCoreIdea').map(o => o.v);
      const elemIris = g.all(a, 'hasContentElement').map(o => o.v);
      const coreIdeas = coreIris.map((c, idx) => {
        const m = localName(c).match(/CoreIdea_(\d+)$/);
        return { id: localName(c), no: m ? +m[1] : idx + 1, text: g.text(c, 'description') || g.label(c), knowledge: [] };
      });
      const skills = [], attitudes = [], knowledge = [];
      elemIris.forEach(e => {
        const label = g.label(e);
        const ln = localName(e);
        if (g.isA(e, 'ProcessSkill')) skills.push(label);
        else if (g.isA(e, 'ValueAttitude')) attitudes.push(label);
        else {
          knowledge.push(label);
          const m = ln.match(/^(.*)_Elem_(\d+)_\d+$/);
          const ci = m ? (coreIdeas.find(c => c.id === `${m[1]}_CoreIdea_${m[2]}`) || coreIdeas.find(c => c.no === +m[2])) : null;
          (ci || coreIdeas[0] || { knowledge: [] }).knowledge.push(label);
        }
      });
      return { id: localName(a), name: g.label(a), coreIdeas, knowledge, skills, attitudes };
    });
    const defaultCompetencies = competencies.map(c => ({ name: c.name || '', desc: c.desc || '' }));
    return {
      key: meta.key, name: meta.name, short: meta.short || meta.name, dbName: meta.dbName, icon: meta.icon,
      grades: meta.grades, file,
      desc: g.text(subjIri, 'description'),
      competencies: defaultCompetencies.map(c => ({ ...c })),
      defaultCompetencies,
      areas: areaObjs,
    };
  }

  function gbLabel(g, iri) {
    const ln = localName(iri);
    const m = ln.match(/(\d)_(\d)$/);
    return m ? `${m[1]}-${m[2]}` : g.label(iri);
  }

  function buildLibrary(g) {
    const file = LIBRARY_FILE;
    const subj = g.ofType('Subject', file)[0];
    const areaIris = subj ? g.all(subj, 'hasArea').map(o => o.v) : g.ofType('Area', file);
    const standards = [];
    const areas = areaIris.map((a, idx) => {
      const stdIris = g.all(a, 'hasAchievementStandard').map(o => o.v);
      const area = {
        id: localName(a), no: idx + 1, name: g.label(a),
        coreIdea: g.all(a, 'hasCoreIdea').map(o => g.label(o.v)).join(' '),
        knowledge: g.all(a, 'hasKnowledgeElement').map(o => ({ text: g.label(o.v), band: gbLabel(g, g.one(o.v, 'targetsGradeBand')) })),
        skills: g.all(a, 'hasSkillElement').map(o => g.label(o.v)),
        attitudes: g.all(a, 'hasAttitudeElement').map(o => g.label(o.v)),
        standards: [],
      };
      stdIris.forEach(s => {
        const std = {
          id: localName(s), code: g.one(s, 'standardCode'), text: g.label(s),
          desc: g.text(s, 'standardDescription'), band: gbLabel(g, g.one(s, 'targetsGradeBand')),
          areaId: area.id, areaName: area.name,
        };
        area.standards.push(std); standards.push(std);
      });
      return area;
    });
    const competencies = subj
      ? g.all(subj, 'developsCompetency').map(o => ({
          name: g.label(o.v),
          desc: g.text(o.v, 'description') || g.text(o.v, 'comment') || '',
        }))
      : [];
    const defaultCompetencies = competencies.map(c => ({ ...c }));
    return { name: '도서관과 정보생활', areas, standards, competencies, defaultCompetencies };
  }

  function buildInquiry(g) {
    const phases = g.ofType('InquiryPhase').map(p => {
      // 3단계 개념기반 탐구에서는 concept_inquiry.ttl 자체에 정의된 ci:InquiryStrategy(20종)만 노출
      const strat = g.all(p, 'hasStrategy')
        .filter(o => g.isA(o.v, 'InquiryStrategy'))
        .map(o => {
          const iri = o.v;
          const level = g.text(iri, 'targetSchoolLevel');
          const strategyType = g.text(iri, 'strategyType');
          const desc = g.text(iri, 'strategyDescription') || g.text(iri, 'comment');
          return {
            iri,
            id: localName(iri),
            name: g.label(iri),
            desc,
            strategyType,
            routine: strategyType === '사고 루틴' || g.isA(iri, 'ThinkingRoutine'),
            activitySteps: g.text(iri, 'activitySteps'),
            teacherPrompt: g.text(iri, 'teacherPrompt'),
            expectedProduct: g.text(iri, 'expectedProduct'),
            level,
            bands: parseSchoolLevelToBands(level),
            verbs: g.all(iri, 'relatedSkillVerb').map(v => g.label(v.v)),
          };
        });
      return {
        id: localName(p),
        seq: +g.one(p, 'sequenceNumber') || 0,
        name: g.label(p),
        goal: g.text(p, 'phaseGoal') || g.text(p, 'comment'),
        desc: g.text(p, 'phaseGoal') || g.text(p, 'comment'),
        teacherRole: g.text(p, 'teacherRole'),
        keyQuestionExample: g.text(p, 'keyQuestionExample'),
        assessmentFocus: g.text(p, 'assessmentFocus'),
        strategies: strat,
      };
    }).sort((a, b) => a.seq - b.seq);
    return { phases };
  }

  function buildInstructionStrategies(g) {
    return g.ofType('InstructionalStrategy').map(s => {
      const level = g.text(s, 'targetSchoolLevel');
      return {
        iri: s,
        id: localName(s),
        name: g.label(s),
        desc: g.text(s, 'strategyDescription'),
        level,
        bands: parseSchoolLevelToBands(level),
        stage: g.text(s, 'infoLiteracyStage'),
        verbs: g.all(s, 'hasSkillVerb').map(o => g.label(o.v)),
        genres: g.all(s, 'hasGenre').map(o => g.label(o.v)),
      };
    });
  }

  function buildReading(g) {
    return g.ofType('ReadingFunction').map(f => ({
      id: localName(f), name: g.label(f),
      verbs: g.all(f, 'hasVerb').map(o => g.label(o.v)),
      strategies: g.all(f, 'hasStrategy').map(o => g.label(o.v)),
      strategyIris: g.all(f, 'hasStrategy').map(o => o.v),
    }));
  }

  function buildReadingStrategies(g) {
    return g.ofType('ReadingStrategy').map(s => {
      const level = g.text(s, 'targetSchoolLevel');
      return {
        iri: s,
        id: localName(s),
        name: g.label(s),
        desc: g.text(s, 'comment'),
        level,
        bands: parseSchoolLevelToBands(level),
      };
    });
  }

  /** 전체 KB 생성 */
  function buildKB(sources, inquiryData) {
    const g = new Graph();
    const errors = [];
    Object.keys(sources).forEach(name => {
      try { g.add(parse(sources[name], name).triples, name); }
      catch (e) { errors.push(`${name}: ${e.message}`); }
    });
    const subjects = [];
    Object.keys(SUBJECT_FILES).forEach(f => {
      if (sources[f]) { const s = buildSubject(g, f, SUBJECT_FILES[f]); if (s) subjects.push(s); }
    });
    const kb = {
      graph: g, errors,
      subjects,
      subjectByKey: Object.fromEntries(subjects.map(s => [s.key, s])),
      library: sources[LIBRARY_FILE] ? buildLibrary(g) : { areas: [], standards: [], competencies: [] },
      inquiry: buildInquiry(g),
      instructionStrategies: buildInstructionStrategies(g),
      reading: buildReading(g),
      readingStrategies: buildReadingStrategies(g),
      verbs: inquiryData ? inquiryData.processSkills || {} : {},
      subjectVerbs: inquiryData ? inquiryData.subjectSkills || {} : {},
      verbPhases: inquiryData ? inquiryData.inquiryPhases || {} : {},
      stats: { files: Object.keys(sources).length, triples: 0 },
    };
    let cnt = 0; g.spo.forEach(pm => pm.forEach(v => { cnt += v.length; }));
    kb.stats.triples = cnt;
    return kb;
  }

  global.Ontology = {
    buildKB,
    gradeBandOf,
    parseSchoolLevelToBands,
    formatLevelLabelFromBands,
    SUBJECT_FILES,
    LIBRARY_FILE,
  };
})(window);
