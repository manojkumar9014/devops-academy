import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { ALL_SKILLS, type DayStatus, type SkillName } from '../../shared/types.js';
import { initDatabase, queryAll, queryOne, execute, persistDb } from './db/database.js';
import { ALL_DAYS, DAYS_BY_NUMBER, LESSONS_BY_ID } from './data/curriculum/index.js';
import { CHEAT_SHEETS } from './data/cheatsheets.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

function recalculateDayStatus(dayNumber: number): DayStatus {
  const day = DAYS_BY_NUMBER.get(dayNumber);
  if (!day) return 'NOT STARTED';

  const dayProg = queryOne<any>('SELECT * FROM day_progress WHERE day_number = ?', [dayNumber]);
  const completedLessonsRow = queryOne<{ cnt: number }>(
    'SELECT COUNT(*) as cnt FROM lesson_progress WHERE day_number = ? AND completed = 1',
    [dayNumber]
  );
  const completedLabsRow = queryOne<{ cnt: number }>(
    'SELECT COUNT(*) as cnt FROM lab_progress WHERE day_number = ? AND completed = 1',
    [dayNumber]
  );
  const passedQuizRow = queryOne<{ cnt: number }>(
    'SELECT COUNT(*) as cnt FROM quiz_attempts WHERE day_number = ? AND passed = 1',
    [dayNumber]
  );

  const lessonsDone = completedLessonsRow?.cnt ?? 0;
  const totalLessons = day.lessons.length;
  const labItemsDone = completedLabsRow?.cnt ?? 0;
  const totalLabItems = day.lab.checklist.length;
  const projectDone = Boolean(dayProg?.project_completed);
  const assessmentPassed = (passedQuizRow?.cnt ?? 0) > 0;
  const studySeconds = dayProg?.study_seconds ?? 0;

  let status: DayStatus = 'NOT STARTED';

  const allPracticeDone =
    totalLessons > 0 &&
    lessonsDone >= totalLessons &&
    labItemsDone >= totalLabItems &&
    projectDone;

  if (allPracticeDone && assessmentPassed) {
    status = 'COMPLETED';
  } else if (assessmentPassed) {
    status = 'ASSESSMENT PASSED';
  } else if (allPracticeDone || (labItemsDone >= totalLabItems && totalLabItems > 0 && projectDone)) {
    status = 'PRACTICALLY COMPLETED';
  } else if (lessonsDone > 0 || labItemsDone > 0 || projectDone || studySeconds > 0 || dayProg?.best_quiz_score !== null) {
    status = 'IN PROGRESS';
  }

  execute(
    `UPDATE day_progress SET status = ?, updated_at = datetime('now') WHERE day_number = ?`,
    [status, dayNumber]
  );
  return status;
}

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    daysLoaded: ALL_DAYS.length,
    totalLessons: ALL_DAYS.reduce((acc, d) => acc + d.lessons.length, 0),
    timestamp: new Date().toISOString(),
  });
});

