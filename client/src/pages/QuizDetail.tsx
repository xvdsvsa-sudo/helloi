import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { quizApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useLocation, useRoute } from 'wouter';
import { ArrowLeft, Clock, Target, BookOpen, Play, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function QuizDetail() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [, params] = useRoute('/quizzes/:id');
  const quizId = params?.id ? parseInt(params.id) : null;

  const [quiz, setQuiz] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [attempts, setAttempts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (quizId) {
      loadQuiz();
    }
  }, [quizId]);

  const loadQuiz = async () => {
    try {
      setLoading(true);
      const [quizData, attemptsData] = await Promise.all([
        quizApi.getById(quizId!),
        quizApi.getAttempts(quizId!),
      ]);
      setQuiz(quizData.quiz);
      setQuestions(quizData.questions || []);
      setAttempts(attemptsData.attempts || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load quiz',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'hard':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getAttemptStatus = (attempt: any) => {
    if (!attempt.score) return 'In Progress';
    const score = parseFloat(attempt.score);
    return score >= (quiz?.passingScore || 70) ? 'Passed' : 'Failed';
  };

  const getAttemptStatusColor = (attempt: any) => {
    if (!attempt.score) return 'bg-gray-500';
    const score = parseFloat(attempt.score);
    return score >= (quiz?.passingScore || 70) ? 'bg-green-500' : 'bg-red-500';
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

  const bestAttempt = attempts.length > 0 ? attempts.reduce((best, current) => {
    const bestScore = best.score ? parseFloat(best.score) : 0;
    const currentScore = current.score ? parseFloat(current.score) : 0;
    return currentScore > bestScore ? current : best;
  }) : null;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation('/quizzes')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{quiz.title}</h1>
            <p className="text-muted-foreground">{quiz.description}</p>
          </div>
        </div>

        {/* Quiz Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Quiz Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Difficulty</p>
                <Badge className={getDifficultyColor(quiz.difficulty)}>
                  {quiz.difficulty}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <BookOpen className="h-4 w-4" />
                  Questions
                </p>
                <p className="font-semibold">{questions.length}</p>
              </div>
              {quiz.timeLimit && (
                <div>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    Time Limit
                  </p>
                  <p className="font-semibold">{quiz.timeLimit} min</p>
                </div>
              )}
              {quiz.passingScore && (
                <div>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Target className="h-4 w-4" />
                    Passing Score
                  </p>
                  <p className="font-semibold">{quiz.passingScore}%</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Subject and Grade Info */}
        {(quiz.subject || quiz.grade) && (
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap gap-4">
                {quiz.subject && (
                  <div>
                    <p className="text-sm text-muted-foreground">Subject</p>
                    <p className="font-semibold">{quiz.subject}</p>
                  </div>
                )}
                {quiz.grade && (
                  <div>
                    <p className="text-sm text-muted-foreground">Grade Level</p>
                    <p className="font-semibold">{quiz.grade}</p>
                  </div>
                )}
                {quiz.dueDate && (
                  <div>
                    <p className="text-sm text-muted-foreground">Due Date</p>
                    <p className="font-semibold">
                      {new Date(quiz.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={() => setLocation(`/quizzes/${quizId}/attempt`)}
            className="flex-1 gap-2"
            size="lg"
          >
            <Play className="h-4 w-4" />
            Start Quiz
          </Button>
          {attempts.length > 0 && (
            <Button
              variant="outline"
              onClick={() => setLocation(`/quizzes/${quizId}/review`)}
              className="flex-1 gap-2"
              size="lg"
            >
              <RotateCcw className="h-4 w-4" />
              View Attempts
            </Button>
          )}
        </div>

        {/* Performance Summary */}
        {attempts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Your Performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total Attempts</p>
                  <p className="text-2xl font-bold">{attempts.length}</p>
                </div>
                {bestAttempt && (
                  <>
                    <div>
                      <p className="text-sm text-muted-foreground">Best Score</p>
                      <p className="text-2xl font-bold">
                        {bestAttempt.score ? parseFloat(bestAttempt.score).toFixed(1) : 'N/A'}%
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      <Badge className={getAttemptStatusColor(bestAttempt)}>
                        {getAttemptStatus(bestAttempt)}
                      </Badge>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Attempts */}
        {attempts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Attempts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {attempts.slice(0, 5).map((attempt, index) => (
                  <div
                    key={attempt.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted"
                  >
                    <div>
                      <p className="font-semibold">Attempt {index + 1}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(attempt.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      {attempt.score ? (
                        <>
                          <p className="font-semibold">
                            {parseFloat(attempt.score).toFixed(1)}%
                          </p>
                          <Badge className={getAttemptStatusColor(attempt)}>
                            {getAttemptStatus(attempt)}
                          </Badge>
                        </>
                      ) : (
                        <Badge variant="secondary">In Progress</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {attempts.length > 5 && (
                <Button
                  variant="outline"
                  className="w-full mt-4"
                  onClick={() => setLocation(`/quizzes/${quizId}/review`)}
                >
                  View All Attempts
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Questions Preview */}
        <Card>
          <CardHeader>
            <CardTitle>Questions Preview</CardTitle>
            <CardDescription>
              This quiz contains {questions.length} questions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {questions.map((question, index) => (
                <div key={question.id} className="flex items-start gap-3 p-2 rounded hover:bg-muted">
                  <span className="font-semibold text-muted-foreground min-w-fit">
                    Q{index + 1}:
                  </span>
                  <div className="flex-1">
                    <p className="text-sm line-clamp-2">{question.questionText}</p>
                    <Badge variant="secondary" className="mt-1">
                      {question.questionType}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Back Button */}
        <Button
          variant="outline"
          onClick={() => setLocation('/quizzes')}
          className="w-full"
        >
          Back to Quizzes
        </Button>
      </div>
    </Layout>
  );
}
