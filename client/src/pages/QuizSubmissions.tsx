import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useLocation, useRoute } from 'wouter';
import { ArrowLeft, CheckCircle, XCircle, Clock } from 'lucide-react';
import { quizApi } from '@/lib/api';

export default function QuizSubmissions() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [, params] = useRoute('/quizzes/:id/submissions');
  const quizId = params?.id ? parseInt(params.id) : null;
  const [quiz, setQuiz] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (quizId) loadData();
  }, [quizId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [quizData, submissionsData] = await Promise.all([
        quizApi.getById(quizId!),
        quizApi.getSubmissions(quizId!),
      ]);
      setQuiz(quizData.quiz);
      setSubmissions(submissionsData.submissions || []);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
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
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation(`/quizzes/${quizId}`)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{quiz?.title}</h1>
            <p className="text-muted-foreground">Submissions</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader><CardTitle className="text-sm">Total Submissions</CardTitle></CardHeader>
            <CardContent><div className="text-2xl font-bold">{submissions.length}</div></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Average Score</CardTitle></CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {submissions.length > 0 ? (submissions.reduce((acc, s) => acc + (s.score || 0), 0) / submissions.length).toFixed(1) : 0}%
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Pass Rate</CardTitle></CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {submissions.length > 0 ? ((submissions.filter(s => s.score >= (quiz?.passingScore || 70)).length / submissions.length) * 100).toFixed(0) : 0}%
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle>All Submissions</CardTitle></CardHeader>
          <CardContent>
            {submissions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No submissions yet</div>
            ) : (
              <div className="space-y-3">
                {submissions.map((sub) => (
                  <div key={sub.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-semibold">{sub.studentName || 'Student'}</p>
                      <p className="text-sm text-muted-foreground">{new Date(sub.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      {sub.score !== null ? (
                        <>
                          <div className="text-right">
                            <p className="text-2xl font-bold">{sub.score.toFixed(1)}%</p>
                            <Badge className={sub.score >= (quiz?.passingScore || 70) ? 'bg-green-500' : 'bg-red-500'}>
                              {sub.score >= (quiz?.passingScore || 70) ? <CheckCircle className="h-3 w-3 mr-1" /> : <XCircle className="h-3 w-3 mr-1" />}
                              {sub.score >= (quiz?.passingScore || 70) ? 'Passed' : 'Failed'}
                            </Badge>
                          </div>
                          <Button size="sm" onClick={() => setLocation(`/quizzes/${quizId}/grade/${sub.id}`)}>Review</Button>
                        </>
                      ) : (
                        <>
                          <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>
                          <Button size="sm" onClick={() => setLocation(`/quizzes/${quizId}/grade/${sub.id}`)}>Grade</Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