// Dashboard overview with 100% real DB-calculated metrics
app.get('/api/dashboard', (_req, res) => {
  const dayProgs = queryAll<any>('SELECT * FROM day_progress ORDER BY day_number ASC');
  const lessonProgs = queryAll<any>('SELECT * FROM lesson_progress');
  const labProgs = queryAll<any>('SELECT * FROM lab_progress WHERE completed = 1');
  const quizAttempts = queryAll<any>('SELECT * FROM quiz_attempts ORDER BY created_at DESC');
  const settingsRows = queryAll<{ key: string; value: string }>('SELECT key, value FROM user_settings');
  const settings = Object.fromEntries(settingsRows.map((s) => [s.key, s.value]));
  const today = getTodayIsoDate();
  const todayStudyRow = queryOne<{ total: number }>(
    'SELECT COALESCE(SUM(duration_seconds), 0) as total FROM study_sessions WHERE session_date = ?',
    [today]
  );
  const totalStudyRow = queryOne<{ total: number }>(
    'SELECT COALESCE(SUM(duration_seconds), 0) as total FROM study_sessions'
  );
  const notesCount = queryOne<{ cnt: number }>('SELECT COUNT(*) as cnt FROM notes')?.cnt ?? 0;
  const bookmarksCount = queryOne<{ cnt: number }>('SELECT COUNT(*) as cnt FROM bookmarks')?.cnt ?? 0;
  const interviewCount = queryOne<{ cnt: number }>('SELECT COUNT(*) as cnt FROM interview_attempts')?.cnt ?? 0;
  const finalExam = queryOne<any>('SELECT * FROM final_exam_attempts ORDER BY total_score DESC LIMIT 1');

  const lessonProgMap = new Map(lessonProgs.map((lp) => [lp.lesson_id, lp]));
  const dayProgMap = new Map(dayProgs.map((dp) => [dp.day_number, dp]));

  const totalLessons = ALL_DAYS.reduce((acc, d) => acc + d.lessons.length, 0);
  const completedLessons = lessonProgs.filter((lp) => lp.completed === 1).length;
  const completedAssignments = lessonProgs.filter((lp) => lp.assignment_completed === 1).length;
  const totalAssignments = totalLessons;
  const totalLabItems = ALL_DAYS.reduce((acc, d) => acc + d.lab.checklist.length, 0);
  const completedLabItems = labProgs.length;
  const completedDays = dayProgs.filter((d) => d.status === 'COMPLETED').length;
  const assessmentPassedDays = dayProgs.filter(
    (d) => d.status === 'ASSESSMENT PASSED' || d.status === 'COMPLETED'
  ).length;
  const completedProjects = dayProgs.filter((d) => d.project_completed === 1).length;

  const scoredDays = dayProgs.filter((d) => d.best_quiz_score !== null);
  const avgQuizScore =
    scoredDays.length > 0
      ? Math.round(
          scoredDays.reduce((acc, d) => acc + Number(d.best_quiz_score), 0) / scoredDays.length
        )
      : 0;

  // Individual skill progress across all 13 skills
  const skillStats: Record<string, { earned: number; total: number }> = {};
  for (const s of ALL_SKILLS) {
    skillStats[s] = { earned: 0, total: 0 };
  }

  for (const day of ALL_DAYS) {
    const dp = dayProgMap.get(day.dayNumber);
    const quizBonus = dp?.best_quiz_score !== null ? Number(dp.best_quiz_score) / 100 : 0;
    for (const lesson of day.lessons) {
      const lp = lessonProgMap.get(lesson.id);
      const isDone = lp?.completed === 1 ? 1 : 0;
      for (const skill of lesson.skills) {
        if (!skillStats[skill]) skillStats[skill] = { earned: 0, total: 0 };
        skillStats[skill].total += 1;
        skillStats[skill].earned += isDone;
      }
    }
    // Weight day quiz pass into day's primary skills
    for (const skill of day.skills) {
      if (!skillStats[skill]) skillStats[skill] = { earned: 0, total: 0 };
      skillStats[skill].total += 0.5;
      skillStats[skill].earned += quizBonus * 0.5;
    }
  }

  const skillsProgress = ALL_SKILLS.map((skill) => {
    const st = skillStats[skill] || { earned: 0, total: 1 };
    const percent = st.total > 0 ? Math.min(100, Math.round((st.earned / st.total) * 100)) : 0;
    return {
      skill,
      percent,
      earned: Math.round(st.earned * 10) / 10,
      total: Math.round(st.total * 10) / 10,
    };
  });

  // 7-day daily study history
  const studyRows = queryAll<{ session_date: string; total_seconds: number }>(
    `SELECT session_date, SUM(duration_seconds) as total_seconds
     FROM study_sessions
     GROUP BY session_date
     ORDER BY session_date DESC
     LIMIT 7`
  );
  const studyByDate = new Map(studyRows.map((r) => [r.session_date, r.total_seconds]));
  const weeklyStudy = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().slice(0, 10);
    return {
      date: dateStr.slice(5),
      minutes: Math.round((studyByDate.get(dateStr) ?? 0) / 60),
    };
  });

  const daySummaries = ALL_DAYS.map((day) => {
    const dp = dayProgMap.get(day.dayNumber);
    const doneInDay = day.lessons.filter((l) => lessonProgMap.get(l.id)?.completed === 1).length;
    const labDoneInDay = labProgs.filter((lb) => lb.day_number === day.dayNumber).length;
    return {
      dayNumber: day.dayNumber,
      title: day.title,
      subtitle: day.subtitle,
      phase: day.phase,
      difficulty: day.difficulty,
      estimatedHours: day.estimatedHours,
      skills: day.skills,
      costLevel: day.costWarning.level,
      status: (dp?.status || 'NOT STARTED') as DayStatus,
      lessonsDone: doneInDay,
      lessonsTotal: day.lessons.length,
      labDone: labDoneInDay,
      labTotal: day.lab.checklist.length,
      projectTitle: day.project.title,
      projectCompleted: Boolean(dp?.project_completed),
      bestQuizScore: dp?.best_quiz_score ?? null,
      studyMinutes: Math.round((dp?.study_seconds ?? 0) / 60),
      lastAccessedAt: dp?.last_accessed_at ?? null,
    };
  });

  const currentDayNum = Number(settings.current_day || 1);
  const currentDay = daySummaries.find((d) => d.dayNumber === currentDayNum) || daySummaries[0];

  // Overall progress percentage weighted: 50% lessons, 25% labs/projects, 25% quizzes
  const lessonPct = totalLessons > 0 ? completedLessons / totalLessons : 0;
  const practicePct =
    totalLabItems + 15 > 0 ? (completedLabItems + completedProjects) / (totalLabItems + 15) : 0;
  const quizPct = assessmentPassedDays / 15;
  const overallProgress = Math.round((lessonPct * 0.5 + practicePct * 0.25 + quizPct * 0.25) * 100);

  const upcomingProjects = daySummaries
    .filter((d) => !d.projectCompleted)
    .slice(0, 4)
    .map((d) => ({
      dayNumber: d.dayNumber,
      title: d.projectTitle,
      dayTitle: d.title,
      costLevel: d.costLevel,
    }));

  // Weak topics aggregated from latest attempts
  const weakTopicCounts: Record<string, number> = {};
  for (const qa of quizAttempts.slice(0, 15)) {
    try {
      const topics: string[] = JSON.parse(qa.weak_topics_json || '[]');
      for (const t of topics) {
        weakTopicCounts[t] = (weakTopicCounts[t] || 0) + 1;
      }
    } catch {
      // ignore malformed
    }
  }
  const weakTopics = Object.entries(weakTopicCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([topic, count]) => ({ topic, count }));

  res.json({
    overallProgress,
    completedDays,
    totalDays: 15,
    completedLessons,
    pendingLessons: totalLessons - completedLessons,
    totalLessons,
    completedAssignments,
    totalAssignments,
    completedLabItems,
    totalLabItems,
    completedProjects,
    assessmentPassedDays,
    avgQuizScore,
    todayStudyMinutes: Math.round((todayStudyRow?.total ?? 0) / 60),
    totalStudyMinutes: Math.round((totalStudyRow?.total ?? 0) / 60),
    dailyGoalMinutes: Number(settings.daily_goal_minutes || 240),
    notesCount,
    bookmarksCount,
    interviewCount,
    finalExamBestScore: finalExam?.total_score ?? null,
    finalExamPassed: Boolean(finalExam?.passed),
    currentDay,
    skillsProgress,
    weeklyStudy,
    upcomingProjects,
    weakTopics,
    recentQuizzes: quizAttempts.slice(0, 5).map((q) => ({
      id: q.id,
      dayNumber: q.day_number,
      totalScore: q.total_score,
      passed: Boolean(q.passed),
      createdAt: q.created_at,
    })),
    days: daySummaries,
    settings,
  });
});

