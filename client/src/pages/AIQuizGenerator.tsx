import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { quizApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { ArrowLeft, Sparkles, Zap } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AIQuizGenerator() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [formData, setFormData] = useState({
    topic: '',
    difficulty: 'medium',
    questionCount: 10,
    grade: '',
    questionTypes: ['multiple_choice'],
  });

  const [generatedQuiz, setGeneratedQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleGenerate = async () => {
    if (!formData.topic.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a topic',
        variant: 'destructive',
      });
      return;
    }

    try {
      setLoading(true);
      const data: any = await quizApi.generate(formData);
      setGeneratedQuiz(data);
      toast({
        title: 'Success',
        description: 'Quiz generated successfully!',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to generate quiz',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveQuiz = async () => {
    try {
      setSaving(true);
      // Quiz is already saved from generation
      toast({
        title: 'Success',
        description: 'Quiz saved successfully!',
      });
      setLocation('/quizzes');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save quiz',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerateQuestion = async (questionIndex: number) => {
    toast({
      title: 'Info',
      description: 'Regenerating question...',
    });
    // Regenerate logic would go here
  };

  if (!user || user.role !== 'teacher') {
    return (
      <Layout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
          <p className="text-muted-foreground mb-4">
            Only teachers can use the quiz generator
          </p>
          <Button onClick={() => setLocation('/ai-tools')}>Back to AI Tools</Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation('/ai-tools')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Sparkles className="h-8 w-8 text-yellow-500" />
              AI Quiz Generator
            </h1>
            <p className="text-muted-foreground">
              Create custom quizzes powered by AI in seconds
            </p>
          </div>
        </div>

        {!generatedQuiz ? (
          // Generator Form
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Quiz Configuration</CardTitle>
                  <CardDescription>
                    Customize your quiz parameters
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Topic */}
                  <div className="space-y-2">
                    <Label htmlFor="topic">Topic *</Label>
                    <Textarea
                      id="topic"
                      placeholder="e.g., World War II, Photosynthesis, Calculus Derivatives"
                      value={formData.topic}
                      onChange={(e) =>
                        setFormData({ ...formData, topic: e.target.value })
                      }
                      rows={3}
                    />
                    <p className="text-sm text-muted-foreground">
                      Be specific for better results. You can include subtopics or specific concepts.
                    </p>
                  </div>

                  {/* Difficulty */}
                  <div className="space-y-2">
                    <Label htmlFor="difficulty">Difficulty Level</Label>
                    <Select
                      value={formData.difficulty}
                      onValueChange={(value) =>
                        setFormData({ ...formData, difficulty: value })
                      }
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

                  {/* Question Count */}
                  <div className="space-y-2">
                    <Label htmlFor="questionCount">Number of Questions</Label>
                    <Input
                      id="questionCount"
                      type="number"
                      min="1"
                      max="50"
                      value={formData.questionCount}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          questionCount: parseInt(e.target.value),
                        })
                      }
                    />
                    <p className="text-sm text-muted-foreground">
                      Recommended: 10-20 questions
                    </p>
                  </div>

                  {/* Grade Level */}
                  <div className="space-y-2">
                    <Label htmlFor="grade">Grade Level (Optional)</Label>
                    <Input
                      id="grade"
                      placeholder="e.g., 9th, 10th, College"
                      value={formData.grade}
                      onChange={(e) =>
                        setFormData({ ...formData, grade: e.target.value })
                      }
                    />
                  </div>

                  {/* Question Types */}
                  <div className="space-y-2">
                    <Label>Question Types</Label>
                    <div className="space-y-2">
                      {[
                        { value: 'multiple_choice', label: 'Multiple Choice' },
                        { value: 'true_false', label: 'True/False' },
                        { value: 'short_answer', label: 'Short Answer' },
                      ].map((type) => (
                        <div key={type.value} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={type.value}
                            checked={formData.questionTypes.includes(type.value)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormData({
                                  ...formData,
                                  questionTypes: [
                                    ...formData.questionTypes,
                                    type.value,
                                  ],
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  questionTypes: formData.questionTypes.filter(
                                    (t) => t !== type.value
                                  ),
                                });
                              }
                            }}
                            className="rounded"
                          />
                          <Label htmlFor={type.value} className="cursor-pointer">
                            {type.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Generate Button */}
                  <Button
                    onClick={handleGenerate}
                    disabled={loading}
                    className="w-full gap-2"
                    size="lg"
                  >
                    <Sparkles className="h-4 w-4" />
                    {loading ? 'Generating...' : 'Generate Quiz'}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Tips */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Zap className="h-5 w-5 text-yellow-500" />
                    Tips for Best Results
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div>
                    <p className="font-semibold mb-1">Be Specific</p>
                    <p className="text-muted-foreground">
                      Instead of "Biology", try "Photosynthesis in Plants"
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold mb-1">Include Context</p>
                    <p className="text-muted-foreground">
                      Mention the grade level or course for better alignment
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold mb-1">Mix Question Types</p>
                    <p className="text-muted-foreground">
                      Combine multiple choice with short answer for variety
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold mb-1">Optimal Length</p>
                    <p className="text-muted-foreground">
                      10-20 questions work best for most assessments
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Token Cost</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Estimated tokens:</span>
                      <Badge>{formData.questionCount * 5}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Your current balance: 2,300 tokens
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          // Generated Quiz Preview
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>Generated Quiz Preview</CardTitle>
                    <CardDescription>
                      Review and customize before saving
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setGeneratedQuiz(null)}
                    >
                      Back
                    </Button>
                    <Button onClick={handleSaveQuiz} disabled={saving}>
                      {saving ? 'Saving...' : 'Save Quiz'}
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Quiz Details */}
            <Card>
              <CardHeader>
                <CardTitle>{generatedQuiz.quiz?.title}</CardTitle>
                <CardDescription>
                  {generatedQuiz.quiz?.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Difficulty</p>
                    <Badge>{generatedQuiz.quiz?.difficulty}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Questions</p>
                    <p className="font-semibold">
                      {generatedQuiz.questions?.length || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge variant="secondary">Draft</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">AI Generated</p>
                    <Badge className="bg-yellow-500">Yes</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Questions Preview */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold">Questions Preview</h2>
              {generatedQuiz.questions?.map((question: any, index: number) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">
                          Question {index + 1}
                        </CardTitle>
                        <CardDescription className="mt-2">
                          {question.questionText}
                        </CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRegenerateQuestion(index)}
                      >
                        Regenerate
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-sm font-semibold mb-2">Type:</p>
                      <Badge>{question.questionType}</Badge>
                    </div>

                    {question.options && (
                      <div>
                        <p className="text-sm font-semibold mb-2">Options:</p>
                        <ul className="space-y-1">
                          {question.options.map((option: string, i: number) => (
                            <li key={i} className="text-sm">
                              {String.fromCharCode(65 + i)}) {option}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div>
                      <p className="text-sm font-semibold mb-2">Correct Answer:</p>
                      <p className="text-sm bg-green-50 dark:bg-green-950 p-2 rounded">
                        {question.correctAnswer}
                      </p>
                    </div>

                    {question.explanation && (
                      <div>
                        <p className="text-sm font-semibold mb-2">Explanation:</p>
                        <p className="text-sm text-muted-foreground">
                          {question.explanation}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 justify-center">
              <Button
                variant="outline"
                onClick={() => setGeneratedQuiz(null)}
              >
                Back to Generator
              </Button>
              <Button onClick={handleSaveQuiz} disabled={saving} size="lg">
                {saving ? 'Saving...' : 'Save Quiz'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
