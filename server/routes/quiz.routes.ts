import { Router, Request, Response } from 'express';
import { db } from '../db';
import { quizzes, quizQuestions, quizAttempts } from '@shared/schema';
import { requireAuth, requireTeacher } from '../auth';
import { aiService } from '../ai-service';
import { eq, and, desc } from 'drizzle-orm';


const router = Router();

// Get all quizzes (filtered by role)
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    let allQuizzes;

    if (user.role === 'student') {
      // Students see published quizzes
      allQuizzes = await db
        .select()
        .from(quizzes)
        .where(eq(quizzes.status, 'published'))
        .orderBy(desc(quizzes.createdAt));
    } else {
      // Teachers/admins see their own quizzes
      allQuizzes = await db
        .select()
        .from(quizzes)
        .where(eq(quizzes.teacherId, user.id))
        .orderBy(desc(quizzes.createdAt));
    }

    res.json({ quizzes: allQuizzes });
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    res.status(500).json({ message: 'Failed to fetch quizzes' });
  }
});

// Get quiz by ID with questions
router.get('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const quizId = parseInt(req.params.id);

    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, quizId))
      .limit(1);

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    const questions = await db
      .select()
      .from(quizQuestions)
      .where(eq(quizQuestions.quizId, quizId))
      .orderBy(quizQuestions.order);

    res.json({ quiz, questions });
  } catch (error) {
    console.error('Error fetching quiz:', error);
    res.status(500).json({ message: 'Failed to fetch quiz' });
  }
});

// Create quiz manually
router.post('/', requireTeacher, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const { title, description, subject, grade, difficulty, timeLimit, passingScore, dueDate, questions } = req.body;

    if (!title || !questions || questions.length === 0) {
      return res.status(400).json({ message: 'Title and questions are required' });
    }

    // Create quiz
    const [newQuiz] = await db
      .insert(quizzes)
      .values({
        teacherId: user.id,
        title,
        description,
        subject,
        grade,
        difficulty: difficulty || 'medium',
        timeLimit,
        passingScore: passingScore || 70,
        dueDate: dueDate ? new Date(dueDate) : null,
        status: 'draft',
      })
      .returning();

    // Create questions
    const questionPromises = questions.map((q: any, index: number) =>
      db.insert(quizQuestions).values({
        quizId: newQuiz.id,
        questionText: q.questionText,
        questionType: q.questionType,
        options: q.options || null,
        correctAnswer: q.correctAnswer,
        points: q.points || 1,
        explanation: q.explanation,
        order: index + 1,
      })
    );

    await Promise.all(questionPromises);

    res.status(201).json({ quiz: newQuiz });
  } catch (error) {
    console.error('Error creating quiz:', error);
    res.status(500).json({ message: 'Failed to create quiz' });
  }
});

// Generate quiz with AI
router.post('/generate', requireTeacher, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const { topic, difficulty, questionCount, grade, questionTypes } = req.body;

    if (!topic || !questionCount) {
      return res.status(400).json({ message: 'Topic and question count are required' });
    }

    // Generate quiz using AI
    const aiResponse = await aiService.generateQuiz({
      topic,
      difficulty: difficulty || 'medium',
      questionCount,
      grade,
      questionTypes,
    });

    console.log('AI Response received:', aiResponse);

    // The AI service now returns {questions: [...]}
    const generatedQuestions = aiResponse || [];

    if (!Array.isArray(generatedQuestions) || generatedQuestions.length === 0) {
      console.error('AI service returned no questions or invalid format:', aiResponse);
      throw new Error('AI service did not generate any valid questions');
    }

    // Create quiz
    const [newQuiz] = await db
      .insert(quizzes)
      .values({
        teacherId: user.id,
        title: `AI Generated: ${topic}`,
        description: `Auto-generated quiz on ${topic}`,
        subject: topic,
        grade,
        difficulty: difficulty || 'medium',
        status: 'draft',
        isAiGenerated: true,
        aiPrompt: JSON.stringify({ topic, difficulty, questionCount, grade, questionTypes }),
      })
      .returning();

    // Create questions with error handling
    const validQuestions = generatedQuestions
      .filter((q: any) => q && q.questionText && q.correctAnswer)
      .map((q: any, index: number) => ({
        quizId: newQuiz.id,
        questionText: q.questionText,
        questionType: q.questionType || 'multiple_choice',
        options: q.options || null,
        correctAnswer: q.correctAnswer,
        points: 1,
        explanation: q.explanation || '',
        order: index + 1,
      }));

    if (validQuestions.length === 0) {
      console.error('No valid questions found:', generatedQuestions);
      throw new Error('No valid questions could be created from AI response');
    }

    await Promise.all(validQuestions.map(q =>
      db.insert(quizQuestions).values(q)
    ));

    console.log(`Successfully created quiz ${newQuiz.id} with ${validQuestions.length} questions`);
    
    

    res.status(201).json({ quiz: newQuiz, questions: generatedQuestions });
  } catch (error) {
    console.error('Error generating quiz:', error);
    res.status(500).json({ message: 'Failed to generate quiz' });
  }
});