// List all 15 days summary
app.get('/api/days', (_req, res) => {
  const dayProgs = queryAll<any>('SELECT * FROM day_progress ORDER BY day_number ASC');
  const lessonProgs = queryAll<any>('SELECT * FROM lesson_progress');
  const labProgs = queryAll<any>('SELECT * FROM lab_progress WHERE completed = 1');

  const dpMap = new Map(dayProgs.map((d) => [d.day_number, d]));
  const lpMap = new Map(lessonProgs.map((l) => [l.lesson_id, l]));

  const days = ALL_DAYS.map((day) => {
    const dp = dpMap.get(day.dayNumber);
    return {
      dayNumber: day.dayNumber,
      slug: day.slug,
      title: day.title,
      subtitle: day.subtitle,
      phase: day.phase,
      difficulty: day.difficulty,
      estimatedHours: day.estimatedHours,
      skills: day.skills,
      costWarning: day.costWarning,
      status: dp?.status || 'NOT STARTED',
      lessonsDone: day.lessons.filter((l) => lpMap.get(l.id)?.completed === 1).length,
      lessonsTotal: day.lessons.length,
      labDone: labProgs.filter((lb) => lb.day_number === day.dayNumber).length,
      labTotal: day.lab.checklist.length,
      projectCompleted: Boolean(dp?.project_completed),
      bestQuizScore: dp?.best_quiz_score ?? null,
      studyMinutes: Math.round((dp?.study_seconds ?? 0) / 60),
      lessons: day.lessons.map((l) => ({
        id: l.id,
        title: l.title,
        durationMinutes: l.durationMinutes,
        summary: l.summary,
        completed: lpMap.get(l.id)?.completed === 1,
        assignmentCompleted: lpMap.get(l.id)?.assignment_completed === 1,
      })),
    };
  });

  res.json({ days });
});

