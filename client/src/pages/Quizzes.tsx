import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { quizApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { Plus, Clock, Target, BookOpen, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function Quizzes() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiForm, setAiForm] = useState({
    topic: '',
    difficulty: 'medium',
    questionCount: 10,
    grade: '',
  });

  useEffect(() => {
    loadQuizzes();
  }, []);

  const loadQuizzes = async () => {
    try {
      setLoading(true);
      const data: any = await quizApi.getAll();
      setQuizzes(data.quizzes || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load quizzes',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAI = async () => {
    if (!aiForm.topic) {
      toast({
        title: 'Error',
        description: 'Please enter a topic',
        variant: 'destructive',
      });
      return;
    }

    try {
      setAiGenerating(true);
      await quizApi.generate(aiForm);
      toast({
        title: 'Success',
        description: 'Quiz generated successfully!',
      });
      setShowAIDialog(false);
      setAiForm({ topic: '', difficulty: 'medium', questionCount: 10, grade: '' });
      loadQuizzes();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to generate quiz',
        variant: 'destructive',
      });
    } finally {
      setAiGenerating(false);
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-500';
      case 'draft':
        return 'bg-gray-500';
      case 'archived':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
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

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Quizzes</h1>
            <p className="text-muted-foreground">
              {user?.role === 'student'
                ? 'Take quizzes and test your knowledge'
                : 'Create and manage your quizzes'}
            </p>
          </div>

          {(user?.role === 'teacher' || user?.role === 'admin') && (
            <div className="flex gap-2">
              <Dialog open={showAIDialog} onOpenChange={setShowAIDialog}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Sparkles className="h-4 w-4" />
                    Generate with AI
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Generate Quiz with AI</DialogTitle>
                    <DialogDescription>
                      Let AI create a quiz for you based on your specifications
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="topic">Topic *</Label>
                      <Input
                        id="topic"
                        placeholder="e.g., World War II, Photosynthesis"
                        value={aiForm.topic}
                        onChange={(e) => setAiForm({ ...aiForm, topic: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="difficulty">Difficulty</Label>
                      <Select
                        value={aiForm.difficulty}
                        onValueChange={(value) => setAiForm({ ...aiForm, difficulty: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="easy">Easy</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="questionCount">Number of Questions</Label>
                      <Input
                        id="questionCount"
                        type="number"
                        min="1"
                        max="20"
                        value={aiForm.questionCount}
                        onChange={(e) =>
                          setAiForm({ ...aiForm, questionCount: parseInt(e.target.value) })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="grade">Grade Level (Optional)</Label>
                      <Input
                        id="grade"
                        placeholder="e.g., 9th, 10th"
                        value={aiForm.grade}
                        onChange={(e) => setAiForm({ ...aiForm, grade: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowAIDialog(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleGenerateAI} disabled={aiGenerating}>
                      {aiGenerating ? 'Generating...' : 'Generate Quiz'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Button onClick={() => setLocation('/quizzes/create')} className="gap-2">
                <Plus className="h-4 w-4" />
                Create Quiz
              </Button>
            </div>
          )}
        </div>

        {/* Quizzes Grid */}
        {quizzes.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No quizzes yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                {user?.role === 'student'
                  ? 'Check back later for new quizzes'
                  : 'Create your first quiz to get started'}
              </p>
              {(user?.role === 'teacher' || user?.role === 'admin') && (
                <Button onClick={() => setLocation('/quizzes/create')}>Create Quiz</Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz) => (
              <Card
                key={quiz.id}
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setLocation(`/quizzes/${quiz.id}`)}
              >
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <CardTitle className="text-lg">{quiz.title}</CardTitle>
                    {quiz.isAiGenerated && (
                      <Badge variant="secondary" className="gap-1">
                        <Sparkles className="h-3 w-3" />
                        AI
                      </Badge>
                    )}
                  </div>
                  <CardDescription className="line-clamp-2">
                    {quiz.description || 'No description'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Badge className={getDifficultyColor(quiz.difficulty)}>
                        {quiz.difficulty}
                      </Badge>
                      {user?.role !== 'student' && (
                        <Badge className={getStatusColor(quiz.status)}>{quiz.status}</Badge>
                      )}
                    </div>

                    {quiz.subject && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <BookOpen className="h-4 w-4" />
                        {quiz.subject}
                        {quiz.grade && ` • ${quiz.grade}`}
                      </div>
                    )}

                    {quiz.timeLimit && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        {quiz.timeLimit} minutes
                      </div>
                    )}

                    {quiz.passingScore && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Target className="h-4 w-4" />
                        Passing: {quiz.passingScore}%
                      </div>
                    )}

                    {quiz.dueDate && (
                      <div className="text-sm text-muted-foreground">
                        Due: {new Date(quiz.dueDate).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
