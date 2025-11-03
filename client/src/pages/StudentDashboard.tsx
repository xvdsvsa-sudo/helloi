import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Target, Trophy, TrendingUp, Clock, CheckCircle2, Sparkles, Bell, Calendar, Award, Brain, FileText, BarChart3, Zap } from "lucide-react";
import { quizApi, analyticsApi } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';

export default function StudentDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [analytics, setAnalytics] = useState<any>(null);
  const [recentQuizzes, setRecentQuizzes] = useState<any[]>([]);
  const [upcomingQuizzes, setUpcomingQuizzes] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiTokens, setAiTokens] = useState({ used: 2300, total: 5000 });
  const [overallProgress, setOverallProgress] = useState(68);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [analyticsData, quizzesData]: any = await Promise.all([
        analyticsApi.getStudent(),
        quizApi.getAll(),
      ]);
      setAnalytics(analyticsData.analytics);
      const quizzes = quizzesData.quizzes || [];
      setRecentQuizzes(quizzes.slice(0, 3));
      setUpcomingQuizzes(quizzes.filter((q: any) => !q.completed).slice(0, 3));
      
      // Mock notifications - replace with API call
      setNotifications([
        { id: 1, type: 'grade', message: 'New grade posted for Math Quiz', time: '2 hours ago' },
        { id: 2, type: 'quiz', message: 'New quiz available: Science Chapter 5', time: '5 hours ago' },
        { id: 3, type: 'message', message: 'Message from Mr. Smith', time: '1 day ago' },
      ]);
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
        {/* Welcome Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Welcome back, {user?.fullName || user?.username}! 👋</h1>
            <p className="text-muted-foreground">Here's your learning progress and upcoming tasks.</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="h-3 w-3" />
              AI Tokens: {aiTokens.used}/{aiTokens.total}
            </Badge>
          </div>
        </div>

        {/* Overall Progress */}
        <Card className="bg-gradient-to-r from-primary/10 to-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              Overall Learning Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Progress to Goals</span>
                <span className="text-muted-foreground">{overallProgress}%</span>
              </div>
              <Progress value={overallProgress} className="h-3" />
              <p className="text-xs text-muted-foreground">Keep up the great work! You're making excellent progress.</p>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Quizzes Completed</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.quizzes?.completed || 0}</div>
              <p className="text-xs text-muted-foreground">of {analytics?.quizzes?.total || 0} total</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.quizzes?.averageScore || 0}%</div>
              <p className="text-xs text-muted-foreground">Across all quizzes</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assessments</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.assessments?.graded || 0}</div>
              <p className="text-xs text-muted-foreground">graded of {analytics?.assessments?.total || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Assessment Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.assessments?.averageScore || 0}%</div>
              <p className="text-xs text-muted-foreground">Keep it up!</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation('/quizzes')}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <BookOpen className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Start Quiz</h3>
                  <p className="text-sm text-muted-foreground">Test your knowledge</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation('/ai-tools')}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-500/10 rounded-lg">
                  <Brain className="h-6 w-6 text-purple-500" />
                </div>
                <div>
                  <h3 className="font-semibold">AI Study Tools</h3>
                  <p className="text-sm text-muted-foreground">Smart learning aids</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation('/grades')}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-500/10 rounded-lg">
                  <BarChart3 className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold">View Grades</h3>
                  <p className="text-sm text-muted-foreground">Check your scores</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Upcoming Quizzes */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Upcoming Quizzes
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setLocation('/quizzes')}>View All</Button>
              </div>
            </CardHeader>
            <CardContent>
              {upcomingQuizzes.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No upcoming quizzes</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcomingQuizzes.map((quiz) => (
                    <div key={quiz.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent cursor-pointer" onClick={() => setLocation(`/quizzes/${quiz.id}`)}>
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{quiz.title}</h4>
                        <div className="flex gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs">{quiz.difficulty}</Badge>
                          {quiz.timeLimit && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {quiz.timeLimit}m
                            </span>
                          )}
                        </div>
                      </div>
                      <Button size="sm" variant="outline">Start</Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notifications Preview */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Recent Notifications
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setLocation('/notifications')}>View All</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {notifications.map((notif) => (
                  <div key={notif.id} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-accent cursor-pointer">
                    <div className="p-2 bg-primary/10 rounded-full">
                      {notif.type === 'grade' && <Award className="h-4 w-4 text-primary" />}
                      {notif.type === 'quiz' && <BookOpen className="h-4 w-4 text-primary" />}
                      {notif.type === 'message' && <Bell className="h-4 w-4 text-primary" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{notif.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">{notif.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Learning Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              AI Learning Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                <h4 className="font-semibold text-green-700 dark:text-green-400 flex items-center gap-2">
                  <Trophy className="h-4 w-4" />
                  Strengths
                </h4>
                <p className="text-sm mt-2">You excel in Mathematics and Science. Keep up the excellent work!</p>
              </div>
              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <h4 className="font-semibold text-blue-700 dark:text-blue-400 flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Areas to Improve
                </h4>
                <p className="text-sm mt-2">Focus on History topics. Consider reviewing Chapter 3-5 materials.</p>
              </div>
              <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                <h4 className="font-semibold text-purple-700 dark:text-purple-400 flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  Recommendation
                </h4>
                <p className="text-sm mt-2">Try the AI Study Planner to create a personalized revision schedule for upcoming exams.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