// Full Day detail
app.get('/api/days/:dayNumber', (req, res) => {
  const dayNumber = Number(req.params.dayNumber);
  const day = DAYS_BY_NUMBER.get(dayNumber);
  if (!day) return res.status(404).json({ error: `Day ${dayNumber} not found` });

  execute(
    `UPDATE day_progress SET last_accessed_at = datetime('now'), updated_at = datetime('now') WHERE day_number = ?`,
    [dayNumber]
  );
  execute(
    `INSERT INTO user_settings (key, value, updated_at) VALUES ('current_day', ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
    [String(dayNumber)]
  );

  const dayProg = queryOne<any>('SELECT * FROM day_progress WHERE day_number = ?', [dayNumber]);
  const lessonProgs = queryAll<any>('SELECT * FROM lesson_progress WHERE day_number = ?', [dayNumber]);
  const labProgs = queryAll<any>('SELECT * FROM lab_progress WHERE day_number = ?', [dayNumber]);
  const quizAttempts = queryAll<any>(
    'SELECT * FROM quiz_attempts WHERE day_number = ? ORDER BY created_at DESC LIMIT 10',
    [dayNumber]
  );
  const notes = queryAll<any>(
    'SELECT * FROM notes WHERE day_number = ? ORDER BY updated_at DESC',
    [dayNumber]
  );
  const bookmarks = queryAll<any>('SELECT * FROM bookmarks WHERE day_number = ?', [dayNumber]);

  const lpMap = new Map(lessonProgs.map((lp) => [lp.lesson_id, lp]));
  const labDoneIds = labProgs.filter((lb) => lb.completed === 1).map((lb) => lb.checklist_item_id);

  res.json({
    day,
    progress: {
      dayNumber,
      status: dayProg?.status || 'NOT STARTED',
      projectCompleted: Boolean(dayProg?.project_completed),
      miniProjectCompleted: Boolean(dayProg?.mini_project_completed),
      studySeconds: dayProg?.study_seconds ?? 0,
      bestQuizScore: dayProg?.best_quiz_score ?? null,
      lessons: Object.fromEntries(
        day.lessons.map((l) => [
          l.id,
          {
            completed: lpMap.get(l.id)?.completed === 1,
            assignmentCompleted: lpMap.get(l.id)?.assignment_completed === 1,
          },
        ])
      ),
      labChecklistCompleted: labDoneIds,
    },
    quizAttempts: quizAttempts.map((qa) => ({
      id: qa.id,
      totalScore: qa.total_score,
      mcqScore: qa.mcq_score,
      commandScore: qa.command_score,
      selfAssessedScore: qa.self_assessed_score,
      passed: Boolean(qa.passed),
      weakTopics: JSON.parse(qa.weak_topics_json || '[]'),
      createdAt: qa.created_at,
    })),
    notes,
    bookmarks,
  });
});

// Single Lesson detail
app.get('/api/lessons/:lessonId', (req, res) => {
  const found = LESSONS_BY_ID.get(req.params.lessonId);
  if (!found) return res.status(404).json({ error: 'Lesson not found' });

  const prog = queryOne<any>('SELECT * FROM lesson_progress WHERE lesson_id = ?', [found.lesson.id]);
  const bookmark = queryOne<any>(
    `SELECT * FROM bookmarks WHERE item_type = 'lesson' AND item_id = ?`,
    [found.lesson.id]
  );

  res.json({
    lesson: found.lesson,
    dayNumber: found.day.dayNumber,
    dayTitle: found.day.title,
    completed: prog?.completed === 1,
    assignmentCompleted: prog?.assignment_completed === 1,
    bookmarked: Boolean(bookmark),
  });
});

// Progress mutations
app.post('/api/progress/lesson', (req, res) => {
  const { lessonId, completed, assignmentCompleted } = req.body;
  const found = LESSONS_BY_ID.get(lessonId);
  if (!found) return res.status(404).json({ error: 'Lesson not found' });

  const existing = queryOne<any>('SELECT * FROM lesson_progress WHERE lesson_id = ?', [lessonId]);
  const nextCompleted =
    typeof completed === 'boolean' ? (completed ? 1 : 0) : (existing?.completed ?? 0);
  const nextAssignment =
    typeof assignmentCompleted === 'boolean'
      ? assignmentCompleted
        ? 1
        : 0
      : (existing?.assignment_completed ?? 0);

  execute(
    `INSERT INTO lesson_progress (lesson_id, day_number, completed, assignment_completed, completed_at, updated_at)
     VALUES (?, ?, ?, ?, CASE WHEN ? = 1 THEN datetime('now') ELSE NULL END, datetime('now'))
     ON CONFLICT(lesson_id) DO UPDATE SET
       completed = excluded.completed,
       assignment_completed = excluded.assignment_completed,
       completed_at = CASE WHEN excluded.completed = 1 THEN COALESCE(lesson_progress.completed_at, datetime('now')) ELSE NULL END,
       updated_at = datetime('now')`,
    [lessonId, found.day.dayNumber, nextCompleted, nextAssignment, nextCompleted]
  );

  const status = recalculateDayStatus(found.day.dayNumber);
  res.json({ ok: true, lessonId, completed: nextCompleted === 1, assignmentCompleted: nextAssignment === 1, dayStatus: status });
});

app.post('/api/progress/lab', (req, res) => {
  const { labId, dayNumber, itemId, completed } = req.body;
  const dNum = Number(dayNumber);
  if (!DAYS_BY_NUMBER.has(dNum)) return res.status(404).json({ error: 'Day not found' });

  execute(
    `INSERT INTO lab_progress (lab_id, checklist_item_id, day_number, completed, updated_at)
     VALUES (?, ?, ?, ?, datetime('now'))
     ON CONFLICT(lab_id, checklist_item_id) DO UPDATE SET
       completed = excluded.completed,
       updated_at = datetime('now')`,
    [labId, itemId, dNum, completed ? 1 : 0]
  );

  const status = recalculateDayStatus(dNum);
  res.json({ ok: true, itemId, completed: Boolean(completed), dayStatus: status });
});

app.post('/api/progress/project', (req, res) => {
  const { dayNumber, projectCompleted, miniProjectCompleted } = req.body;
  const dNum = Number(dayNumber);
  if (!DAYS_BY_NUMBER.has(dNum)) return res.status(404).json({ error: 'Day not found' });

  const existing = queryOne<any>('SELECT * FROM day_progress WHERE day_number = ?', [dNum]);
  const nextProj =
    typeof projectCompleted === 'boolean'
      ? projectCompleted
        ? 1
        : 0
      : (existing?.project_completed ?? 0);
  const nextMini =
    typeof miniProjectCompleted === 'boolean'
      ? miniProjectCompleted
        ? 1
        : 0
      : (existing?.mini_project_completed ?? 0);

  execute(
    `UPDATE day_progress SET project_completed = ?, mini_project_completed = ?, updated_at = datetime('now') WHERE day_number = ?`,
    [nextProj, nextMini, dNum]
  );

  const status = recalculateDayStatus(dNum);
  res.json({ ok: true, projectCompleted: nextProj === 1, miniProjectCompleted: nextMini === 1, dayStatus: status });
});

app.post('/api/progress/study-time', (req, res) => {
  const { dayNumber, seconds } = req.body;
  const dNum = Math.min(15, Math.max(1, Number(dayNumber) || 1));
  const secs = Math.min(14400, Math.max(1, Math.round(Number(seconds) || 0)));
  const today = getTodayIsoDate();

  execute(
    `INSERT INTO study_sessions (day_number, duration_seconds, session_date) VALUES (?, ?, ?)`,
    [dNum, secs, today],
    false
  );
  execute(
    `UPDATE day_progress SET study_seconds = study_seconds + ?, last_accessed_at = datetime('now'), updated_at = datetime('now') WHERE day_number = ?`,
    [secs, dNum]
  );
  recalculateDayStatus(dNum);

  const totalToday = queryOne<{ total: number }>(
    'SELECT COALESCE(SUM(duration_seconds), 0) as total FROM study_sessions WHERE session_date = ?',
    [today]
  );
  res.json({ ok: true, todayStudySeconds: totalToday?.total ?? 0 });
});

app.post('/api/settings', (req, res) => {
  const { key, value } = req.body;
  if (!key) return res.status(400).json({ error: 'key required' });
  execute(
    `INSERT INTO user_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
    [String(key), String(value)]
  );
  res.json({ ok: true, key, value });
});

