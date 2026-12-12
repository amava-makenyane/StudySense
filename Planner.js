/* ===== Lesson planner for teachers, tutors and lecturers =====
   Fill in the basics, press "Make a draft", and the planner lays out the lesson stages with minutes that add up to
   the lesson length. Everything is editable. Plans can be saved, duplicated, printed, saved as Word, or copied.
   If the lesson is on a Learn topic, the plan can pull in the verified key ideas, a worked example, and
   practice questions with a memo (made by the same code that checks every Learn answer).
   This is a template helper, not AI. Teachers should adjust every plan to their class and their syllabus.
   Free plan: 3 saved lesson plans. Subscribers: unlimited. */
const FREE_PLANS = 3;
const TEMPLATES = { school: 'School (CAPS-style layout)', tutor: 'Tutoring session', university: 'University or college' };
const LESSON_TYPES = {
  school: { new: 'New content', revision: 'Revision', practical: 'Practical or activity', assessment: 'Test or assessment' },
  tutor: { session: 'Regular session', exam: 'Exam preparation', catchup: 'Catch-up' },
  university: { lecture: 'Lecture', tutorial: 'Tutorial', practical: 'Practical or lab' }
};
/* [stage name, share of the lesson in %, what the teacher does, what learners do] */
const STAGES = {
  school: {
    new: [
      ['Introduction and hook', 10, 'Link to what learners already know. Ask a question or show a real-life example of {topic}.', 'Answer questions and share what they already know.'],
      ['Teaching and explanation', 30, 'Explain {topic} step by step with examples on the board.', 'Listen, take notes and ask questions.'],
      ['Guided practice', 25, 'Work through examples together and check understanding as you go.', 'Try examples with help from the teacher and a partner.'],
      ['Independent practice', 25, 'Walk around, support learners and note common mistakes.', 'Complete practice questions on their own.'],
      ['Consolidation and exit ticket', 10, 'Summarise the key ideas. Give a short exit ticket.', 'Answer the exit ticket and say what they learned.']
    ],
    revision: [
      ['Retrieval starter', 15, 'Ask quick questions on {topic} without notes.', 'Recall what they remember and write it down.'],
      ['Re-teach the tricky parts', 25, 'Go back over the parts learners found hardest.', 'Ask questions and correct misunderstandings.'],
      ['Mixed practice', 40, 'Give a mix of questions. Support learners who are stuck.', 'Work through the questions and check their answers.'],
      ['Review and exit ticket', 20, 'Go through answers together. Give an exit ticket.', 'Mark their own work and complete the exit ticket.']
    ],
    practical: [
      ['Safety and introduction', 15, 'Explain the aim and the safety rules for the activity on {topic}.', 'Listen and ask questions.'],
      ['Demonstration', 20, 'Demonstrate the method step by step.', 'Watch carefully and note the steps.'],
      ['Learner activity', 45, 'Supervise groups and ask guiding questions.', 'Carry out the activity and record observations.'],
      ['Discussion and wrap-up', 20, 'Discuss results and link them back to {topic}.', 'Share findings and tidy up.']
    ],
    assessment: [
      ['Instructions and settling', 10, 'Explain the rules and the time allowed.', 'Settle and read the instructions.'],
      ['Assessment', 75, 'Invigilate and keep time.', 'Complete the assessment on their own.'],
      ['Collect work and feedback', 15, 'Collect the work and say what happens next.', 'Hand in their work.']
    ]
  },
  tutor: {
    session: [
      ['Check-in', 10, 'Ask how things are going and what the learner wants help with.', 'Share how they feel about the work.'],
      ['Review homework and find gaps', 20, 'Go through the homework and note where the learner got stuck.', 'Explain their thinking and show their work.'],
      ['Teach and model', 25, 'Model how to solve problems on {topic}, thinking aloud.', 'Watch and ask questions.'],
      ['Guided practice', 30, 'Give questions on {topic}. Prompt, but let the learner do the work.', 'Solve problems and explain each step.'],
      ['Next steps and homework', 15, 'Agree on what to practise before the next session.', 'Write down the homework and any questions.']
    ],
    exam: [
      ['Quick recall quiz', 15, 'Ask quick questions on {topic}.', 'Answer from memory.'],
      ['Past-paper questions (timed)', 45, 'Give exam-style questions under time pressure.', 'Answer in exam conditions.'],
      ['Mark and correct together', 30, 'Go through the answers and the memo, step by step.', 'Mark their work and fix mistakes.'],
      ['Exam tips and next steps', 10, 'Share tips for time and marks. Plan the next session.', 'Note the tips and set goals.']
    ],
    catchup: [
      ['Check-in', 10, 'Find out what the learner missed and how they feel about it.', 'Say what they find hard.'],
      ['Find the gaps', 20, 'Use quick questions to find exactly what is missing in {topic}.', 'Answer and show their working.'],
      ['Re-teach the basics', 35, 'Teach the basics of {topic} slowly with examples.', 'Listen, practise and ask questions.'],
      ['Practice with support', 25, 'Give easy questions, then harder ones, with help.', 'Practise and explain their steps.'],
      ['Next steps', 10, 'Agree on a small plan to catch up.', 'Set a goal for the week.']
    ]
  },
  university: {
    lecture: [
      ['Recap and outcomes', 10, 'Recap the last lecture and state today\u2019s learning outcomes for {topic}.', 'Listen and link to earlier work.'],
      ['Core content: part 1', 25, 'Present the first main idea of {topic} with an example.', 'Listen, take notes and ask questions.'],
      ['Check understanding', 10, 'Pose a poll or question and discuss the answers.', 'Answer and discuss with a neighbour.'],
      ['Core content: part 2', 25, 'Present the second main idea and connect it to part 1.', 'Listen and take notes.'],
      ['Application example', 20, 'Work through a worked example or case on {topic}.', 'Follow along and try the next step themselves.'],
      ['Summary and next steps', 10, 'Summarise, point to readings and set the next task.', 'Note readings and questions.']
    ],
    tutorial: [
      ['Warm-up problem', 15, 'Give a short problem on {topic} to start.', 'Attempt it alone, then compare.'],
      ['Group problem-solving', 50, 'Circulate, ask guiding questions and do not give answers too early.', 'Solve problems in groups and explain their reasoning.'],
      ['Feedback on solutions', 25, 'Discuss solutions and common errors.', 'Compare their answers and correct them.'],
      ['Wrap-up and questions', 10, 'Answer questions and point to further practice.', 'Ask questions and note what to revise.']
    ],
    practical: [
      ['Briefing and safety', 15, 'Explain the aim, method and safety for the practical on {topic}.', 'Listen and ask questions.'],
      ['Practical work', 55, 'Supervise and ask questions about what students see.', 'Do the practical and record data.'],
      ['Results and discussion', 20, 'Discuss results, errors and conclusions.', 'Share results and discuss.'],
      ['Pack-up and wrap-up', 10, 'Check the equipment and state what to include in the report.', 'Pack up and note the report requirements.']
    ]
  }
};
const BLOOM = [
  ['Remember', 'list, define, name, state, recall'],
  ['Understand', 'explain, describe, summarise, compare, give an example'],
  ['Apply', 'solve, calculate, use, demonstrate, complete'],
  ['Analyse', 'classify, examine, break down, distinguish'],
  ['Evaluate', 'justify, critique, judge, check'],
  ['Create', 'design, compose, plan, construct']
];
const ASSESS = ['Exit ticket', 'Short quiz', 'Class discussion and questioning', 'Written task', 'Practical task', 'Presentation', 'Test'];
const SUBJECT_HINTS = ['Mathematics', 'Mathematical Literacy', 'Natural Sciences', 'Physical Sciences', 'Life Sciences', 'English', 'Afrikaans', 'isiZulu', 'isiXhosa', 'Geography', 'History', 'Accounting', 'Business Studies', 'Economics', 'Information Technology', 'Computer Applications Technology', 'Technology', 'Life Orientation', 'Social Sciences'];
const LEVEL_HINTS = ['Grade R', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12', 'College (TVET)', 'University year 1', 'University year 2', 'University year 3', 'Adult learners'];

let LP = null, LPNEW = false;
const lpContainer = () => $('#lpBody') || $('#plans');
const lpList = () => (S.plans = S.plans || []);
const lpLines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
const lpFill = (s, t) => String(s || '').replace(/\{topic\}/g, t || 'the topic');
const todayISO = () => new Date().toISOString().slice(0, 10);
const typeName = p => (LESSON_TYPES[p.tpl] || {})[p.type] || '';
const isTeacher = () => !!(S.user && typeof roleOf === 'function' && roleOf(S.user) === 'teacher');

function blankPlan(tpl) {
  tpl = LESSON_TYPES[tpl] ? tpl : 'school';
  return {
    id: 'p' + Date.now().toString(36),
    tpl,
    type: Object.keys(LESSON_TYPES[tpl])[0],
    title: '',
    subject: '',
    level: '',
    topic: '',
    date: todayISO(),
    duration: tpl === 'tutor' ? 60 : tpl === 'university' ? 90 : 45,
    classSize: '',
    outcomes: '',
    prior: '',
    resources: '',
    vocab: '',
    keyContent: '',
    stages: [],
    support: '',
    extension: '',
    assessType: 'Exit ticket',
    assessHow: '',
    homework: '',
    reflection: '',
    lsubj: '',
    learnTopic: '',
    seed: 0,
    practiceN: 0,
    memo: true,
    updated: ''
  };
}

/* share the lesson time between the stages in whole minutes that add up exactly */
function allocate(preset, total, topic) {
  const safeTotal = Math.max(5, Math.min(600, +total || 45));
  const step = safeTotal >= 40 ? 5 : 1;
  const st = preset.map(s => ({
    name: s[0],
    mins: Math.max(step, Math.round(safeTotal * s[1] / 100 / step) * step),
    teacher: lpFill(s[2], topic),
    learners: lpFill(s[3], topic)
  }));
  let diff = safeTotal - st.reduce((a, s) => a + s.mins, 0);
  let guard = 100;
  while (diff !== 0 && guard--) {
    const i = diff > 0
      ? st.reduce((b, s, k) => s.mins < st[b].mins ? k : b, 0)
      : st.reduce((b, s, k) => s.mins > st[b].mins ? k : b, 0);
    const add = diff > 0 ? Math.min(diff, step) : -Math.min(-diff, Math.max(0, st[i].mins - step));
    if (!add) break;
    st[i].mins += add;
    diff -= add;
  }
  return st;
}

function suggestOutcomes(tpl, topic) {
  const t = topic || 'the topic';
  return (tpl === 'university'
    ? ['Explain the key concepts of ' + t, 'Apply ' + t + ' to a worked example or case', 'Identify questions to explore further']
    : ['Explain the key ideas of ' + t + ' in their own words', 'Use ' + t + ' to solve problems or complete tasks', 'Check and correct their own work']
  ).join('\n');
}

/* ---------- the finished plan as HTML (preview, print and Word) ---------- */
function planParts(p) {
  const t = typeof TOPICS !== 'undefined' ? TOPICS.find(x => x.id === p.learnTopic) : null;
  const parts = { t, qs: [], ex: null };
  if (t && typeof makeQuestions === 'function') {
    parts.qs = p.practiceN ? makeQuestions(t, +p.practiceN, p.seed || 1) : [];
    parts.ex = makeQuestions(t, 1, (p.seed || 1) + 999)[0] || null;
  }
  return parts;
}

function planHTML(p, withMemo) {
  const P = planParts(p);
  const li = a => '<ul>' + a.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
  const meta = [
    ['Teacher', S.user && S.user.name],
    ['Subject', p.subject],
    ['Level', p.level],
    ['Topic', p.topic],
    ['Date', p.date ? longDate(p.date) : ''],
    ['Duration', p.duration + ' minutes'],
    ['Class size', p.classSize],
    ['Lesson type', TEMPLATES[p.tpl] + (typeName(p) ? ' - ' + typeName(p) : '')]
  ].filter(r => r[1]);

  let h = '<h2>' + esc(p.title || 'Lesson plan') + '</h2><table class="lpmeta">' +
    meta.map(r => '<tr><th>' + r[0] + '</th><td>' + esc(r[1]) + '</td></tr>').join('') + '</table>';

  if (lpLines(p.outcomes).length) h += '<h3>Learning outcomes</h3><p>By the end of the lesson learners can:</p>' + li(lpLines(p.outcomes));
  if (p.prior) h += '<h3>Prior knowledge</h3><p>' + esc(p.prior) + '</p>';
  if (lpLines(p.resources).length) h += '<h3>Resources and materials</h3>' + li(lpLines(p.resources));
  if (p.vocab) h += '<h3>Key vocabulary</h3><p>' + esc(p.vocab) + '</p>';

  if (lpLines(p.keyContent).length || P.ex) {
    h += '<h3>Key content</h3>' + (lpLines(p.keyContent).length ? li(lpLines(p.keyContent)) : '');
    if (P.ex) {
      h += '<p><b>Worked example</b></p><p>' + P.ex.q + '</p><ol>' +
        (P.ex.steps || []).map(x => '<li>' + x + '</li>').join('') + '</ol><p><b>Answer: ' + P.ex.disp + '</b></p>';
    }
  }

  let at = 0;
  h += '<h3>Lesson stages</h3><table class="lpst"><tr><th>Time</th><th>Stage</th><th>Teacher</th><th>Learners</th></tr>' +
    (p.stages || []).map(s => {
      const a = at;
      at += +s.mins || 0;
      return '<tr><td>' + a + '\u2013' + at + ' min</td><td><b>' + esc(s.name) + '</b></td><td>' + esc(s.teacher) + '</td><td>' + esc(s.learners) + '</td></tr>';
    }).join('') + '</table>';

  if (p.support || p.extension) {
    h += '<h3>Support and stretch</h3>' +
      (p.support ? '<p><b>Learners who need support:</b> ' + esc(p.support) + '</p>' : '') +
      (p.extension ? '<p><b>Learners who need a challenge:</b> ' + esc(p.extension) + '</p>' : '');
  }

  h += '<h3>Assessment</h3><p><b>' + esc(p.assessType) + '</b>' + (p.assessHow ? ': ' + esc(p.assessHow) : '') + '</p>';

  if (P.qs.length && P.t) {
    h += '<h3>Practice questions (' + esc(P.t.title) + ')</h3><ol class="lpq">' +
      P.qs.map(q => '<li>' + q.q + (q.type === 'choice' ? '<br>' + q.opts.map((o, k) => 'ABCD'[k] + ') ' + esc(o)).join(' &nbsp; ') : '') + '</li>').join('') + '</ol>';
  }

  if (p.homework) h += '<h3>Homework</h3><p>' + esc(p.homework) + '</p>';
  h += '<h3>Reflection after the lesson</h3><p>' + (p.reflection ? esc(p.reflection) : 'What went well:<br><br>What to change next time:<br><br>') + '</p>';

  if (withMemo && P.qs.length && P.t) {
    h += '<div class="pb"></div><h3>Memo: ' + esc(P.t.title) + '</h3><ol class="lpq">' +
      P.qs.map(q => '<li><b>' + (q.type === 'choice' ? 'ABCD'[q.a] + ') ' + esc(q.opts[q.a]) : q.disp) + '</b><br><small>' + (q.steps || []).join(' &middot; ') + '</small></li>').join('') + '</ol>';
  }
  return h;
}

function planText(p) {
  const h = planHTML(p, true)
    .replace(/<\/(h2|h3|p|tr|li|table|ol|ul)>/g, '\n')
    .replace(/<\/t[dh]>/g, ' | ')
    .replace(/<br>/g, '\n')
    .replace(/<div class="pb"><\/div>/g, '\n----\n');
  const raw = typeof plainText === 'function' ? plainText(h) : h.replace(/<[^>]+>/g, '');
  return raw.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
}

/* ---------- list of saved plans ---------- */
function renderPlans() {
  const root = lpContainer();
  if (!root || !S.user) return;
  if (!isTeacher()) {
    root.innerHTML = '<h2>Lesson plans</h2><div class="card"><p>The lesson planner is for <b>lecturers, tutors and teachers</b>. If that is you, change your role to teacher in your profile.</p><button class="btn" data-go="profile">Go to my profile</button></div>';
    return;
  }
  if (LP) { renderEditor(); return; }
  const q = ($('#lpSearch') && $('#lpSearch').value || '').toLowerCase();
  const all = lpList().slice().sort((a, b) => (b.date || '') < (a.date || '') ? -1 : 1);
  const shown = all.filter(p => !q || [p.title, p.subject, p.topic, p.level].join(' ').toLowerCase().indexOf(q) > -1);
  root.innerHTML = '<div class="sheet-head"><h2 style="margin:0">Lesson plans</h2><button class="btn" data-lp="new">New lesson plan</button></div>' +
    '<p class="lead" style="font-size:16px">Plan a lesson in minutes: pick a layout, add the topic and the length, and get a draft with the time shared between the stages. ' +
    (S.sub ? 'You can save as many plans as you like.' : 'The free plan saves ' + FREE_PLANS + ' plans (' + all.length + ' used).') + '</p>' +
    (all.length ? '<input id="lpSearch" type="search" placeholder="Search your plans" aria-label="Search your plans" value="' + escA(q) + '" style="max-width:340px">' : '') +
    '<div class="subjgrid">' + (shown.length
      ? shown.map(p => '<div class="sj lpcard"><b>' + esc(p.title || 'Untitled plan') + '</b><small>' +
          esc([p.subject, p.level].filter(Boolean).join(' \u00B7 ') || TEMPLATES[p.tpl]) + '</small><small>' +
          (p.date ? esc(longDate(p.date)) + ' \u00B7 ' : '') + p.duration + ' min</small><span class="lpact">' +
          '<button class="btn sm" data-lp="open" data-id="' + p.id + '">Open</button>' +
          '<button class="lnk2" data-lp="dup" data-id="' + p.id + '">Duplicate</button>' +
          '<button class="lnk2" data-lp="del" data-id="' + p.id + '">Delete</button></span></div>').join('')
      : '<p class="note">' + (all.length ? 'No plans match your search.' : 'No lesson plans yet. Press New lesson plan to make your first one.') + '</p>') + '</div>';
}

$('#plans').addEventListener('input', e => {
  if (e.target.id === 'lpSearch' && !LP) {
    const v = e.target.value;
    renderPlans();
    const s = $('#lpSearch');
    if (s) { s.focus(); s.setSelectionRange(v.length, v.length); }
  }
});

/* ---------- the editor ---------- */
const fld = (id, label, val, o = {}) =>
  '<div' + (o.cls ? ' class="' + o.cls + '"' : '') + '><label for="lp_' + id + '">' + label + '</label>' +
  (o.ta
    ? '<textarea id="lp_' + id + '" rows="' + (o.rows || 3) + '" placeholder="' + escA(o.ph || '') + '">' + esc(val || '') + '</textarea>'
    : '<input id="lp_' + id + '" type="' + (o.type || 'text') + '" value="' + escA(val == null ? '' : val) + '"' +
      (o.list ? ' list="' + o.list + '"' : '') + (o.min ? ' min="' + o.min + '"' : '') + ' placeholder="' + escA(o.ph || '') + '">') + '</div>';

const opt = (map, cur) => Object.keys(map || {}).map(k => '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + esc(map[k]) + '</option>').join('');

function stageRows() {
  return LP.stages.map((s, i) =>
    '<div class="lps" data-i="' + i + '">' +
    '<input data-sf="name" value="' + escA(s.name) + '" aria-label="Stage name">' +
    '<input data-sf="mins" type="number" min="1" max="600" value="' + s.mins + '" aria-label="Minutes">' +
    '<textarea data-sf="teacher" rows="3" aria-label="What the teacher does">' + esc(s.teacher) + '</textarea>' +
    '<textarea data-sf="learners" rows="3" aria-label="What learners do">' + esc(s.learners) + '</textarea>' +
    '<span class="lpsb">' +
    '<button type="button" data-lp="up" data-i="' + i + '" aria-label="Move up">&uarr;</button>' +
    '<button type="button" data-lp="down" data-i="' + i + '" aria-label="Move down">&darr;</button>' +
    '<button type="button" data-lp="delstage" data-i="' + i + '" aria-label="Remove stage">&times;</button>' +
    '</span></div>').join('');
}

function totalNote() {
  const sum = LP.stages.reduce((a, s) => a + (+s.mins || 0), 0);
  const d = +LP.duration || 0;
  const diff = d - sum;
  return '<span class="' + (diff === 0 ? 'lpok' : 'lpbad') + '">Stages add up to ' + sum + ' of ' + d + ' minutes' +
    (diff === 0 ? '. Perfect fit.' : diff > 0 ? '. ' + diff + ' minutes left to plan.' : '. ' + (-diff) + ' minutes too many.') + '</span>';
}

function renderEditor() {
  const root = lpContainer();
  if (!root || !LP) return;
  const p = LP;
  const allTopics = typeof TOPICS !== 'undefined' ? TOPICS : [];
  const allSubjects = typeof SUBJECTS !== 'undefined' ? SUBJECTS : [];
  const allLevels = typeof LEVELS !== 'undefined' ? LEVELS : [];
  const lt = allTopics.filter(t => !p.lsubj || t.subj === p.lsubj);

  root.innerHTML =
    '<div class="crumb"><button type="button" class="lnk2" data-lp="back">Lesson plans</button> &rsaquo; <span>' + (LPNEW ? 'New plan' : 'Edit plan') + '</span></div>' +
    '<h2>' + (LPNEW ? 'New lesson plan' : 'Edit lesson plan') + '</h2>' +
    '<p class="note">The draft is made from templates, not AI. Change anything so it suits your class and your syllabus.</p>' +
    '<div class="card"><h3 style="margin-top:0">Basics</h3>' +
    '<div class="two"><div><label for="lp_tpl">Layout</label><select id="lp_tpl">' + opt(TEMPLATES, p.tpl) + '</select></div>' +
    '<div><label for="lp_type">Lesson type</label><select id="lp_type">' + opt(LESSON_TYPES[p.tpl], p.type) + '</select></div></div>' +
    fld('title', 'Lesson title', p.title, { ph: 'e.g. Solving two-step equations' }) +
    '<div class="two">' + fld('subject', 'Subject or module', p.subject, { list: 'lpSubjects' }) + fld('level', 'Grade or level', p.level, { list: 'lpLevels' }) + '</div>' +
    '<div class="two">' + fld('topic', 'Topic', p.topic, { ph: 'e.g. Algebraic equations' }) + fld('date', 'Date', p.date, { type: 'date' }) + '</div>' +
    '<div class="two">' + fld('duration', 'Lesson length (minutes)', p.duration, { type: 'number', min: 5 }) + fld('classSize', 'Class size (optional)', p.classSize) + '</div>' +
    '<datalist id="lpSubjects">' + SUBJECT_HINTS.map(x => '<option value="' + x + '">').join('') + '</datalist>' +
    '<datalist id="lpLevels">' + LEVEL_HINTS.map(x => '<option value="' + x + '">').join('') + '</datalist></div>' +
    '<div class="card" style="margin-top:14px"><h3 style="margin-top:0">Start from a Learn topic (optional)</h3>' +
    '<p class="note">Pulls in the checked key ideas, a worked example, and practice questions with a memo.</p>' +
    '<div class="two"><div><label for="lp_lsubj">Subject</label><select id="lp_lsubj"><option value="">All subjects</option>' +
    allSubjects.map(s => '<option value="' + s.id + '"' + (p.lsubj === s.id ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '</select></div>' +
    '<div><label for="lp_ltopic">Topic</label><select id="lp_ltopic"><option value="">None</option>' +
    lt.map(t => '<option value="' + t.id + '"' + (p.learnTopic === t.id ? ' selected' : '') + '>' + esc(t.title) + (allLevels[t.level] ? ' (' + allLevels[t.level] + ')' : '') + '</option>').join('') + '</select></div></div>' +
    '<div class="row"><button type="button" class="btn ghost sm" data-lp="learnfill">Fill from this topic</button></div></div>' +
    '<div class="card" style="margin-top:14px"><h3 style="margin-top:0">Learning outcomes</h3>' +
    fld('outcomes', 'One per line. Start each with an action verb.', p.outcomes, { ta: 1, rows: 4 }) +
    '<div class="lpbloom">' + BLOOM.map(b => '<button type="button" class="chipb" data-lp="bloom" data-v="' + escA(b[1]) + '" title="' + escA(b[1]) + '">' + b[0] + '</button>').join('') + '</div>' +
    '<p class="note" id="lpBloomNote">Tap a level to see action verbs you can use.</p></div>' +
    '<div class="card" style="margin-top:14px"><h3 style="margin-top:0">Before the lesson</h3>' +
    fld('prior', 'What learners should already know', p.prior, { ta: 1, rows: 2 }) +
    '<div class="two">' + fld('resources', 'Resources and materials (one per line)', p.resources, { ta: 1, rows: 3 }) +
    fld('vocab', 'Key vocabulary (separate with commas)', p.vocab, { ta: 1, rows: 3 }) + '</div></div>' +
    '<div class="card" style="margin-top:14px"><div class="sheet-head"><h3 style="margin:0">Lesson stages</h3><button type="button" class="btn sm" data-lp="gen">Make a draft</button></div>' +
    '<p class="note">Pick the layout, lesson type and length above, then press Make a draft. The minutes are shared out and always add up to the lesson length.</p>' +
    '<div id="lpStages">' + stageRows() + '</div><p id="lpTotal">' + totalNote() + '</p>' +
    '<div class="row" style="margin:6px 0 0"><button type="button" class="btn ghost sm" data-lp="addstage">Add a stage</button></div></div>' +
    '<div class="card" style="margin-top:14px"><h3 style="margin-top:0">Content, practice and assessment</h3>' +
    fld('keyContent', 'Key content (one point per line)', p.keyContent, { ta: 1, rows: 4 }) +
    '<div class="two"><div><label for="lp_practiceN">Practice questions from Learn</label><select id="lp_practiceN">' +
    [0, 5, 10, 15, 20].map(n => '<option value="' + n + '"' + (+p.practiceN === n ? ' selected' : '') + '>' + (n ? n + ' questions with a memo' : 'None') + '</option>').join('') +
    '</select></div><div><label>&nbsp;</label><button type="button" class="btn ghost sm" data-lp="newq">New questions</button></div></div>' +
    '<p class="note">Practice questions need a Learn topic above.</p>' +
    '<div class="two"><div><label for="lp_assessType">Assessment</label><select id="lp_assessType">' +
    ASSESS.map(a => '<option' + (a === p.assessType ? ' selected' : '') + '>' + a + '</option>').join('') +
    '</select></div>' + fld('assessHow', 'How will you check learning?', p.assessHow, { ph: 'e.g. 3 questions at the door' }) + '</div>' +
    fld('homework', 'Homework (optional)', p.homework, { ta: 1, rows: 2 }) + '</div>' +
    '<div class="card" style="margin-top:14px"><h3 style="margin-top:0">Support and stretch</h3>' +
    '<div class="two">' + fld('support', 'For learners who need support', p.support, { ta: 1, rows: 3 }) +
    fld('extension', 'For learners who need a challenge', p.extension, { ta: 1, rows: 3 }) + '</div></div>' +
    '<div class="card" style="margin-top:14px"><h3 style="margin-top:0">After the lesson</h3>' +
    fld('reflection', 'What went well, and what will you change?', p.reflection, { ta: 1, rows: 3 }) + '</div>' +
    '<div class="row"><button type="button" class="btn" data-lp="save">Save plan</button>' +
    '<button type="button" class="btn ghost" data-lp="preview">Preview</button>' +
    '<button type="button" class="btn ghost" data-lp="print">Print or save as PDF</button>' +
    '<button type="button" class="btn ghost" data-lp="word">Word file</button>' +
    '<button type="button" class="btn ghost" data-lp="copy">Copy as text</button>' +
    (p.learnTopic && +p.practiceN ? '<button type="button" class="btn ghost" data-lp="tomark">Use memo in marking</button>' : '') +
    '</div><div id="lpPreview"></div>';
}

const FIELDS = ['title', 'subject', 'level', 'topic', 'date', 'duration', 'classSize', 'outcomes', 'prior', 'resources', 'vocab', 'keyContent', 'support', 'extension', 'assessHow', 'homework', 'reflection'];

function syncForm() {
  if (!LP || !$('#lp_title')) return;
  FIELDS.forEach(f => {
    const el = $('#lp_' + f);
    if (el) LP[f] = f === 'duration' ? Math.max(5, Math.min(600, +el.value || 45)) : el.value;
  });
  ['assessType', 'practiceN'].forEach(f => {
    const el = $('#lp_' + f);
    if (el) LP[f] = f === 'practiceN' ? +el.value : el.value;
  });
  LP.lsubj = $('#lp_lsubj') ? $('#lp_lsubj').value : LP.lsubj;
  LP.learnTopic = $('#lp_ltopic') ? $('#lp_ltopic').value : LP.learnTopic;
  if (LP.practiceN && !LP.seed) LP.seed = Math.floor(Math.random() * 1e9) + 1;
}

function makeDraft() {
  syncForm();
  if (LP.stages.length && !confirm('Replace the current lesson stages with a fresh draft?')) return;
  const preset = STAGES[LP.tpl][LP.type] || Object.values(STAGES[LP.tpl])[0];
  LP.stages = allocate(preset, LP.duration, LP.topic || LP.title);
  if (!lpLines(LP.outcomes).length) LP.outcomes = suggestOutcomes(LP.tpl, LP.topic || LP.title);
  if (!lpLines(LP.resources).length) LP.resources = LP.tpl === 'university' ? 'Slides or board\nReadings or handouts' : 'Board and markers\nWorksheets or exercise books';
  if (!LP.assessHow) LP.assessHow = LP.assessType === 'Exit ticket' ? 'Three short questions on ' + (LP.topic || 'the lesson') + ' before learners leave.' : '';
  if (!LP.homework && LP.tpl !== 'university') LP.homework = 'Practice questions on ' + (LP.topic || 'today\u2019s work') + '.';
  renderEditor();
  toast('Draft ready. Change anything you like.');
}

function learnFill() {
  syncForm();
  const allTopics = typeof TOPICS !== 'undefined' ? TOPICS : [];
  const allSubjects = typeof SUBJECTS !== 'undefined' ? SUBJECTS : [];
  const allLevels = typeof LEVELS !== 'undefined' ? LEVELS : [];
  const t = allTopics.find(x => x.id === LP.learnTopic);
  if (!t) { toast('Choose a Learn topic first.'); return; }
  const s = allSubjects.find(x => x.id === t.subj);
  LP.topic = t.title;
  if (!LP.title) LP.title = t.title;
  if (!LP.subject && s) LP.subject = s.name;
  if (!LP.level && allLevels[t.level]) LP.level = allLevels[t.level];
  LP.keyContent = (t.ideas || []).map(x => typeof plainText === 'function' ? plainText(x) : String(x).replace(/<[^>]+>/g, '')).join('\n');
  LP.outcomes = suggestOutcomes(LP.tpl, t.title);
  LP.practiceN = LP.practiceN || 5;
  LP.seed = Math.floor(Math.random() * 1e9) + 1;
  LP.vocab = LP.vocab || '';
  renderEditor();
  toast('Filled from the Learn topic. Press Make a draft for the stages.');
}

/* ---------- saving, printing, exporting ---------- */
function savePlan() {
  syncForm();
  if (!LP.title.trim()) {
    toast('Give the lesson a title first.');
    const el = $('#lp_title');
    if (el) el.focus();
    return false;
  }
  const i = lpList().findIndex(x => x.id === LP.id);
  if (i < 0 && !S.sub && lpList().length >= FREE_PLANS) {
    openPay();
    $('#pT').textContent = 'Your free lesson-plan slots are full';
    $('#pD').textContent = 'Subscribe for ' + priceLabel(S.user) + ' a month to keep as many lesson plans as you like.';
    return false;
  }
  LP.updated = new Date().toISOString();
  if (i < 0) lpList().push(JSON.parse(JSON.stringify(LP)));
  else lpList()[i] = JSON.parse(JSON.stringify(LP));
  LPNEW = false;
  save();
  toast('Plan saved.');
  return true;
}

function showPrint(html) {
  let el = $('#planPrint');
  if (!el) {
    el = document.createElement('div');
    el.id = 'planPrint';
    document.body.appendChild(el);
  }
  el.innerHTML = html;
  el.style.display = 'block';
  el.classList.add('print-area');
  document.body.classList.add('printing');
  setTimeout(() => window.print(), 150);
}

window.addEventListener('afterprint', () => {
  const r = $('#planPrint');
  if (r) { r.style.display = 'none'; r.classList.remove('print-area'); }
  document.body.classList.remove('printing');
});

const fileName = p => (p.title || 'lesson-plan').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lesson-plan';

function dlFile(text, name, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function memoToMarking(p) {
  const P = planParts(p);
  if (!P.qs.length) { toast('Add practice questions from a Learn topic first.'); return; }
  const memoEl = $('#memo');
  if (!memoEl) { toast('Marking sheet not available on this screen.'); return; }
  memoEl.value = P.qs.map(q => q.type === 'choice' ? q.opts[q.a] : (typeof memoLine === 'function' ? memoLine(q) : q.disp)).join('\n');
  const modEl = $('#tMod');
  const titleEl = $('#tTitle');
  if (modEl && !modEl.value) modEl.value = p.subject || (P.t ? P.t.title : '');
  if (titleEl) titleEl.value = p.title;
  ['memo', 'tMod', 'tTitle'].forEach(id => {
    const el = $('#' + id);
    if (el) el.dispatchEvent(new Event('input'));
  });
  show('teacher');
  setTimeout(() => {
    const mc = $('#markCard');
    if (mc) mc.scrollIntoView({ behavior: 'smooth' });
  }, 80);
  toast('Memo copied into the marking tool.');
}

/* ---------- clicks ---------- */
$('#plans').addEventListener('click', e => {
  const b = e.target.closest('[data-lp]');
  if (!b) return;
  const a = b.dataset.lp, id = b.dataset.id, i = +b.dataset.i;
  if (a === 'new') { LP = blankPlan(); LPNEW = true; renderEditor(); window.scrollTo(0, 0); }
  else if (a === 'open') {
    const found = lpList().find(x => x.id === id);
    if (!found) return;
    LP = JSON.parse(JSON.stringify(found));
    LPNEW = false;
    renderEditor();
    window.scrollTo(0, 0);
  }
  else if (a === 'back') { syncForm(); LP = null; renderPlans(); }
  else if (a === 'dup') {
    if (!S.sub && lpList().length >= FREE_PLANS) {
      openPay();
      $('#pT').textContent = 'Your free lesson-plan slots are full';
      $('#pD').textContent = 'Subscribe for ' + priceLabel(S.user) + ' a month to keep as many lesson plans as you like.';
      return;
    }
    const found = lpList().find(x => x.id === id);
    if (!found) return;
    const c = JSON.parse(JSON.stringify(found));
    c.id = 'p' + Date.now().toString(36);
    c.title = (c.title || 'Untitled plan') + ' (copy)';
    c.updated = new Date().toISOString();
    lpList().push(c);
    save();
    renderPlans();
    toast('Duplicated.');
  }
  else if (a === 'del') {
    if (confirm('Delete this lesson plan?')) {
      S.plans = lpList().filter(x => x.id !== id);
      save();
      renderPlans();
    }
  }
  else if (a === 'gen') makeDraft();
  else if (a === 'learnfill') learnFill();
  else if (a === 'addstage') {
    syncForm();
    LP.stages.push({ name: 'New stage', mins: 5, teacher: '', learners: '' });
    $('#lpStages').innerHTML = stageRows();
    $('#lpTotal').innerHTML = totalNote();
  }
  else if (a === 'delstage') {
    LP.stages.splice(i, 1);
    $('#lpStages').innerHTML = stageRows();
    $('#lpTotal').innerHTML = totalNote();
  }
  else if (a === 'up' && i > 0) {
    [LP.stages[i - 1], LP.stages[i]] = [LP.stages[i], LP.stages[i - 1]];
    $('#lpStages').innerHTML = stageRows();
  }
  else if (a === 'down' && i < LP.stages.length - 1) {
    [LP.stages[i + 1], LP.stages[i]] = [LP.stages[i], LP.stages[i + 1]];
    $('#lpStages').innerHTML = stageRows();
  }
  else if (a === 'bloom') {
    const note = $('#lpBloomNote');
    if (note) note.innerHTML = '<b>' + b.textContent + ':</b> ' + esc(b.dataset.v);
  }
  else if (a === 'newq') {
    syncForm();
    LP.seed = Math.floor(Math.random() * 1e9) + 1;
    toast(LP.learnTopic ? 'New practice questions will appear in the preview and print.' : 'Choose a Learn topic first.');
  }
  else if (a === 'save') { if (savePlan()) { LP = null; renderPlans(); } }
  else if (a === 'preview') {
    syncForm();
    const prev = $('#lpPreview');
    if (prev) {
      prev.innerHTML = '<div class="card lpprev" style="margin-top:14px">' + planHTML(LP, LP.memo) + '</div>';
      prev.scrollIntoView({ behavior: 'smooth' });
    }
  }
  else if (a === 'print') { syncForm(); showPrint(planHTML(LP, LP.memo)); }
  else if (a === 'word') {
    syncForm();
    dlFile('<html><head><meta charset="utf-8"><style>body{font-family:Calibri,Arial,sans-serif}table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 8px;vertical-align:top}th{background:#eee;text-align:left}</style></head><body>' + planHTML(LP, LP.memo) + '</body></html>', fileName(LP) + '.doc', 'application/msword');
  }
  else if (a === 'copy') {
    syncForm();
    (navigator.clipboard ? navigator.clipboard.writeText(planText(LP)) : Promise.reject())
      .then(() => toast('Copied. Paste it anywhere.'))
      .catch(() => toast('Couldn\u2019t copy. Use the Word file instead.'));
  }
  else if (a === 'tomark') { syncForm(); memoToMarking(LP); }
});

$('#plans').addEventListener('input', e => {
  const f = e.target.dataset && e.target.dataset.sf;
  if (!f || !LP) return;
  const row = e.target.closest('.lps');
  if (!row) return;
  LP.stages[+row.dataset.i][f] = f === 'mins' ? Math.max(0, +e.target.value || 0) : e.target.value;
  const tot = $('#lpTotal');
  if (tot) tot.innerHTML = totalNote();
});

$('#plans').addEventListener('change', e => {
  if (!LP) return;
  if (e.target.id === 'lp_tpl') {
    syncForm();
    LP.tpl = e.target.value;
    LP.type = Object.keys(LESSON_TYPES[LP.tpl])[0];
    LP.duration = LP.tpl === 'tutor' ? 60 : LP.tpl === 'university' ? 90 : 45;
    LP.stages = [];
    renderEditor();
  } else if (e.target.id === 'lp_type') {
    syncForm();
    LP.type = e.target.value;
  } else if (e.target.id === 'lp_lsubj') {
    syncForm();
    LP.learnTopic = '';
    renderEditor();
  } else if (e.target.id === 'lp_duration') {
    syncForm();
    const tot = $('#lpTotal');
    if (tot) tot.innerHTML = totalNote();
  }
});

const planCount = () => lpList().length;

if (typeof module !== 'undefined') {
  module.exports = { FREE_PLANS, TEMPLATES, LESSON_TYPES, STAGES, BLOOM, ASSESS, blankPlan, allocate, suggestOutcomes, planParts, planHTML, planText, planCount };
}
