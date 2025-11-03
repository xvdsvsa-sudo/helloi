import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import { quizApi } from '@/lib/api';

export default function QuizCreate() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [saving, setSaving] = useState(false);
  const [quiz, setQuiz] = useState({
    title: '',
    description: '',
    subject: '',
    grade: '',
    difficulty: 'medium',
    timeLimit: 30,
    passingScore: 70,
  });
  const [questions, setQuestions] = useState([{
    questionText: '',
    questionType: 'multiple_choice',
    options: ['', '', '', ''],
    correctAnswer: '',
    points: 1,
  }]);

  const addQuestion = () => {
    setQuestions([...questions, {
      questionText: '',
      questionType: 'multiple_choice',
      options: ['', '', '', ''],
      correctAnswer: '',
      points: 1,
    }]);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };
    setQuestions(updated);
  };

  const updateOption = (qIndex: number, oIndex: number, value: string) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex] = value;
    setQuestions(updated);
  };

  const handleSave = async () => {
    if (!quiz.title) {
      toast({ title: 'Error', description: 'Please enter a quiz title', variant: 'destructive' });
      return;
    }
    try {
      setSaving(true);
      await quizApi.create({ ...quiz, questions });
      toast({ title: 'Success', description: 'Quiz created successfully' });
      setLocation('/quizzes');
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation('/quizzes')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-3xl font-bold">Create Quiz</h1>
        </div>

        <Card>
          <CardHeader><CardTitle>Quiz Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Title *</Label>
                <Input value={quiz.title} onChange={(e) => setQuiz({ ...quiz, title: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input value={quiz.subject} onChange={(e) => setQuiz({ ...quiz, subject: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Grade</Label>
                <Input value={quiz.grade} onChange={(e) => setQuiz({ ...quiz, grade: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Difficulty</Label>
                <Select value={quiz.difficulty} onValueChange={(v) => setQuiz({ ...quiz, difficulty: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Time Limit (minutes)</Label>
                <Input type="number" value={quiz.timeLimit} onChange={(e) => setQuiz({ ...quiz, timeLimit: parseInt(e.target.value) })} />
              </div>
              <div className="space-y-2">
                <Label>Passing Score (%)</Label>
                <Input type="number" value={quiz.passingScore} onChange={(e) => setQuiz({ ...quiz, passingScore: parseInt(e.target.value) })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={quiz.description} onChange={(e) => setQuiz({ ...quiz, description: e.target.value })} rows={3} />
            </div>
          </CardContent>
        </Card>

        {questions.map((q, qIdx) => (
          <Card key={qIdx}>
            <CardHeader>
              <div className="flex justify-between">
                <CardTitle>Question {qIdx + 1}</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => removeQuestion(qIdx)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Question Text *</Label>
                <Textarea value={q.questionText} onChange={(e) => updateQuestion(qIdx, 'questionText', e.target.value)} rows={2} />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={q.questionType} onValueChange={(v) => updateQuestion(qIdx, 'questionType', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                      <SelectItem value="true_false">True/False</SelectItem>
                      <SelectItem value="short_answer">Short Answer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Points</Label>
                  <Input type="number" value={q.points} onChange={(e) => updateQuestion(qIdx, 'points', parseInt(e.target.value))} />
                </div>
              </div>
              {q.questionType === 'multiple_choice' && (
                <div className="space-y-2">
                  <Label>Options</Label>
                  {q.options.map((opt, oIdx) => (
                    <Input key={oIdx} placeholder={`Option ${oIdx + 1}`} value={opt} onChange={(e) => updateOption(qIdx, oIdx, e.target.value)} />
                  ))}
                </div>
              )}
              <div className="space-y-2">
                <Label>Correct Answer *</Label>
                <Input value={q.correctAnswer} onChange={(e) => updateQuestion(qIdx, 'correctAnswer', e.target.value)} />
              </div>
            </CardContent>
          </Card>
        ))}

        <Button onClick={addQuestion} variant="outline" className="w-full"><Plus className="h-4 w-4 mr-2" />Add Question</Button>

        <div className="flex gap-2">
          <Button onClick={handleSave} disabled={saving} className="flex-1">{saving ? 'Saving...' : 'Save Quiz'}</Button>
          <Button variant="outline" onClick={() => setLocation('/quizzes')}>Cancel</Button>
        </div>
      </div>
    </Layout>
  );
}