// Quiz Grading (100 points: 20 MCQs = 50 pts, 5 Command Tasks = 25 pts, Self-assessed Tech/Troubleshooting/Scenarios = 25 pts)
app.post('/api/quizzes/:dayNumber/submit', (req, res) => {
  const dayNumber = Number(req.params.dayNumber);
  const day = DAYS_BY_NUMBER.get(dayNumber);
  if (!day) return res.status(404).json({ error: 'Day not found' });

  const {
    mcqAnswers = {},
    commandAnswers = {},
    techChecked = [],
    troubleshootingChecked = [],
    scenarioChecked = [],
  } = req.body;

  const weakTopicSet = new Set<string>();
  const mcqResults = day.assessment.mcqs.map((q) => {
    const selected = typeof mcqAnswers[q.id] === 'number' ? mcqAnswers[q.id] : -1;
    const correct = selected === q.correctIndex;
    if (!correct) weakTopicSet.add(q.topic);
    return {
      id: q.id,
      selected,
      correctIndex: q.correctIndex,
      correct,
      explanation: q.explanation,
      topic: q.topic,
    };
  });

  const mcqCorrectCount = mcqResults.filter((r) => r.correct).length;
  const mcqScore = Math.round((mcqCorrectCount / Math.max(1, day.assessment.mcqs.length)) * 50);

  const commandResults = day.assessment.commandTasks.map((task) => {
    const userCmd = String(commandAnswers[task.id] || '').trim().toLowerCase();
    const matched =
      userCmd.length > 0 &&
      (userCmd === task.expectedCommand.trim().toLowerCase() ||
        task.acceptedPatterns.some((pat) => {
          const clean = pat.trim().toLowerCase();
          return clean.length > 0 && userCmd.includes(clean);
        }));
    if (!matched) weakTopicSet.add(task.topic);
    return {
      id: task.id,
      userCommand: commandAnswers[task.id] || '',
      expectedCommand: task.expectedCommand,
      correct: matched,
      explanation: task.explanation,
      topic: task.topic,
    };
  });

  const cmdCorrectCount = commandResults.filter((r) => r.correct).length;
  const commandScore = Math.round(
    (cmdCorrectCount / Math.max(1, day.assessment.commandTasks.length)) * 25
  );

  const techTotal = day.assessment.technicalQuestions.length;
  const trblTotal = day.assessment.troubleshootingQuestions.length;
  const scenTotal = day.assessment.realWorldScenarios.length;
  const selfTotal = techTotal + trblTotal + scenTotal;
  const selfChecked =
    (Array.isArray(techChecked) ? techChecked.length : 0) +
    (Array.isArray(troubleshootingChecked) ? troubleshootingChecked.length : 0) +
    (Array.isArray(scenarioChecked) ? scenarioChecked.length : 0);

  const selfAssessedScore = Math.min(25, Math.round((selfChecked / Math.max(1, selfTotal)) * 25));
  const totalScore = Math.min(100, mcqScore + commandScore + selfAssessedScore);
  const passingScore = day.assessment.passingScore || 70;
  const passed = totalScore >= passingScore;

  const weakTopics = Array.from(weakTopicSet);
  const recommendations =
    weakTopics.length > 0
      ? weakTopics.map((topic) => `Revisit Day ${day.dayNumber} sections & labs covering "${topic}".`)
      : ['Excellent mastery! Proceed to the next day or practice Interview Mode for deeper recall.'];

  execute(
    `INSERT INTO quiz_attempts (day_number, total_score, mcq_score, command_score, self_assessed_score, passed, weak_topics_json, answers_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      dayNumber,
      totalScore,
      mcqScore,
      commandScore,
      selfAssessedScore,
      passed ? 1 : 0,
      JSON.stringify(weakTopics),
      JSON.stringify({ mcqAnswers, commandAnswers, techChecked, troubleshootingChecked, scenarioChecked }),
    ]
  );

  const prevBest = queryOne<{ best_quiz_score: number | null }>(
    'SELECT best_quiz_score FROM day_progress WHERE day_number = ?',
    [dayNumber]
  );
  const newBest =
    prevBest?.best_quiz_score === null || prevBest?.best_quiz_score === undefined
      ? totalScore
      : Math.max(Number(prevBest.best_quiz_score), totalScore);

  execute(
    `UPDATE day_progress SET best_quiz_score = ?, updated_at = datetime('now') WHERE day_number = ?`,
    [newBest, dayNumber]
  );

  const dayStatus = recalculateDayStatus(dayNumber);

  res.json({
    dayNumber,
    totalScore,
    mcqScore,
    mcqCorrectCount,
    mcqTotal: day.assessment.mcqs.length,
    commandScore,
    cmdCorrectCount,
    cmdTotal: day.assessment.commandTasks.length,
    selfAssessedScore,
    passingScore,
    passed,
    weakTopics,
    recommendations,
    mcqResults,
    commandResults,
    dayStatus,
  });
});

// Final Certification Exam (45 questions: 3 MCQs per day across all 15 days)
app.get('/api/quizzes/final-exam', (_req, res) => {
  const questions = ALL_DAYS.flatMap((day) =>
    day.assessment.mcqs.slice(0, 3).map((q) => ({
      id: `final-d${day.dayNumber}-${q.id}`,
      dayNumber: day.dayNumber,
      dayTitle: day.title,
      topic: q.topic,
      question: q.question,
      options: q.options,
    }))
  );
  const history = queryAll<any>(
    'SELECT * FROM final_exam_attempts ORDER BY created_at DESC LIMIT 10'
  );
  res.json({
    passingScore: 75,
    totalQuestions: questions.length,
    questions,
    history: history.map((h) => ({
      id: h.id,
      totalScore: h.total_score,
      correctCount: h.correct_count,
      totalQuestions: h.total_questions,
      passed: Boolean(h.passed),
      weakTopics: JSON.parse(h.weak_topics_json || '[]'),
      createdAt: h.created_at,
    })),
  });
});

app.post('/api/quizzes/final-exam/submit', (req, res) => {
  const { answers = {} } = req.body;
  const source = ALL_DAYS.flatMap((day) =>
    day.assessment.mcqs.slice(0, 3).map((q) => ({
      id: `final-d${day.dayNumber}-${q.id}`,
      dayNumber: day.dayNumber,
      topic: q.topic,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    }))
  );
  const weakSet = new Set<string>();
  const results = source.map((q) => {
    const selected = typeof answers[q.id] === 'number' ? answers[q.id] : -1;
    const correct = selected === q.correctIndex;
    if (!correct) weakSet.add(`Day ${q.dayNumber}: ${q.topic}`);
    return { ...q, selected, correct };
  });
  const correctCount = results.filter((r) => r.correct).length;
  const totalScore = Math.round((correctCount / Math.max(1, source.length)) * 100);
  const passed = totalScore >= 75;
  const weakTopics = Array.from(weakSet).slice(0, 10);

  execute(
    `INSERT INTO final_exam_attempts (total_score, correct_count, total_questions, passed, weak_topics_json)
     VALUES (?, ?, ?, ?, ?)`,
    [totalScore, correctCount, source.length, passed ? 1 : 0, JSON.stringify(weakTopics)]
  );

  res.json({
    totalScore,
    correctCount,
    totalQuestions: source.length,
    passingScore: 75,
    passed,
    weakTopics,
    results,
  });
});

// Interviews & Interactive Mock Interview Evaluator
app.get('/api/interviews', (req, res) => {
  const dayFilter = req.query.day ? Number(req.query.day) : null;
  const categoryFilter = req.query.category ? String(req.query.category) : null;

  let items = ALL_DAYS.flatMap((d) =>
    d.interviews.map((q) => ({
      ...q,
      dayTitle: d.title,
    }))
  );
  if (dayFilter) items = items.filter((q) => q.dayNumber === dayFilter);
  if (categoryFilter && categoryFilter !== 'All') {
    items = items.filter((q) => q.category === categoryFilter);
  }

  const attempts = queryAll<any>(
    'SELECT question_id, score, feedback, created_at FROM interview_attempts ORDER BY created_at DESC LIMIT 50'
  );

  res.json({ questions: items, total: items.length, recentAttempts: attempts });
});

app.post('/api/interviews/evaluate', (req, res) => {
  const { questionId, answer } = req.body;
  const text = String(answer || '').trim();
  if (!text) return res.status(400).json({ error: 'Please enter an answer before evaluating.' });

  const question = ALL_DAYS.flatMap((d) => d.interviews).find((q) => q.id === questionId);
  if (!question) return res.status(404).json({ error: 'Interview question not found' });

  const lower = text.toLowerCase();
  const matchedTerms = question.keyTerms.filter((t) => lower.includes(t.toLowerCase()));
  const missingTerms = question.keyTerms.filter((t) => !lower.includes(t.toLowerCase()));

  const termRatio =
    question.keyTerms.length > 0 ? matchedTerms.length / question.keyTerms.length : 0.7;
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const depthBonus = Math.min(20, Math.round((wordCount / 35) * 20));
  const score = Math.min(100, Math.round(termRatio * 80 + depthBonus));

  let feedback = '';
  if (score >= 80) {
    feedback = 'Strong production-ready answer. You covered key concepts clearly with good technical depth.';
  } else if (score >= 55) {
    feedback = 'Solid foundation. Consider naming the missing technical concepts and tying them to a concrete operational example or trade-off.';
  } else {
    feedback = 'Good start, but the answer is missing core keywords interviewers expect. Review the model answer, practice explaining how it works internally, and try the follow-up question.';
  }

  execute(
    `INSERT INTO interview_attempts (question_id, day_number, user_answer, score, matched_terms_json, missing_terms_json, feedback)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      question.id,
      question.dayNumber,
      text,
      score,
      JSON.stringify(matchedTerms),
      JSON.stringify(missingTerms),
      feedback,
    ]
  );

  res.json({
    score,
    matchedTerms,
    missingTerms,
    feedback,
    modelAnswer: question.modelAnswer,
    followUpQuestion: question.followUpQuestion,
    followUpAnswer: question.followUpAnswer,
  });
});

