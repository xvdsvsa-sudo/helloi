import { useState, useEffect, useRef } from 'react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { quizApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useLocation, useRoute } from 'wouter';
import { ArrowLeft, Clock, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function QuizAttempt() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [, params] = useRoute('/quizzes/:id/attempt');
  const quizId = params?.id ? parseInt(params.id) : null;

  const [quiz, setQuiz] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [showTimeWarning, setShowTimeWarning] = useState(false);
  const autoSaveIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (quizId) {
      loadQuiz();
    }
  }, [quizId]);

  useEffect(() => {
    if (quiz?.timeLimit && !result && timeLeft === null) {
      setTimeLeft(quiz.timeLimit * 60); // Convert to seconds
    }
  }, [quiz]);

  // Timer effect
  useEffect(() => {
    if (timeLeft !== null && timeLeft > 0 && !result) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev === null) return null;
          const newTime = prev - 1;
          
          // Show warning at 5 minutes
          if (newTime === 300 && !showTimeWarning) {
            setShowTimeWarning(true);
            toast({
              title: 'Time Warning',
              description: 'You have 5 minutes remaining',
              variant: 'destructive',
            });
          }
          
          // Auto-submit when time is up
          if (newTime <= 0) {
            handleSubmit();
            return 0;
          }
          return newTime;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [timeLeft, result, showTimeWarning]);

  // Auto-save answers every 30 seconds
  useEffect(() => {
    autoSaveIntervalRef.current = setInterval(() => {
      if (Object.keys(answers).length > 0 && !result) {
        // Auto-save logic can be added here
        console.log('Auto-saving answers...');
      }
    }, 30000);

    return () => {
      if (autoSaveIntervalRef.current) {
        clearInterval(autoSaveIntervalRef.current);
      }
    };
  }, [answers, result]);

  const loadQuiz = async () => {
    try {
      setLoading(true);
      const data: any = await quizApi.getById(quizId!);
      setQuiz(data.quiz);
      setQuestions(data.questions || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load quiz',
        variant: 'destructive',
      });
      setLocation('/quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const data: any = await quizApi.submit(quizId!, answers);
      setResult(data);
      toast({
        title: 'Quiz Submitted',
        description: `You scored ${data.score.toFixed(1)}%`,
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit quiz',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
      setShowSubmitDialog(false);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    const answeredCount = Object.keys(answers).length;
    return (answeredCount / questions.length) * 100;
  };

  const currentQuestion = questions[currentQuestionIndex];
  const isAnswered = answers[currentQuestion?.id] !== undefined && answers[currentQuestion?.id] !== '';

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

  // Result view
  if (result) {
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
              <p className="text-muted-foreground">Quiz Results</p>
            </div>
          </div>

          {/* Result Summary */}
          <Card className={`border-2 ${result.score >= (quiz.passingScore || 70) ? 'border-green-500' : 'border-red-500'}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                {result.score >= (quiz.passingScore || 70) ? (
                  <>
                    <CheckCircle2 className="h-8 w-8 text-green-500" />
                    Congratulations! You Passed!
                  </>
                ) : (
                  <>
                    <XCircle className="h-8 w-8 text-red-500" />
                    Quiz Not Passed
                  </>
                )}
              </CardTitle>
              <CardDescription className="text-lg">
                You scored {result.score.toFixed(1)}% ({result.earnedPoints} / {result.totalPoints} points)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Score</span>
                    <span className="text-sm font-medium">{result.score.toFixed(1)}%</span>
                  </div>
                  <Progress value={result.score} className="h-2" />
                </div>
                {quiz.passingScore && (
                  <div className="text-sm text-muted-foreground">
                    Passing score: {quiz.passingScore}%
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Detailed Results */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Review Your Answers</h2>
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
                      <p className={`mt-1 ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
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
            <Button onClick={() => setLocation(`/quizzes/${quizId}/review`)}>
              View Full Review
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  // Quiz attempt view
  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header with Timer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation('/quizzes')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold">{quiz.title}</h1>
              <p className="text-muted-foreground">{quiz.description}</p>
            </div>
          </div>
          
          {timeLeft !== null && (
            <div className={`flex items-center gap-2 text-2xl font-bold p-4 rounded-lg ${
              timeLeft < 300 ? 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-200' : 'bg-muted'
            }`}>
              <Clock className="h-6 w-6" />
              <span>{formatTime(timeLeft)}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Progress */}
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span>{Object.keys(answers).length} of {questions.length} answered</span>
                  </div>
                  <Progress value={getProgressPercentage()} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Current Question */}
            {currentQuestion && (
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl">
                        Question {currentQuestionIndex + 1} of {questions.length}
                      </CardTitle>
                      <CardDescription className="mt-2 text-base">
                        {currentQuestion.questionText}
                      </CardDescription>
                    </div>
                    {isAnswered && (
                      <Badge className="bg-green-500">Answered</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {currentQuestion.questionType === 'multiple_choice' && currentQuestion.options && (
                    <RadioGroup
                      value={answers[currentQuestion.id] || ''}
                      onValueChange={(value) =>
                        setAnswers({ ...answers, [currentQuestion.id]: value })
                      }
                    >
                      {currentQuestion.options.map((option: string, optIndex: number) => (
                        <div key={optIndex} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted cursor-pointer">
                          <RadioGroupItem value={option} id={`q${currentQuestion.id}-${optIndex}`} />
                          <Label htmlFor={`q${currentQuestion.id}-${optIndex}`} className="cursor-pointer flex-1">
                            {option}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}

                  {currentQuestion.questionType === 'true_false' && (
                    <RadioGroup
                      value={answers[currentQuestion.id] || ''}
                      onValueChange={(value) =>
                        setAnswers({ ...answers, [currentQuestion.id]: value })
                      }
                    >
                      <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted cursor-pointer">
                        <RadioGroupItem value="true" id={`q${currentQuestion.id}-true`} />
                        <Label htmlFor={`q${currentQuestion.id}-true`} className="cursor-pointer flex-1">
                          True
                        </Label>
                      </div>
                      <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted cursor-pointer">
                        <RadioGroupItem value="false" id={`q${currentQuestion.id}-false`} />
                        <Label htmlFor={`q${currentQuestion.id}-false`} className="cursor-pointer flex-1">
                          False
                        </Label>
                      </div>
                    </RadioGroup>
                  )}

                  {currentQuestion.questionType === 'short_answer' && (
                    <Textarea
                      placeholder="Type your answer here..."
                      value={answers[currentQuestion.id] || ''}
                      onChange={(e) =>
                        setAnswers({ ...answers, [currentQuestion.id]: e.target.value })
                      }
                      rows={4}
                      className="resize-none"
                    />
                  )}

                  {currentQuestion.questionType === 'essay' && (
                    <Textarea
                      placeholder="Write your essay answer here..."
                      value={answers[currentQuestion.id] || ''}
                      onChange={(e) =>
                        setAnswers({ ...answers, [currentQuestion.id]: e.target.value })
                      }
                      rows={6}
                      className="resize-none"
                    />
                  )}
                </CardContent>
              </Card>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between gap-2">
              <Button
                variant="outline"
                onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                disabled={currentQuestionIndex === 0}
              >
                Previous
              </Button>
              
              <Button
                onClick={() => setCurrentQuestionIndex(Math.min(questions.length - 1, currentQuestionIndex + 1))}
                disabled={currentQuestionIndex === questions.length - 1}
              >
                Next
              </Button>

              <Button
                onClick={() => setShowSubmitDialog(true)}
                className="ml-auto"
              >
                Submit Quiz
              </Button>
            </div>
          </div>

          {/* Sidebar - Question Navigator */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 lg:grid-cols-5 gap-2">
                  {questions.map((q, index) => (
                    <button
                      key={q.id}
                      onClick={() => setCurrentQuestionIndex(index)}
                      className={`aspect-square rounded-lg font-semibold text-sm transition-colors ${
                        index === currentQuestionIndex
                          ? 'bg-primary text-primary-foreground'
                          : answers[q.id]
                          ? 'bg-green-500 text-white'
                          : 'bg-muted hover:bg-muted/80'
                      }`}
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-green-500"></div>
                    <span>Answered</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-muted"></div>
                    <span>Not Answered</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Submit Dialog */}
        <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Submit Quiz?</AlertDialogTitle>
              <AlertDialogDescription>
                <div className="space-y-2">
                  <p>You have answered {Object.keys(answers).length} out of {questions.length} questions.</p>
                  <p>Once submitted, you cannot change your answers.</p>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex justify-end gap-2">
              <AlertDialogCancel>Continue</AlertDialogCancel>
              <AlertDialogAction onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit'}
              </AlertDialogAction>
            </div>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Layout>
  );
}