// Update quiz
router.put('/:id', requireTeacher, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const quizId = parseInt(req.params.id);
    const { title, description, subject, grade, difficulty, timeLimit, passingScore, dueDate, status } = req.body;

    // Verify ownership
    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(and(eq(quizzes.id, quizId), eq(quizzes.teacherId, user.id)))
      .limit(1);

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found or unauthorized' });
    }

    const [updatedQuiz] = await db
      .update(quizzes)
      .set({
        title,
        description,
        subject,
        grade,
        difficulty,
        timeLimit,
        passingScore,
        dueDate: dueDate ? new Date(dueDate) : null,
        status,
        updatedAt: new Date(),
      })
      .where(eq(quizzes.id, quizId))
      .returning();

    res.json({ quiz: updatedQuiz });
  } catch (error) {
    console.error('Error updating quiz:', error);
    res.status(500).json({ message: 'Failed to update quiz' });
  }
});

// Delete quiz
router.delete('/:id', requireTeacher, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const quizId = parseInt(req.params.id);

    // Verify ownership
    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(and(eq(quizzes.id, quizId), eq(quizzes.teacherId, user.id)))
      .limit(1);

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found or unauthorized' });
    }

    await db.delete(quizzes).where(eq(quizzes.id, quizId));

    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    console.error('Error deleting quiz:', error);
    res.status(500).json({ message: 'Failed to delete quiz' });
  }
});

// Submit quiz attempt
router.post('/:id/submit', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const quizId = parseInt(req.params.id);
    const { answers } = req.body;

    if (!answers) {
      return res.status(400).json({ message: 'Answers are required' });
    }

    // Get quiz and questions
    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, quizId))
      .limit(1);

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    const questions = await db
      .select()
      .from(quizQuestions)
      .where(eq(quizQuestions.quizId, quizId));

    // Calculate score
    let totalPoints = 0;
    let earnedPoints = 0;

    questions.forEach((q) => {
      totalPoints += q.points || 1;
      const studentAnswer = answers[q.id];
      if (studentAnswer && studentAnswer.toLowerCase() === q.correctAnswer.toLowerCase()) {
        earnedPoints += q.points || 1;
      }
    });

    const score = (earnedPoints / totalPoints) * 100;

    // Create attempt
    const [attempt] = await db
      .insert(quizAttempts)
      .values({
        quizId,
        studentId: user.id,
        status: 'completed',
        answers,
        score: score.toString(),
        completedAt: new Date(),
      })
      .returning();

    res.json({ attempt, score, earnedPoints, totalPoints });
  } catch (error) {
    console.error('Error submitting quiz:', error);
    res.status(500).json({ message: 'Failed to submit quiz' });
  }
});

// Get student's quiz attempts
router.get('/:id/attempts', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const quizId = parseInt(req.params.id);

    const attempts = await db
      .select()
      .from(quizAttempts)
      .where(and(eq(quizAttempts.quizId, quizId), eq(quizAttempts.studentId, user.id)))
      .orderBy(desc(quizAttempts.createdAt));

    res.json({ attempts });
  } catch (error) {
    console.error('Error fetching attempts:', error);
    res.status(500).json({ message: 'Failed to fetch attempts' });
  }
});

export default router;