// Notes CRUD
app.get('/api/notes', (req, res) => {
  const day = req.query.day ? Number(req.query.day) : null;
  const notes = day
    ? queryAll('SELECT * FROM notes WHERE day_number = ? ORDER BY updated_at DESC', [day])
    : queryAll('SELECT * FROM notes ORDER BY updated_at DESC');
  res.json({ notes });
});

app.post('/api/notes', (req, res) => {
  const { dayNumber = 1, lessonId = null, title, content } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'Title and content required' });
  execute(
    `INSERT INTO notes (day_number, lesson_id, title, content) VALUES (?, ?, ?, ?)`,
    [Number(dayNumber), lessonId, String(title), String(content)]
  );
  const created = queryOne('SELECT * FROM notes ORDER BY id DESC LIMIT 1');
  res.status(201).json({ note: created });
});

app.put('/api/notes/:id', (req, res) => {
  const id = Number(req.params.id);
  const { title, content } = req.body;
  execute(
    `UPDATE notes SET title = ?, content = ?, updated_at = datetime('now') WHERE id = ?`,
    [String(title), String(content), id]
  );
  const updated = queryOne('SELECT * FROM notes WHERE id = ?', [id]);
  res.json({ note: updated });
});

app.delete('/api/notes/:id', (req, res) => {
  execute('DELETE FROM notes WHERE id = ?', [Number(req.params.id)]);
  res.json({ ok: true });
});

