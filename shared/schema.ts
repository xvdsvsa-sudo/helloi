import { pgTable, serial, text, varchar, integer, boolean, timestamp, jsonb, decimal, pgEnum, unique } from 'drizzle-orm/pg-core';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

// ============= ENUMS =============

export const userRoleEnum = pgEnum('user_role', ['student', 'teacher', 'admin']);
export const subscriptionPlanEnum = pgEnum('subscription_plan', ['free', 'basic', 'premium', 'enterprise']);
export const subscriptionStatusEnum = pgEnum('subscription_status', ['active', 'cancelled', 'expired', 'trialing']);
export const questionTypeEnum = pgEnum('question_type', ['multiple_choice', 'true_false', 'short_answer', 'essay']);
export const difficultyEnum = pgEnum('difficulty', ['easy', 'medium', 'hard']);
export const quizStatusEnum = pgEnum('quiz_status', ['draft', 'published', 'archived']);
export const attemptStatusEnum = pgEnum('attempt_status', ['not_started', 'in_progress', 'completed', 'graded']);
export const resourceTypeEnum = pgEnum('resource_type', ['document', 'video', 'link', 'other']);
export const citationStyleEnum = pgEnum('citation_style', ['apa', 'mla', 'chicago']);
export const postCategoryEnum = pgEnum('post_category', ['announcements', 'study_groups', 'teaching_tips', 'qa', 'resources', 'general']);
export const languageEnum = pgEnum('language', ['en', 'de', 'es', 'fr']);

// ============= CORE MODELS =============

