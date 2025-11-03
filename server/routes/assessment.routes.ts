import { Router, Request, Response } from 'express';
import { db } from '../db';
import { assessments, assessmentSubmissions, rubrics } from '@shared/schema';
import { requireAuth, requireTeacher } from '../auth';
import { eq, and, desc } from 'drizzle-orm';
import { aiService } from '../ai-service';

const router = Router();

// Get all assessments
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    let allAssessments;

    if (user.role === 'student') {
      allAssessments = await db.select().from(assessments).orderBy(desc(assessments.createdAt));
    } else {
      allAssessments = await db
        .select()
        .from(assessments)
        .where(eq(assessments.teacherId, user.id))
        .orderBy(desc(assessments.createdAt));
    }

    res.json({ assessments: allAssessments });
  } catch (error) {
    console.error('Error fetching assessments:', error);
    res.status(500).json({ message: 'Failed to fetch assessments' });
  }
});

// Get assessment by ID
router.get('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const assessmentId = parseInt(req.params.id);

    const [assessment] = await db
      .select()
      .from(assessments)
      .where(eq(assessments.id, assessmentId))
      .limit(1);

    if (!assessment) {
      return res.status(404).json({ message: 'Assessment not found' });
    }

    // Get rubric if exists
    let rubric = null;
    if (assessment.rubricId) {
      [rubric] = await db
        .select()
        .from(rubrics)
        .where(eq(rubrics.id, assessment.rubricId))
        .limit(1);
    }

    res.json({ assessment, rubric });
  } catch (error) {
    console.error('Error fetching assessment:', error);
    res.status(500).json({ message: 'Failed to fetch assessment' });
  }
});

// Create assessment
router.post('/', requireTeacher, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const { title, description, rubricId, maxScore, dueDate } = req.body;

    if (!title || !maxScore) {
      return res.status(400).json({ message: 'Title and max score are required' });
    }

    const [newAssessment] = await db
      .insert(assessments)
      .values({
        teacherId: user.id,
        title,
        description,
        rubricId: rubricId || null,
        maxScore,
        dueDate: dueDate ? new Date(dueDate) : null,
      })
      .returning();

    res.status(201).json({ assessment: newAssessment });
  } catch (error) {
    console.error('Error creating assessment:', error);
    res.status(500).json({ message: 'Failed to create assessment' });
  }
});

// Submit assessment
router.post('/:id/submit', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const assessmentId = parseInt(req.params.id);
    const { content, attachments } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }

    const [submission] = await db
      .insert(assessmentSubmissions)
      .values({
        assessmentId,
        studentId: user.id,
        content,
        attachments: attachments || null,
      })
      .returning();

    res.status(201).json({ submission });
  } catch (error) {
    console.error('Error submitting assessment:', error);
    res.status(500).json({ message: 'Failed to submit assessment' });
  }
});

// Grade submission
router.post('/submissions/:id/grade', requireTeacher, async (req: Request, res: Response) => {
  try {
    const submissionId = parseInt(req.params.id);
    const { score, feedback, rubricScores, useAI } = req.body;

    const [submission] = await db
      .select()
      .from(assessmentSubmissions)
      .where(eq(assessmentSubmissions.id, submissionId))
      .limit(1);

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    let finalScore = score;
    let finalFeedback = feedback;

    // Use AI grading if requested
    if (useAI) {
      const [assessment] = await db
        .select()
        .from(assessments)
        .where(eq(assessments.id, submission.assessmentId))
        .limit(1);

      const aiResult = await aiService.gradeWork({
        question: assessment.description || assessment.title,
        studentAnswer: submission.content || '',
        rubric: rubricScores,
      });

      finalScore = aiResult.score.toString();
      finalFeedback = aiResult.feedback;
    }

    const [gradedSubmission] = await db
      .update(assessmentSubmissions)
      .set({
        score: finalScore,
        feedback: finalFeedback,
        rubricScores: rubricScores || null,
        gradedAt: new Date(),
      })
      .where(eq(assessmentSubmissions.id, submissionId))
      .returning();

    res.json({ submission: gradedSubmission });
  } catch (error) {
    console.error('Error grading submission:', error);
    res.status(500).json({ message: 'Failed to grade submission' });
  }
});

// Get student submissions
router.get('/:id/submissions', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const assessmentId = parseInt(req.params.id);

    let submissions;
    if (user.role === 'student') {
      submissions = await db
        .select()
        .from(assessmentSubmissions)
        .where(
          and(
            eq(assessmentSubmissions.assessmentId, assessmentId),
            eq(assessmentSubmissions.studentId, user.id)
          )
        );
    } else {
      submissions = await db
        .select()
        .from(assessmentSubmissions)
        .where(eq(assessmentSubmissions.assessmentId, assessmentId));
    }

    res.json({ submissions });
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ message: 'Failed to fetch submissions' });
  }
});

export default router;
