import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, ClipboardList, MessageSquare, BarChart3, Plus, FileText, Brain, Sparkles, BookOpen } from 'lucide-react';
import { quizApi, analyticsApi } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [analytics, setAnalytics] = useState<any>(null);
  const [recentQuizzes, setRecentQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [analyticsData, quizzesData]: any = await Promise.all([
        analyticsApi.getTeacher(),
        quizApi.getAll(),
      ]);
      setAnalytics(analyticsData.analytics);
      setRecentQuizzes((quizzesData.quizzes || []).slice(0, 5));
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load dashboard data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      icon: Plus,
      title: 'Create Quiz',
      description: 'Build a new quiz manually',
      action: () => setLocation('/quizzes/create'),
      color: 'bg-blue-500/10 text-blue-700',
    },
    {
      icon: Sparkles,
      title: 'AI Quiz Generator',
      description: 'Generate quizzes with AI',
      action: () => setLocation('/ai-tools/quiz-generator'),
      color: 'bg-purple-500/10 text-purple-700',
    },
    {
      icon: Users,
      title: 'Manage Classes',
      description: 'View and manage classes',
      action: () => setLocation('/classes'),
      color: 'bg-orange-500/10 text-orange-700',
    },
    {
      icon: FileText,
      title: 'Upload Resource',
      description: 'Add learning materials',
      action: () => setLocation('/resources/upload'),
      color: 'bg-indigo-500/10 text-indigo-700',
    },
    {
      icon: ClipboardList,
      title: 'Grade Book',
      description: 'Manage student grades',
      action: () => setLocation('/gradebook'),
      color: 'bg-pink-500/10 text-pink-700',
    },
    {
      icon: MessageSquare,
      title: 'Announcements',
      description: 'Send class announcements',
      action: () => setLocation('/announcements'),
      color: 'bg-green-500/10 text-green-700',
    },
  ];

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
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {user?.fullName || user?.username}!</h1>
          <p className="text-muted-foreground">Manage your classes, quizzes, and student progress.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Quizzes</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.quizzes?.total || 0}</div>
              <p className="text-xs text-muted-foreground">
                {analytics?.quizzes?.published || 0} published
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Unique Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.students?.unique || 0}</div>
              <p className="text-xs text-muted-foreground">
                {analytics?.students?.totalAttempts || 0} total attempts
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.performance?.averageScore || 0}%</div>
              <p className="text-xs text-muted-foreground">Across all quizzes</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <ClipboardList className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.students?.completedAttempts || 0}</div>
              <p className="text-xs text-muted-foreground">Quiz completions</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and tools</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {quickActions.map((action, index) => (
                <button
                  key={index}
                  onClick={action.action}
                  className="p-4 border rounded-lg hover:bg-accent transition-colors text-left"
                >
                  <div className="flex items-start gap-3">
                    <div className={`h-10 w-10 rounded-md ${action.color} flex items-center justify-center flex-shrink-0`}>
                      <action.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">{action.title}</h3>
                      <p className="text-sm text-muted-foreground">{action.description}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Quizzes */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Your Quizzes</CardTitle>
                <CardDescription>Recently created quizzes</CardDescription>
              </div>
              <Button onClick={() => setLocation('/quizzes')}>View All</Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentQuizzes.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No quizzes created yet</p>
                <Button className="mt-4" onClick={() => setLocation('/quizzes')}>Create Your First Quiz</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentQuizzes.map((quiz) => (
                  <div
                    key={quiz.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent cursor-pointer"
                    onClick={() => setLocation(`/quizzes/${quiz.id}`)}
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold">{quiz.title}</h4>
                      <p className="text-sm text-muted-foreground">{quiz.description || 'No description'}</p>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="secondary">{quiz.difficulty}</Badge>
                        <Badge variant="outline">{quiz.status}</Badge>
                        {quiz.isAiGenerated && (
                          <Badge className="gap-1">
                            <Sparkles className="h-3 w-3" />
                            AI
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button size="sm" variant="outline">View</Button>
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