// Define organizations first so it can be referenced by users
export const organizations = pgTable('organizations', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  domain: varchar('domain', { length: 255 }),
  settings: jsonb('settings'), // organization-wide settings
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: text('password').notNull(),
  username: varchar('username', { length: 100 }).notNull().unique(),
  fullName: varchar('full_name', { length: 255 }),
  role: userRoleEnum('role').notNull().default('student'),
  avatar: text('avatar'),
  bio: text('bio'),
  language: languageEnum('language').default('en'),
  theme: varchar('theme', { length: 20 }).default('light'),
  emailVerified: boolean('email_verified').default(false),
  isActive: boolean('is_active').default(true),
  organizationId: integer('organization_id').references(() => organizations.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const oauthAccounts = pgTable('oauth_accounts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  provider: varchar('provider', { length: 50 }).notNull(), // 'google', 'github', etc.
  providerAccountId: varchar('provider_account_id', { length: 255 }).notNull(),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  tokenExpiry: timestamp('token_expiry'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  uniqueProviderAccount: unique().on(table.provider, table.providerAccountId),
}));

export const subscriptions = pgTable('subscriptions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().unique().references(() => users.id, { onDelete: 'cascade' }),
  plan: subscriptionPlanEnum('plan').notNull().default('free'),
  status: subscriptionStatusEnum('status').notNull().default('active'),
  tokenBalance: integer('token_balance').notNull().default(100),
  monthlyTokenLimit: integer('monthly_token_limit').notNull().default(100),
  stripeCustomerId: varchar('stripe_customer_id', { length: 255 }),
  stripeSubscriptionId: varchar('stripe_subscription_id', { length: 255 }),
  currentPeriodStart: timestamp('current_period_start'),
  currentPeriodEnd: timestamp('current_period_end'),
  cancelAtPeriodEnd: boolean('cancel_at_period_end').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const tokenTransactions = pgTable('token_transactions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  amount: integer('amount').notNull(),
  type: varchar('type', { length: 50 }).notNull(), // 'allocation', 'usage', 'refund'
  feature: varchar('feature', { length: 100 }), // 'quiz_generation', 'grading', 'summarization', etc.
  description: text('description'),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ============= EDUCATIONAL MODELS =============

// Define rubrics BEFORE assessments since assessments reference it
export const rubrics = pgTable('rubrics', {
  id: serial('id').primaryKey(),
  teacherId: integer('teacher_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  criteria: jsonb('criteria').notNull(), // [{ name, description, maxPoints, levels: [{score, description}] }]
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const quizzes = pgTable('quizzes', {
  id: serial('id').primaryKey(),
  teacherId: integer('teacher_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  subject: varchar('subject', { length: 100 }),
  grade: varchar('grade', { length: 50 }),
  difficulty: difficultyEnum('difficulty').default('medium'),
  timeLimit: integer('time_limit'), // in minutes
  passingScore: integer('passing_score').default(70),
  status: quizStatusEnum('status').default('draft'),
  isAiGenerated: boolean('is_ai_generated').default(false),
  aiPrompt: text('ai_prompt'),
  dueDate: timestamp('due_date'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const quizQuestions = pgTable('quiz_questions', {
  id: serial('id').primaryKey(),
  quizId: integer('quiz_id').notNull().references(() => quizzes.id, { onDelete: 'cascade' }),
  questionText: text('question_text').notNull(),
  questionType: questionTypeEnum('question_type').notNull(),
  options: jsonb('options'), // for multiple choice: ["option1", "option2", ...]
  correctAnswer: text('correct_answer').notNull(),
  points: integer('points').default(1),
  explanation: text('explanation'),
  order: integer('order').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const quizAttempts = pgTable('quiz_attempts', {
  id: serial('id').primaryKey(),
  quizId: integer('quiz_id').notNull().references(() => quizzes.id, { onDelete: 'cascade' }),
  studentId: integer('student_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  status: attemptStatusEnum('status').default('not_started'),
  answers: jsonb('answers'), // { questionId: answer }
  score: decimal('score', { precision: 5, scale: 2 }),
  feedback: text('feedback'),
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
  gradedAt: timestamp('graded_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const assessments = pgTable('assessments', {
  id: serial('id').primaryKey(),
  teacherId: integer('teacher_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  rubricId: integer('rubric_id').references(() => rubrics.id),
  maxScore: integer('max_score').notNull(),
  dueDate: timestamp('due_date'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const assessmentSubmissions = pgTable('assessment_submissions', {
  id: serial('id').primaryKey(),
  assessmentId: integer('assessment_id').notNull().references(() => assessments.id, { onDelete: 'cascade' }),
  studentId: integer('student_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  content: text('content'),
  attachments: jsonb('attachments'), // array of file URLs
  score: decimal('score', { precision: 5, scale: 2 }),
  feedback: text('feedback'),
  rubricScores: jsonb('rubric_scores'), // { criteriaId: score }
  submittedAt: timestamp('submitted_at').defaultNow().notNull(),
  gradedAt: timestamp('graded_at'),
});

// ============= COMMUNICATION MODELS =============

export const parentLetters = pgTable('parent_letters', {
  id: serial('id').primaryKey(),
  teacherId: integer('teacher_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  studentId: integer('student_id').references(() => users.id, { onDelete: 'cascade' }),
  subject: varchar('subject', { length: 255 }).notNull(),
  content: text('content').notNull(),
  tone: varchar('tone', { length: 50 }), // 'formal', 'friendly', 'concerned'
  language: languageEnum('language').default('en'),
  isAiGenerated: boolean('is_ai_generated').default(false),
  aiPrompt: text('ai_prompt'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const parentCommunications = pgTable('parent_communications', {
  id: serial('id').primaryKey(),
  teacherId: integer('teacher_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  studentId: integer('student_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  letterId: integer('letter_id').references(() => parentLetters.id),
  subject: varchar('subject', { length: 255 }).notNull(),
  message: text('message').notNull(),
  sentAt: timestamp('sent_at').defaultNow().notNull(),
  deliveryStatus: varchar('delivery_status', { length: 50 }).default('sent'),
  metadata: jsonb('metadata'),
});

export const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  senderId: integer('sender_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  receiverId: integer('receiver_id').references(() => users.id, { onDelete: 'cascade' }),
  conversationId: varchar('conversation_id', { length: 255 }), // for grouping messages
  message: text('message').notNull(),
  isAiMessage: boolean('is_ai_message').default(false),
  metadata: jsonb('metadata'),
  isRead: boolean('is_read').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  type: varchar('type', { length: 50 }), // 'quiz_assigned', 'grade_posted', 'message', etc.
  link: varchar('link', { length: 500 }),
  isRead: boolean('is_read').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ============= TRACKING MODELS =============

export const progressTrackers = pgTable('progress_trackers', {
  id: serial('id').primaryKey(),
  studentId: integer('student_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  subject: varchar('subject', { length: 100 }).notNull(),
  skill: varchar('skill', { length: 255 }).notNull(),
  currentLevel: integer('current_level').default(0),
  targetLevel: integer('target_level'),
  milestones: jsonb('milestones'), // [{ name, completed, date }]
  lastPracticed: timestamp('last_practiced'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const gradeCalculations = pgTable('grade_calculations', {
  id: serial('id').primaryKey(),
  studentId: integer('student_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  subject: varchar('subject', { length: 100 }).notNull(),
  currentGrade: decimal('current_grade', { precision: 5, scale: 2 }),
  targetGrade: decimal('target_grade', { precision: 5, scale: 2 }),
  calculations: jsonb('calculations'), // detailed breakdown
  scenarios: jsonb('scenarios'), // what-if scenarios
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ============= RESOURCE MODELS =============

export const resourceLibrary = pgTable('resource_library', {
  id: serial('id').primaryKey(),
  uploaderId: integer('uploader_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  type: resourceTypeEnum('type').notNull(),
  url: text('url').notNull(),
  subject: varchar('subject', { length: 100 }),
  grade: varchar('grade', { length: 50 }),
  isPublic: boolean('is_public').default(true),
  downloads: integer('downloads').default(0),
  tags: jsonb('tags'), // array of strings
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const promptCollections = pgTable('prompt_collections', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  prompts: jsonb('prompts').notNull(), // array of prompt objects
  category: varchar('category', { length: 100 }),
  isPublic: boolean('is_public').default(false),
  usageCount: integer('usage_count').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ============= RESEARCH MODELS =============

export const researchAssistants = pgTable('research_assistants', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  topic: varchar('topic', { length: 255 }).notNull(),
  query: text('query').notNull(),
  summary: text('summary'),
  sources: jsonb('sources'), // array of source objects
  isAiGenerated: boolean('is_ai_generated').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const citations = pgTable('citations', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  style: citationStyleEnum('style').notNull(),
  sourceType: varchar('source_type', { length: 50 }), // 'book', 'journal', 'website', etc.
  sourceData: jsonb('source_data').notNull(), // author, title, year, etc.
  formattedCitation: text('formatted_citation').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const factChecks = pgTable('fact_checks', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  statement: text('statement').notNull(),
  verdict: varchar('verdict', { length: 50 }), // 'true', 'false', 'partially_true', 'unverified'
  confidence: decimal('confidence', { precision: 5, scale: 2 }),
  sources: jsonb('sources'),
  explanation: text('explanation'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ============= PROFESSIONAL DEVELOPMENT =============

export const trainingModules = pgTable('training_modules', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  content: jsonb('content'), // lessons, videos, etc.
  category: varchar('category', { length: 100 }),
  difficulty: difficultyEnum('difficulty').default('medium'),
  estimatedTime: integer('estimated_time'), // in minutes
  certificationEnabled: boolean('certification_enabled').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const moduleEnrollments = pgTable('module_enrollments', {
  id: serial('id').primaryKey(),
  moduleId: integer('module_id').notNull().references(() => trainingModules.id, { onDelete: 'cascade' }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  progress: integer('progress').default(0), // percentage
  completedLessons: jsonb('completed_lessons'), // array of lesson IDs
  startedAt: timestamp('started_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at'),
}, (table) => ({
  uniqueEnrollment: unique().on(table.moduleId, table.userId),
}));

export const skillAssessments = pgTable('skill_assessments', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  skill: varchar('skill', { length: 255 }).notNull(),
  score: decimal('score', { precision: 5, scale: 2 }).notNull(),
  assessment: jsonb('assessment'), // questions and answers
  feedback: text('feedback'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const certifications = pgTable('certifications', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  requirements: jsonb('requirements'), // what's needed to earn it
  badgeUrl: text('badge_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const earnedCertifications = pgTable('earned_certifications', {
  id: serial('id').primaryKey(),
  certificationId: integer('certification_id').notNull().references(() => certifications.id, { onDelete: 'cascade' }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  verificationCode: varchar('verification_code', { length: 100 }).notNull().unique(),
  earnedAt: timestamp('earned_at').defaultNow().notNull(),
});

// ============= COMMUNITY & ADMIN MODELS =============

export const communityPosts = pgTable('community_posts', {
  id: serial('id').primaryKey(),
  authorId: integer('author_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  content: text('content').notNull(),
  category: postCategoryEnum('category').default('general'),
  likes: integer('likes').default(0),
  replies: integer('replies').default(0),
  isPinned: boolean('is_pinned').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const postLikes = pgTable('post_likes', {
  id: serial('id').primaryKey(),
  postId: integer('post_id').notNull().references(() => communityPosts.id, { onDelete: 'cascade' }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  uniqueLike: unique().on(table.postId, table.userId),
}));

export const postReplies = pgTable('post_replies', {
  id: serial('id').primaryKey(),
  postId: integer('post_id').notNull().references(() => communityPosts.id, { onDelete: 'cascade' }),
  authorId: integer('author_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const feedback = pgTable('feedback', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  type: varchar('type', { length: 50 }).notNull(), // 'bug', 'feature', 'improvement'
  subject: varchar('subject', { length: 255 }).notNull(),
  description: text('description').notNull(),
  status: varchar('status', { length: 50 }).default('open'), // 'open', 'in_progress', 'resolved', 'closed'
  priority: varchar('priority', { length: 20 }).default('medium'),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const siteThemes = pgTable('site_themes', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  colors: jsonb('colors').notNull(), // color scheme
  fonts: jsonb('fonts'),
  isActive: boolean('is_active').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const siteContents = pgTable('site_contents', {
  id: serial('id').primaryKey(),
  key: varchar('key', { length: 100 }).notNull().unique(),
  title: varchar('title', { length: 255 }),
  content: text('content').notNull(),
  language: languageEnum('language').default('en'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const customCode = pgTable('custom_code', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  type: varchar('type', { length: 20 }).notNull(), // 'css', 'js', 'html'
  code: text('code').notNull(),
  isActive: boolean('is_active').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ============= ZOD SCHEMAS =============

// Users
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// OAuth Accounts
export const insertOAuthAccountSchema = createInsertSchema(oauthAccounts).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertOAuthAccount = z.infer<typeof insertOAuthAccountSchema>;
export type OAuthAccount = typeof oauthAccounts.$inferSelect;

// Organizations
export const insertOrganizationSchema = createInsertSchema(organizations).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;
export type Organization = typeof organizations.$inferSelect;

// Subscriptions
export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type Subscription = typeof subscriptions.$inferSelect;

// Token Transactions
export const insertTokenTransactionSchema = createInsertSchema(tokenTransactions).omit({ id: true, createdAt: true });
export type InsertTokenTransaction = z.infer<typeof insertTokenTransactionSchema>;
export type TokenTransaction = typeof tokenTransactions.$inferSelect;

// Quizzes
export const insertQuizSchema = createInsertSchema(quizzes).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type Quiz = typeof quizzes.$inferSelect;

// Quiz Questions
export const insertQuizQuestionSchema = createInsertSchema(quizQuestions).omit({ id: true, createdAt: true });
export type InsertQuizQuestion = z.infer<typeof insertQuizQuestionSchema>;
export type QuizQuestion = typeof quizQuestions.$inferSelect;

// Quiz Attempts
export const insertQuizAttemptSchema = createInsertSchema(quizAttempts).omit({ id: true, createdAt: true });
export type InsertQuizAttempt = z.infer<typeof insertQuizAttemptSchema>;
export type QuizAttempt = typeof quizAttempts.$inferSelect;

// Assessments
export const insertAssessmentSchema = createInsertSchema(assessments).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
export type Assessment = typeof assessments.$inferSelect;

// Assessment Submissions
export const insertAssessmentSubmissionSchema = createInsertSchema(assessmentSubmissions).omit({ id: true, submittedAt: true });
export type InsertAssessmentSubmission = z.infer<typeof insertAssessmentSubmissionSchema>;
export type AssessmentSubmission = typeof assessmentSubmissions.$inferSelect;

// Rubrics
export const insertRubricSchema = createInsertSchema(rubrics).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertRubric = z.infer<typeof insertRubricSchema>;
export type Rubric = typeof rubrics.$inferSelect;

// Parent Letters
export const insertParentLetterSchema = createInsertSchema(parentLetters).omit({ id: true, createdAt: true });
export type InsertParentLetter = z.infer<typeof insertParentLetterSchema>;
export type ParentLetter = typeof parentLetters.$inferSelect;

// Parent Communications
export const insertParentCommunicationSchema = createInsertSchema(parentCommunications).omit({ id: true, sentAt: true });
export type InsertParentCommunication = z.infer<typeof insertParentCommunicationSchema>;
export type ParentCommunication = typeof parentCommunications.$inferSelect;

// Chat Messages
export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({ id: true, createdAt: true });
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

// Notifications
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true });
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// Progress Trackers
export const insertProgressTrackerSchema = createInsertSchema(progressTrackers).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertProgressTracker = z.infer<typeof insertProgressTrackerSchema>;
export type ProgressTracker = typeof progressTrackers.$inferSelect;

// Grade Calculations
export const insertGradeCalculationSchema = createInsertSchema(gradeCalculations).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertGradeCalculation = z.infer<typeof insertGradeCalculationSchema>;
export type GradeCalculation = typeof gradeCalculations.$inferSelect;

// Resource Library
export const insertResourceSchema = createInsertSchema(resourceLibrary).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertResource = z.infer<typeof insertResourceSchema>;
export type Resource = typeof resourceLibrary.$inferSelect;

// Prompt Collections
export const insertPromptCollectionSchema = createInsertSchema(promptCollections).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPromptCollection = z.infer<typeof insertPromptCollectionSchema>;
export type PromptCollection = typeof promptCollections.$inferSelect;

// Research Assistants
export const insertResearchAssistantSchema = createInsertSchema(researchAssistants).omit({ id: true, createdAt: true });
export type InsertResearchAssistant = z.infer<typeof insertResearchAssistantSchema>;
export type ResearchAssistant = typeof researchAssistants.$inferSelect;

// Citations
export const insertCitationSchema = createInsertSchema(citations).omit({ id: true, createdAt: true });
export type InsertCitation = z.infer<typeof insertCitationSchema>;
export type Citation = typeof citations.$inferSelect;

// Fact Checks
export const insertFactCheckSchema = createInsertSchema(factChecks).omit({ id: true, createdAt: true });
export type InsertFactCheck = z.infer<typeof insertFactCheckSchema>;
export type FactCheck = typeof factChecks.$inferSelect;

// Training Modules
export const insertTrainingModuleSchema = createInsertSchema(trainingModules).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTrainingModule = z.infer<typeof insertTrainingModuleSchema>;
export type TrainingModule = typeof trainingModules.$inferSelect;

// Module Enrollments
export const insertModuleEnrollmentSchema = createInsertSchema(moduleEnrollments).omit({ id: true, startedAt: true });
export type InsertModuleEnrollment = z.infer<typeof insertModuleEnrollmentSchema>;
export type ModuleEnrollment = typeof moduleEnrollments.$inferSelect;

// Skill Assessments
export const insertSkillAssessmentSchema = createInsertSchema(skillAssessments).omit({ id: true, createdAt: true });
export type InsertSkillAssessment = z.infer<typeof insertSkillAssessmentSchema>;
export type SkillAssessment = typeof skillAssessments.$inferSelect;

// Certifications
export const insertCertificationSchema = createInsertSchema(certifications).omit({ id: true, createdAt: true });
export type InsertCertification = z.infer<typeof insertCertificationSchema>;
export type Certification = typeof certifications.$inferSelect;

// Earned Certifications
export const insertEarnedCertificationSchema = createInsertSchema(earnedCertifications).omit({ id: true, earnedAt: true });
export type InsertEarnedCertification = z.infer<typeof insertEarnedCertificationSchema>;
export type EarnedCertification = typeof earnedCertifications.$inferSelect;

// Community Posts
export const insertCommunityPostSchema = createInsertSchema(communityPosts).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCommunityPost = z.infer<typeof insertCommunityPostSchema>;
export type CommunityPost = typeof communityPosts.$inferSelect;

// Post Likes
export const insertPostLikeSchema = createInsertSchema(postLikes).omit({ id: true, createdAt: true });
export type InsertPostLike = z.infer<typeof insertPostLikeSchema>;
export type PostLike = typeof postLikes.$inferSelect;

// Post Replies
export const insertPostReplySchema = createInsertSchema(postReplies).omit({ id: true, createdAt: true });
export type InsertPostReply = z.infer<typeof insertPostReplySchema>;
export type PostReply = typeof postReplies.$inferSelect;

// Feedback
export const insertFeedbackSchema = createInsertSchema(feedback).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;
export type Feedback = typeof feedback.$inferSelect;

// Site Themes
export const insertSiteThemeSchema = createInsertSchema(siteThemes).omit({ id: true, createdAt: true });
export type InsertSiteTheme = z.infer<typeof insertSiteThemeSchema>;
export type SiteTheme = typeof siteThemes.$inferSelect;

// Site Contents
export const insertSiteContentSchema = createInsertSchema(siteContents).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSiteContent = z.infer<typeof insertSiteContentSchema>;
export type SiteContent = typeof siteContents.$inferSelect;

// Custom Code
export const insertCustomCodeSchema = createInsertSchema(customCode).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCustomCode = z.infer<typeof insertCustomCodeSchema>;
export type CustomCode = typeof customCode.$inferSelect;