// Bookmarks
app.get('/api/bookmarks', (_req, res) => {
  const bookmarks = queryAll('SELECT * FROM bookmarks ORDER BY created_at DESC');
  res.json({ bookmarks });
});

app.post('/api/bookmarks/toggle', (req, res) => {
  const { itemType, itemId, dayNumber = null, title } = req.body;
  const existing = queryOne<any>(
    `SELECT id FROM bookmarks WHERE item_type = ? AND item_id = ?`,
    [itemType, itemId]
  );
  if (existing) {
    execute('DELETE FROM bookmarks WHERE id = ?', [existing.id]);
    res.json({ bookmarked: false });
  } else {
    execute(
      `INSERT INTO bookmarks (item_type, item_id, day_number, title) VALUES (?, ?, ?, ?)`,
      [itemType, itemId, dayNumber, title]
    );
    res.json({ bookmarked: true });
  }
});

// Cheat sheets, Resources, Snippets
app.get('/api/cheatsheets', (_req, res) => {
  res.json({ cheatSheets: CHEAT_SHEETS });
});

app.get('/api/resources', (_req, res) => {
  const grouped = ALL_DAYS.map((d) => ({
    dayNumber: d.dayNumber,
    dayTitle: d.title,
    resources: d.resources,
  }));
  res.json({ groups: grouped, flat: grouped.flatMap((g) => g.resources.map((r) => ({ ...r, dayNumber: g.dayNumber }))) });
});

app.get('/api/snippets', (_req, res) => {
  const snippets = ALL_DAYS.flatMap((day) =>
    day.lessons.flatMap((lesson) =>
      lesson.configurationExamples.map((cfg, idx) => ({
        id: `${lesson.id}-cfg-${idx}`,
        dayNumber: day.dayNumber,
        dayTitle: day.title,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        skills: lesson.skills,
        title: cfg.title,
        filename: cfg.filename,
        language: cfg.language,
        code: cfg.code,
        explanation: cfg.explanation,
      }))
    )
  );
  res.json({ snippets });
});

