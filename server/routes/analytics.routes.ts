import { Router, Request, Response } from 'express';
import { db } from '../db';
import { quizAttempts, assessmentSubmissions, users, quizzes } from '@shared/schema';
import { requireAuth, requireTeacher } from '../auth';
import { eq, and, gte, sql } from 'drizzle-orm';

const router = Router();

// Get student analytics
router.get('/student/:id?', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const studentId = req.params.id ? parseInt(req.params.id) : user.id;

    // Verify permission
    if (user.role === 'student' && studentId !== user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Get quiz attempts
    const attempts = await db
      .select()
      .from(quizAttempts)
      .where(eq(quizAttempts.studentId, studentId));

    // Get assessment submissions
    const submissions = await db
      .select()
      .from(assessmentSubmissions)
      .where(eq(assessmentSubmissions.studentId, studentId));

    // Calculate statistics
    const totalQuizzes = attempts.length;
    const completedQuizzes = attempts.filter(a => a.status === 'completed').length;
    const averageScore = attempts.length > 0
      ? attempts.reduce((sum, a) => sum + (parseFloat(a.score || '0')), 0) / attempts.length
      : 0;

    const totalAssessments = submissions.length;
    const gradedAssessments = submissions.filter(s => s.score !== null).length;
    const averageAssessmentScore = gradedAssessments > 0
      ? submissions
          .filter(s => s.score !== null)
          .reduce((sum, s) => sum + parseFloat(s.score || '0'), 0) / gradedAssessments
      : 0;

    // Recent activity
    const recentAttempts = attempts
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);

    res.json({
      analytics: {
        quizzes: {
          total: totalQuizzes,
          completed: completedQuizzes,
          averageScore: Math.round(averageScore * 100) / 100,
        },
        assessments: {
          total: totalAssessments,
          graded: gradedAssessments,
          averageScore: Math.round(averageAssessmentScore * 100) / 100,
        },
        recentActivity: recentAttempts,
      },
    });
  } catch (error) {
    console.error('Error fetching student analytics:', error);
    res.status(500).json({ message: 'Failed to fetch analytics' });
  }
});

// Get teacher analytics
router.get('/teacher', requireTeacher, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;

    // Get teacher's quizzes
    const teacherQuizzes = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.teacherId, user.id));

    const quizIds = teacherQuizzes.map(q => q.id);

    // Get all attempts for teacher's quizzes
    let allAttempts: any[] = [];
    if (quizIds.length > 0) {
      allAttempts = await db
        .select()
        .from(quizAttempts)
        .where(sql`${quizAttempts.quizId} IN ${quizIds}`);
    }

    // Calculate statistics
    const totalQuizzes = teacherQuizzes.length;
    const publishedQuizzes = teacherQuizzes.filter(q => q.status === 'published').length;
    const totalAttempts = allAttempts.length;
    const completedAttempts = allAttempts.filter(a => a.status === 'completed').length;
    const averageScore = completedAttempts > 0
      ? allAttempts
          .filter(a => a.status === 'completed')
          .reduce((sum, a) => sum + parseFloat(a.score || '0'), 0) / completedAttempts
      : 0;

    // Get unique students
    const uniqueStudents = new Set(allAttempts.map(a => a.studentId)).size;

    // Quiz performance
    const quizPerformance = teacherQuizzes.map(quiz => {
      const quizAttempts = allAttempts.filter(a => a.quizId === quiz.id);
      const avgScore = quizAttempts.length > 0
        ? quizAttempts.reduce((sum, a) => sum + parseFloat(a.score || '0'), 0) / quizAttempts.length
        : 0;

      return {
        quizId: quiz.id,
        title: quiz.title,
        attempts: quizAttempts.length,
        averageScore: Math.round(avgScore * 100) / 100,
      };
    });

    res.json({
      analytics: {
        quizzes: {
          total: totalQuizzes,
          published: publishedQuizzes,
          draft: totalQuizzes - publishedQuizzes,
        },
        students: {
          unique: uniqueStudents,
          totalAttempts,
          completedAttempts,
        },
        performance: {
          averageScore: Math.round(averageScore * 100) / 100,
          quizPerformance,
        },
      },
    });
  } catch (error) {
    console.error('Error fetching teacher analytics:', error);
    res.status(500).json({ message: 'Failed to fetch analytics' });
  }
});

// Get class/subject analytics
router.get('/class', requireTeacher, async (req: Request, res: Response) => {
  try {
    const { subject, grade } = req.query;
    const user = req.user as any;

    let classQuizzes;
    if (subject) {
      classQuizzes = await db
        .select()
        .from(quizzes)
        .where(and(eq(quizzes.teacherId, user.id), eq(quizzes.subject, subject as string)));
    } else {
      classQuizzes = await db
        .select()
        .from(quizzes)
        .where(eq(quizzes.teacherId, user.id));
    }
    const quizIds = classQuizzes.map(q => q.id);

    let attempts: any[] = [];
    if (quizIds.length > 0) {
      attempts = await db
        .select()
        .from(quizAttempts)
        .where(sql`${quizAttempts.quizId} IN ${quizIds}`);
    }

    // Group by student
    const studentPerformance = new Map();
    attempts.forEach(attempt => {
      if (!studentPerformance.has(attempt.studentId)) {
        studentPerformance.set(attempt.studentId, {
          studentId: attempt.studentId,
          attempts: 0,
          totalScore: 0,
        });
      }
      const student = studentPerformance.get(attempt.studentId);
      student.attempts++;
      student.totalScore += parseFloat(attempt.score || '0');
    });

    const performanceData = Array.from(studentPerformance.values()).map(s => ({
      ...s,
      averageScore: s.attempts > 0 ? Math.round((s.totalScore / s.attempts) * 100) / 100 : 0,
    }));

    res.json({
      analytics: {
        subject: subject || 'All',
        totalQuizzes: classQuizzes.length,
        totalAttempts: attempts.length,
        studentPerformance: performanceData,
      },
    });
  } catch (error) {
    console.error('Error fetching class analytics:', error);
    res.status(500).json({ message: 'Failed to fetch analytics' });
  }
});

export default router;
