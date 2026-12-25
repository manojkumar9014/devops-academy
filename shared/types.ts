export type SkillName =
  | 'Linux'
  | 'Git'
  | 'Networking'
  | 'Azure'
  | 'AWS'
  | 'Docker'
  | 'Kubernetes'
  | 'Jenkins'
  | 'Terraform'
  | 'Ansible'
  | 'CI/CD'
  | 'DevSecOps'
  | 'Monitoring';

export const ALL_SKILLS: SkillName[] = [
  'Linux',
  'Git',
  'Networking',
  'Azure',
  'AWS',
  'Docker',
  'Kubernetes',
  'Jenkins',
  'Terraform',
  'Ansible',
  'CI/CD',
  'DevSecOps',
  'Monitoring',
];

export type DayStatus =
  | 'NOT STARTED'
  | 'IN PROGRESS'
  | 'PRACTICALLY COMPLETED'
  | 'ASSESSMENT PASSED'
  | 'COMPLETED';

export type CostLevel = 'FREE_LOCAL' | 'FREE_TIER' | 'LOW_COST';

export interface CommandExample {
  command: string;
  description: string;
  explanation: string;
  expectedOutput: string;
}

export interface ConfigExample {
  title: string;
  filename: string;
  language: string;
  code: string;
  explanation: string;
}

export interface CommonErrorItem {
  error: string;
  cause: string;
  fix: string;
}

export interface CloudExample {
  title: string;
  description: string;
  example: string;
}

export interface LessonQA {
  question: string;
  answer: string;
}

export interface PracticalAssignment {
  title: string;
  objective: string;
  steps: string[];
  deliverable: string;
  estimatedMinutes: number;
}

export interface LessonContent {
  id: string;
  dayNumber: number;
  orderIndex: number;
  title: string;
  summary: string;
  durationMinutes: number;
  skills: SkillName[];
  introduction: string;
  definition: string;
  whyNeeded: string;
  howItWorksInternally: string;
  architecture: string;
  components: Array<{ name: string; role: string }>;
  realWorldUseCases: string[];
  detailedExplanation: string;
  practicalImplementation: string;
  commands: CommandExample[];
  configurationExamples: ConfigExample[];
  commonErrors: CommonErrorItem[];
  troubleshooting: string[];
  securityBestPractices: string[];
  awsExamples: CloudExample;
  azureEquivalents: CloudExample;
  interviewQuestions: LessonQA[];
  practicalAssignment: PracticalAssignment;
}

export interface LabFile {
  filename: string;
  language: string;
  content: string;
  description: string;
}

export interface LabStep {
  stepNumber: number;
  title: string;
  instruction: string;
  command: string;
  expectedOutput: string;
  explanation: string;
  environment: 'WSL2_LOCAL' | 'AWS' | 'AZURE' | 'DOCKER' | 'KUBERNETES';
}

export interface LabContent {
  id: string;
  dayNumber: number;
  title: string;
  objective: string;
  environmentNote: string;
  prerequisites: string[];
  steps: LabStep[];
  verificationSteps: Array<{ check: string; command: string; expected: string }>;
  commonFailures: CommonErrorItem[];
  troubleshooting: string[];
  checklist: Array<{ id: string; text: string }>;
  downloadableFiles: LabFile[];
}

export interface ProjectContent {
  title: string;
  summary: string;
  estimatedMinutes: number;
  deliverables: string[];
  repositoryStructure: string;
  instructions: string[];
  starterFiles: LabFile[];
  evaluationCriteria: string[];
}

export interface McqQuestion {
  id: string;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface TechnicalQuestion {
  id: string;
  topic: string;
  question: string;
  modelAnswer: string;
  keyPoints: string[];
}

export interface CommandTask {
  id: string;
  topic: string;
  prompt: string;
  expectedCommand: string;
  acceptedPatterns: string[];
  explanation: string;
  hint: string;
}

export interface TroubleshootingQuestion {
  id: string;
  topic: string;
  symptom: string;
  question: string;
  rootCause: string;
  resolutionSteps: string[];
}

export interface ScenarioQuestion {
  id: string;
  topic: string;
  title: string;
  scenario: string;
  question: string;
  modelSolution: string;
  tradeoffs: string[];
}

export interface DayAssessment {
  dayNumber: number;
  passingScore: number;
  mcqs: McqQuestion[]; // 20 questions
  technicalQuestions: TechnicalQuestion[]; // 10 questions
  commandTasks: CommandTask[]; // 5 tasks
  troubleshootingQuestions: TroubleshootingQuestion[]; // 5 questions
  realWorldScenarios: ScenarioQuestion[]; // 3 scenarios
  miniProject: {
    title: string;
    prompt: string;
    requirements: string[];
    acceptanceCriteria: string[];
    estimatedMinutes: number;
  };
}

export type InterviewCategory =
  | 'Beginner'
  | 'Intermediate'
  | 'Advanced'
  | 'Scenario'
  | 'Troubleshooting'
  | 'Command'
  | 'Incident';

export interface InterviewQuestion {
  id: string;
  dayNumber: number;
  category: InterviewCategory;
  topic: string;
  question: string;
  modelAnswer: string;
  keyTerms: string[];
  followUpQuestion: string;
  followUpAnswer: string;
}

export interface LearningResource {
  title: string;
  type: 'Official Docs' | 'Tutorial' | 'Architecture' | 'Lab' | 'GitHub' | 'Free Course';
  url: string;
  description: string;
  technology: string;
}

export interface CostWarning {
  level: CostLevel;
  summary: string;
  estimatedCost: string;
  cleanupReminder: string;
  tips: string[];
}

export interface DayCurriculum {
  dayNumber: number;
  slug: string;
  title: string;
  subtitle: string;
  phase: string;
  estimatedHours: number;
  difficulty: string;
  skills: SkillName[];
  overview: string;
  objectives: string[];
  costWarning: CostWarning;
  scheduleBreakdown: Array<{ block: string; duration: string; focus: string }>;
  architectureDiagram: string;
  lessons: LessonContent[];
  lab: LabContent;
  project: ProjectContent;
  assessment: DayAssessment;
  interviews: InterviewQuestion[];
  resources: LearningResource[];
}

export interface CheatSheetItem {
  command: string;
  description: string;
  example: string;
  category: string;
}

export interface CheatSheet {
  id: string;
  slug: string;
  title: string;
  technology: SkillName;
  summary: string;
  items: CheatSheetItem[];
}

export interface UserDayProgress {
  dayNumber: number;
  status: DayStatus;
  projectCompleted: boolean;
  miniProjectCompleted: boolean;
  studySeconds: number;
  bestQuizScore: number | null;
  lastAccessedAt: string | null;
}

export interface NoteRecord {
  id: number;
  dayNumber: number;
  lessonId: string | null;
  title: string;
  content: string;
  updatedAt: string;
}

export interface BookmarkRecord {
  id: number;
  itemType: 'lesson' | 'lab' | 'day' | 'cheatsheet' | 'interview';
  itemId: string;
  dayNumber: number | null;
  title: string;
  createdAt: string;
}

export interface QuizAttemptRecord {
  id: number;
  dayNumber: number;
  totalScore: number;
  mcqScore: number;
  commandScore: number;
  selfAssessedScore: number;
  passed: boolean;
  weakTopics: string[];
  answersJson: string;
  createdAt: string;
}