// Global search across curriculum, commands, labs, cheat sheets, interviews, notes
app.get('/api/search', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (q.length < 2) return res.json({ results: [] });

  const results: Array<{
    type: string;
    title: string;
    subtitle: string;
    dayNumber?: number;
    lessonId?: string;
    route: string;
  }> = [];

  for (const day of ALL_DAYS) {
    if (
      day.title.toLowerCase().includes(q) ||
      day.subtitle.toLowerCase().includes(q) ||
      day.overview.toLowerCase().includes(q)
    ) {
      results.push({
        type: 'Day',
        title: `Day ${day.dayNumber}: ${day.title}`,
        subtitle: day.subtitle,
        dayNumber: day.dayNumber,
        route: `day:${day.dayNumber}:overview`,
      });
    }

    for (const lesson of day.lessons) {
      if (
        lesson.title.toLowerCase().includes(q) ||
        lesson.summary.toLowerCase().includes(q) ||
        lesson.definition.toLowerCase().includes(q) ||
        lesson.commands.some((c) => c.command.toLowerCase().includes(q))
      ) {
        results.push({
          type: 'Lesson',
          title: lesson.title,
          subtitle: `Day ${day.dayNumber} · ${lesson.summary.slice(0, 90)}`,
          dayNumber: day.dayNumber,
          lessonId: lesson.id,
          route: `day:${day.dayNumber}:lesson:${lesson.id}`,
        });
      }
    }

    if (day.lab.title.toLowerCase().includes(q) || day.lab.objective.toLowerCase().includes(q)) {
      results.push({
        type: 'Lab',
        title: day.lab.title,
        subtitle: `Day ${day.dayNumber} · ${day.lab.objective.slice(0, 90)}`,
        dayNumber: day.dayNumber,
        route: `day:${day.dayNumber}:lab`,
      });
    }

    for (const iq of day.interviews) {
      if (iq.question.toLowerCase().includes(q) || iq.topic.toLowerCase().includes(q)) {
        results.push({
          type: 'Interview',
          title: iq.question,
          subtitle: `Day ${day.dayNumber} · ${iq.category} · ${iq.topic}`,
          dayNumber: day.dayNumber,
          route: `interviews:${day.dayNumber}`,
        });
      }
    }
  }

  for (const cs of CHEAT_SHEETS) {
    for (const item of cs.items) {
      if (
        item.command.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'Cheat Sheet',
          title: item.command,
          subtitle: `${cs.title} · ${item.description}`,
          route: `cheatsheets:${cs.id}`,
        });
      }
    }
  }

  const notes = queryAll<any>(
    `SELECT * FROM notes WHERE lower(title) LIKE ? OR lower(content) LIKE ? LIMIT 10`,
    [`%${q}%`, `%${q}%`]
  );
  for (const n of notes) {
    results.push({
      type: 'Note',
      title: n.title,
      subtitle: `Day ${n.day_number} · ${String(n.content).slice(0, 80)}`,
      dayNumber: n.day_number,
      route: 'notes',
    });
  }

  res.json({ results: results.slice(0, 40) });
});

// Export / Import Backup
app.get('/api/export', (_req, res) => {
  const payload = {
    app: 'DEVOPS ACADEMY – AWS + AZURE DEVOPS MASTERCLASS',
    exportedAt: new Date().toISOString(),
    version: 1,
    data: {
      user_settings: queryAll('SELECT * FROM user_settings'),
      day_progress: queryAll('SELECT * FROM day_progress'),
      lesson_progress: queryAll('SELECT * FROM lesson_progress'),
      lab_progress: queryAll('SELECT * FROM lab_progress'),
      quiz_attempts: queryAll('SELECT * FROM quiz_attempts'),
      study_sessions: queryAll('SELECT * FROM study_sessions'),
      notes: queryAll('SELECT * FROM notes'),
      bookmarks: queryAll('SELECT * FROM bookmarks'),
      interview_attempts: queryAll('SELECT * FROM interview_attempts'),
      final_exam_attempts: queryAll('SELECT * FROM final_exam_attempts'),
    },
  };
  res.setHeader('Content-Disposition', 'attachment; filename="devops-academy-backup.json"');
  res.json(payload);
});

app.post('/api/import', (req, res) => {
  const data = req.body?.data;
  if (!data || typeof data !== 'object') {
    return res.status(400).json({ error: 'Invalid backup payload' });
  }

  try {
    const tables = [
      'user_settings',
      'day_progress',
      'lesson_progress',
      'lab_progress',
      'quiz_attempts',
      'study_sessions',
      'notes',
      'bookmarks',
      'interview_attempts',
      'final_exam_attempts',
    ];
    for (const table of tables) {
      if (!Array.isArray(data[table])) continue;
      execute(`DELETE FROM ${table}`, [], false);
      for (const row of data[table]) {
        const keys = Object.keys(row);
        if (keys.length === 0) continue;
        const placeholders = keys.map(() => '?').join(', ');
        execute(
          `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`,
          keys.map((k) => row[k]),
          false
        );
      }
    }
    for (let d = 1; d <= 15; d++) {
      execute(`INSERT OR IGNORE INTO day_progress (day_number, status) VALUES (?, 'NOT STARTED')`, [d], false);
    }
    persistDb();
    res.json({ ok: true, message: 'Backup imported successfully.' });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Import failed' });
  }
});

// Serve built frontend in production / preview
const candidateDists = [
  path.resolve(__dirname, '../../client/dist'),
  path.resolve(__dirname, '../../../../client/dist'),
  path.resolve(process.cwd(), 'client/dist'),
  path.resolve(process.cwd(), '../client/dist'),
];
const clientDist = candidateDists.find((p) => fs.existsSync(p));
if (clientDist) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'API route not found' });
    }
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

const PORT = Number(process.env.PORT || 3001);

initDatabase()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`DevOps Academy API & Server running on http://localhost:${PORT}`);
      console.log(`Loaded ${ALL_DAYS.length} curriculum days (${ALL_DAYS.reduce((a, d) => a + d.lessons.length, 0)} lessons).`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize SQLite database:', err);
    process.exit(1);
  });
