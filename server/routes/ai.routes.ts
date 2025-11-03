import { Router, Request, Response } from 'express';
import { requireAuth } from '../auth';
import { aiService } from '../ai-service';


const router = Router();

// AI Chatbot - Public endpoint (works without auth, personalized with auth)
router.post('/chat', async (req: Request, res: Response) => {
  try {
    const { message, context, conversationHistory } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    // Add user context if authenticated for personalized responses
    const userContext = req.isAuthenticated() ? {
      userId: (req.user as any)?.id,
      role: (req.user as any)?.role,
      username: (req.user as any)?.username,
    } : null;

    const response = await aiService.chat({
      message,
      context: userContext ? `${context || ''} User: ${userContext.username} (${userContext.role})` : context,
      conversationHistory,
    });

    res.json({ response });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ message: 'Failed to process chat message' });
  }
});

// Summarize content
router.post('/summarize', requireAuth, async (req: Request, res: Response) => {
  try {
    const { content, style = 'brief', language } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }

    const summary = await aiService.summarizeContent({ content, style, language });
    
    // Deduct tokens
    const user = req.user as any;
    
    
    res.json({ summary });
  } catch (error) {
    console.error('Summarization error:', error);
    res.status(500).json({ message: 'Failed to summarize content' });
  }
});

// Grade student work
router.post('/grade', requireAuth, async (req: Request, res: Response) => {
  try {
    const { question, studentAnswer, correctAnswer, rubric } = req.body;

    if (!question || !studentAnswer) {
      return res.status(400).json({ message: 'Question and student answer are required' });
    }

    const result = await aiService.gradeWork({ question, studentAnswer, correctAnswer, rubric });
    
    // Deduct tokens
    const user = req.user as any;
    
    
    res.json(result);
  } catch (error) {
    console.error('Grading error:', error);
    res.status(500).json({ message: 'Failed to grade work' });
  }
});

// Generate learning path
router.post('/learning-path', requireAuth, async (req: Request, res: Response) => {
  try {
    const { studentLevel, subject, goals, weakAreas } = req.body;

    if (!studentLevel || !subject || !goals) {
      return res.status(400).json({ message: 'Student level, subject, and goals are required' });
    }

    const learningPath = await aiService.generateLearningPath({
      studentLevel,
      subject,
      goals,
      weakAreas,
    });
    
    // Deduct tokens
    const user = req.user as any;
    

    res.json(learningPath);
  } catch (error) {
    console.error('Learning path error:', error);
    res.status(500).json({ message: 'Failed to generate learning path' });
  }
});

// Generate study schedule
router.post('/study-schedule', requireAuth, async (req: Request, res: Response) => {
  try {
    const { subjects, availableHours, deadline, preferences } = req.body;

    if (!subjects || !availableHours) {
      return res.status(400).json({ message: 'Subjects and available hours are required' });
    }

    const schedule = await aiService.generateStudySchedule({
      subjects,
      availableHours,
      deadline,
      preferences,
    });
    
    // Deduct tokens
    const user = req.user as any;
    

    res.json(schedule);
  } catch (error) {
    console.error('Study schedule error:', error);
    res.status(500).json({ message: 'Failed to generate study schedule' });
  }
});

// Generate adaptive questions
router.post('/adaptive-questions', requireAuth, async (req: Request, res: Response) => {
  try {
    const { subject, weakAreas, difficulty = 'medium', count = 5 } = req.body;

    if (!subject || !weakAreas) {
      return res.status(400).json({ message: 'Subject and weak areas are required' });
    }

    const questions = await aiService.generateAdaptiveQuestions({
      subject,
      weakAreas,
      difficulty,
      count,
    });
    
    // Deduct tokens
    const user = req.user as any;
    

    res.json(questions);
  } catch (error) {
    console.error('Adaptive questions error:', error);
    res.status(500).json({ message: 'Failed to generate adaptive questions' });
  }
});

// Predict performance
router.post('/predict-performance', requireAuth, async (req: Request, res: Response) => {
  try {
    const { studentHistory, upcomingAssessment } = req.body;

    if (!studentHistory || !upcomingAssessment) {
      return res.status(400).json({ message: 'Student history and upcoming assessment are required' });
    }

    const prediction = await aiService.predictPerformance({
      studentHistory,
      upcomingAssessment,
    });
    
    // Deduct tokens
    const user = req.user as any;
    

    res.json(prediction);
  } catch (error) {
    console.error('Performance prediction error:', error);
    res.status(500).json({ message: 'Failed to predict performance' });
  }
});

// AI Research Assistant
router.post('/research', requireAuth, async (req: Request, res: Response) => {
  try {
    const { query, topic = 'General Research', sources = [] } = req.body;

    if (!query) {
      return res.status(400).json({ message: 'Research query is required' });
    }

    const response = await aiService.researchAssistant({
      topic,
      query,
      sources,
    });
    
    // Deduct tokens
    const user = req.user as any;
    

    res.json(response);
  } catch (error) {
    console.error('Research error:', error);
    res.status(500).json({ message: 'Failed to perform research' });
  }
});

// Fact checking
router.post('/fact-check', requireAuth, async (req: Request, res: Response) => {
  try {
    const { statement } = req.body;

    if (!statement) {
      return res.status(400).json({ message: 'Statement is required' });
    }

    const response = await aiService.checkFact(statement);
    
    // Deduct tokens
    const user = req.user as any;
    

    res.json(response);
  } catch (error) {
    console.error('Fact check error:', error);
    res.status(500).json({ message: 'Failed to fact-check statement' });
  }
});

export default router;
