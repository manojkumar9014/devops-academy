import { ALL_DAYS } from '../data/curriculum/index.js';

let errors = 0;

function check(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`❌ ${msg}`);
    errors++;
  }
}

console.log(`Verifying ${ALL_DAYS.length} curriculum days...`);
check(ALL_DAYS.length === 15, `Expected 15 days, found ${ALL_DAYS.length}`);

for (const day of ALL_DAYS) {
  const prefix = `Day ${String(day.dayNumber).padStart(2, '0')} (${day.title})`;
  check(day.lessons.length >= 3, `${prefix}: expected >=3 lessons, got ${day.lessons.length}`);
  check(day.lab.steps.length >= 4, `${prefix}: expected >=4 lab steps, got ${day.lab.steps.length}`);
  check(day.lab.checklist.length >= 4, `${prefix}: expected >=4 lab checklist items`);
  check(day.assessment.mcqs.length === 20, `${prefix}: expected 20 MCQs, got ${day.assessment.mcqs.length}`);
  check(day.assessment.technicalQuestions.length === 10, `${prefix}: expected 10 tech Qs, got ${day.assessment.technicalQuestions.length}`);
  check(day.assessment.commandTasks.length === 5, `${prefix}: expected 5 command tasks, got ${day.assessment.commandTasks.length}`);
  check(day.assessment.troubleshootingQuestions.length === 5, `${prefix}: expected 5 troubleshooting Qs, got ${day.assessment.troubleshootingQuestions.length}`);
  check(day.assessment.realWorldScenarios.length === 3, `${prefix}: expected 3 scenarios, got ${day.assessment.realWorldScenarios.length}`);
  check(Boolean(day.assessment.miniProject?.title), `${prefix}: missing miniProject`);
  check(day.interviews.length >= 7, `${prefix}: expected >=7 interviews, got ${day.interviews.length}`);
  check(day.resources.length >= 4, `${prefix}: expected >=4 resources, got ${day.resources.length}`);

  for (const lesson of day.lessons) {
    const lpre = `${prefix} -> ${lesson.id}`;
    check(lesson.introduction.length > 40, `${lpre}: short introduction`);
    check(lesson.definition.length > 20, `${lpre}: short definition`);
    check(lesson.howItWorksInternally.length > 40, `${lpre}: short internals`);
    check(lesson.commands.length >= 2, `${lpre}: needs >=2 commands`);
    check(lesson.configurationExamples.length >= 1, `${lpre}: needs >=1 config example`);
    check(lesson.commonErrors.length >= 1, `${lpre}: needs >=1 common error`);
    check(lesson.securityBestPractices.length >= 2, `${lpre}: needs >=2 security practices`);
    check(lesson.interviewQuestions.length >= 1, `${lpre}: needs >=1 interview Q`);
  }

  console.log(
    `✅ Day ${String(day.dayNumber).padStart(2, '0')}: ${day.lessons.length} lessons | ` +
    `${day.assessment.mcqs.length} MCQ, ${day.assessment.technicalQuestions.length} Tech, ` +
    `${day.assessment.commandTasks.length} Cmd, ${day.assessment.troubleshootingQuestions.length} Trbl, ` +
    `${day.assessment.realWorldScenarios.length} Scen | ${day.interviews.length} interviews | ${day.resources.length} links`
  );
}

if (errors > 0) {
  console.error(`\nVerification FAILED with ${errors} issue(s).`);
  process.exit(1);
} else {
  console.log('\n🎉 All 15 days verified cleanly with zero errors!');
}
