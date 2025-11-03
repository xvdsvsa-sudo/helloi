import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { quizApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useLocation, useRoute } from 'wouter';
import { ArrowLeft, CheckCircle2, XCircle, RotateCcw, Calendar, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function QuizReview() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [, params] = useRoute('/quizzes/:id/review');
  const quizId = params?.id ? parseInt(params.id) : null;

  const [quiz, setQuiz] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [attempts, setAttempts] = useState<any[]>([]);
  const [selectedAttempt, setSelectedAttempt] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showReattemptDialog, setShowReattemptDialog] = useState(false);

  useEffect(() => {
    if (quizId) {
      loadData();
    }
  }, [quizId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [quizData, attemptsData] = await Promise.all([
        quizApi.getById(quizId!),
        quizApi.getAttempts(quizId!),
      ]);
      
      setQuiz(quizData.quiz);
      setQuestions(quizData.questions || []);
      setAttempts(attemptsData.attempts || []);
      
      // Select the latest attempt by default
      if (attemptsData.attempts && attemptsData.attempts.length > 0) {
        setSelectedAttempt(attemptsData.attempts[0]);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load quiz data',
        variant: 'destructive',
      });
      setLocation('/quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleReattempt = async () => {
    try {
      setLocation(`/quizzes/${quizId}/attempt`);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to start new attempt',
        variant: 'destructive',
      });
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (startedAt: string, completedAt: string) => {
    const start = new Date(startedAt).getTime();
    const end = new Date(completedAt).getTime();
    const durationMs = end - start;
    const minutes = Math.floor(durationMs / 60000);
    const seconds = Math.floor((durationMs % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </Layout>
    );
  }

  if (!quiz) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-4">Quiz not found</h2>
          <Button onClick={() => setLocation('/quizzes')}>Back to Quizzes</Button>
        </div>
      </Layout>
    );
  }

  if (attempts.length === 0) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation('/quizzes')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold">{quiz.title}</h1>
              <p className="text-muted-foreground">Quiz Review</p>
            </div>
          </div>

          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <h3 className="text-lg font-semibold mb-2">No Attempts Yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                You haven't attempted this quiz yet. Start your first attempt now!
              </p>
              <Button onClick={() => setLocation(`/quizzes/${quizId}/attempt`)}>
                Start Quiz
              </Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  const currentAttempt = selectedAttempt || attempts[0];
  const answers = currentAttempt?.answers || {};

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation('/quizzes')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{quiz.title}</h1>
            <p className="text-muted-foreground">Review Your Attempts</p>
          </div>
          <Button onClick={() => setShowReattemptDialog(true)} className="gap-2">
            <RotateCcw className="h-4 w-4" />
            Reattempt
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Attempts List */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Attempts ({attempts.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {attempts.map((attempt, index) => (
                  <button
                    key={attempt.id}
                    onClick={() => setSelectedAttempt(attempt)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      selectedAttempt?.id === attempt.id
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-muted/80'
                    }`}
                  >
                    <div className="font-semibold">Attempt {index + 1}</div>
                    <div className="text-sm opacity-75">
                      {attempt.score ? `${parseFloat(attempt.score).toFixed(1)}%` : 'In Progress'}
                    </div>
                    <div className="text-xs opacity-60 mt-1">
                      {formatDate(attempt.createdAt)}
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Attempt Summary */}
            {currentAttempt && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Attempt Summary</span>
                    {currentAttempt.score && (
                      <Badge className={parseFloat(currentAttempt.score) >= (quiz.passingScore || 70) ? 'bg-green-500' : 'bg-red-500'}>
                        {parseFloat(currentAttempt.score).toFixed(1)}%
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground">Status</div>
                      <div className="font-semibold capitalize">{currentAttempt.status}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Score</div>
                      <div className="font-semibold">
                        {currentAttempt.score ? `${parseFloat(currentAttempt.score).toFixed(1)}%` : 'N/A'}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Attempted
                      </div>
                      <div className="font-semibold text-sm">
                        {formatDate(currentAttempt.createdAt)}
                      </div>
                    </div>
                    {currentAttempt.startedAt && currentAttempt.completedAt && (
                      <div>
                        <div className="text-sm text-muted-foreground flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          Duration
                        </div>
                        <div className="font-semibold text-sm">
                          {formatDuration(currentAttempt.startedAt, currentAttempt.completedAt)}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Detailed Review */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold">Question Review</h2>
              {questions.map((question, index) => {
                const userAnswer = answers[question.id];
                const isCorrect =
                  userAnswer?.toLowerCase() === question.correctAnswer?.toLowerCase();

                return (
                  <Card key={question.id} className={`border-l-4 ${isCorrect ? 'border-l-green-500' : 'border-l-red-500'}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">
                            Question {index + 1}
                          </CardTitle>
                          <CardDescription className="mt-2">{question.questionText}</CardDescription>
                        </div>
                        {isCorrect ? (
                          <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 ml-4" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500 flex-shrink-0 ml-4" />
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="bg-muted p-3 rounded-lg">
                        <span className="font-semibold text-sm">Your Answer:</span>
                        <p className={`mt-1 ${isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                          {userAnswer || 'Not answered'}
                        </p>
                      </div>
                      {!isCorrect && (
                        <div className="bg-green-50 dark:bg-green-950 p-3 rounded-lg border border-green-200 dark:border-green-800">
                          <span className="font-semibold text-sm text-green-900 dark:text-green-100">Correct Answer:</span>
                          <p className="mt-1 text-green-900 dark:text-green-100">{question.correctAnswer}</p>
                        </div>
                      )}
                      {question.explanation && (
                        <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
                          <span className="font-semibold text-sm text-blue-900 dark:text-blue-100">Explanation:</span>
                          <p className="mt-1 text-blue-900 dark:text-blue-100">{question.explanation}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 justify-center">
              <Button variant="outline" onClick={() => setLocation('/quizzes')}>
                Back to Quizzes
              </Button>
              <Button onClick={() => setShowReattemptDialog(true)} className="gap-2">
                <RotateCcw className="h-4 w-4" />
                Reattempt Quiz
              </Button>
            </div>
          </div>
        </div>

        {/* Reattempt Dialog */}
        <AlertDialog open={showReattemptDialog} onOpenChange={setShowReattemptDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Start New Attempt?</AlertDialogTitle>
              <AlertDialogDescription>
                You are about to start a new attempt of this quiz. Your previous answers will not be affected.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex justify-end gap-2">
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleReattempt}>
                Start New Attempt
              </AlertDialogAction>
            </div>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Layout>
  );
}
