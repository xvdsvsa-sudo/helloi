import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart3, TrendingUp, Users, BookOpen, Target, Award, Clock, CheckCircle, AlertCircle, Calendar, Filter } from 'lucide-react';
import { analyticsApi } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';

export default function Analytics() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [analytics, setAnalytics] = useState<any>(null);
  const [classAnalytics, setClassAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (user?.role === 'teacher' || user?.role === 'admin') {
      loadAnalytics();
      loadClassAnalytics();
    }
  }, [selectedSubject]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data: any = await analyticsApi.getTeacher();
      setAnalytics(data.analytics);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load analytics',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadClassAnalytics = async () => {
    try {
      const params = selectedSubject !== 'all' ? { subject: selectedSubject } : {};
      const data: any = await analyticsApi.getClass(params);
      setClassAnalytics(data.analytics);
    } catch (error: any) {
      console.error('Failed to load class analytics:', error);
    }
  };

  // Mock data for demonstration (in a real app, this would come from additional API calls)
  const subjects = ['Mathematics', 'Science', 'English', 'History', 'Geography', 'Art'];
  
  const performanceTrends = [
    { month: 'Sep', average: 78, completions: 45 },
    { month: 'Oct', average: 82, completions: 52 },
    { month: 'Nov', average: 85, completions: 48 },
    { month: 'Dec', average: 88, completions: 56 },
  ];

  const topPerformers = [
    { name: 'Alice Johnson', score: 95, completed: 12 },
    { name: 'Bob Smith', score: 92, completed: 11 },
    { name: 'Carol Davis', score: 89, completed: 10 },
    { name: 'David Wilson', score: 87, completed: 9 },
    { name: 'Emma Brown', score: 85, completed: 8 },
  ];

  const strugglingStudents = [
    { name: 'John Doe', score: 45, attempts: 8, needsAttention: true },
    { name: 'Jane Doe', score: 52, attempts: 6, needsAttention: true },
    { name: 'Mike Johnson', score: 58, attempts: 5, needsAttention: false },
  ];

  if (user?.role !== 'teacher' && user?.role !== 'admin') {
    return (
      <Layout>
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
          <p className="text-muted-foreground">You don't have permission to view analytics.</p>
        </div>
      </Layout>
    );
  }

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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <BarChart3 className="h-8 w-8" />
              Analytics Dashboard
            </h1>
            <p className="text-muted-foreground mt-2">
              Comprehensive insights into your teaching effectiveness and student performance
            </p>
          </div>
          <div className="flex gap-2">
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger className="w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Select Subject" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                {subjects.map((subject) => (
                  <SelectItem key={subject} value={subject.toLowerCase()}>
                    {subject}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => loadAnalytics()}>
              <TrendingUp className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="students">Student Analysis</TabsTrigger>
            <TabsTrigger value="performance">Performance Trends</TabsTrigger>
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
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
                  <CardTitle className="text-sm font-medium">Active Students</CardTitle>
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
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics?.performance?.averageScore || 0}%</div>
                  <p className="text-xs text-green-500 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    +5% this month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {analytics?.students?.totalAttempts > 0 
                      ? Math.round((analytics.students.completedAttempts / analytics.students.totalAttempts) * 100)
                      : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {analytics?.students?.completedAttempts || 0} completed
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Performance Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Overview</CardTitle>
                <CardDescription>Monthly trends and statistics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Chart Representation */}
                  <div className="h-64 flex items-end justify-between gap-2 px-4">
                    {performanceTrends.map((trend, index) => (
                      <div key={index} className="flex flex-col items-center gap-2 flex-1">
                        {/* Score Bar */}
                        <div className="flex flex-col items-center gap-1">
                          <div className="text-xs text-muted-foreground font-medium">
                            {trend.average}%
                          </div>
                          <div
                            className="w-8 bg-gradient-to-t from-blue-500 to-blue-300 rounded-t transition-all duration-300 hover:from-blue-600 hover:to-blue-400"
                            style={{ height: `${(trend.average / 100) * 200}px` }}
                            title={`${trend.month}: ${trend.average}%`}
                          />
                        </div>
                        
                        {/* Completions Bar */}
                        <div
                          className="w-6 bg-gradient-to-t from-green-500 to-green-300 rounded-t transition-all duration-300 hover:from-green-600 hover:to-green-400"
                          style={{ height: `${(trend.completions / 60) * 150}px` }}
                          title={`${trend.month}: ${trend.completions} completions`}
                        />
                        
                        {/* Month Label */}
                        <div className="text-xs font-medium text-center mt-2">
                          {trend.month}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Legend */}
                  <div className="flex items-center justify-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-blue-500 rounded"></div>
                      <span>Average Score</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded"></div>
                      <span>Quiz Completions</span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {performanceTrends[performanceTrends.length - 1].average}%
                      </div>
                      <div className="text-sm text-muted-foreground">Current Average</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {performanceTrends[performanceTrends.length - 1].completions}
                      </div>
                      <div className="text-sm text-muted-foreground">Total Completions</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quiz Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Quiz Performance Breakdown</CardTitle>
                <CardDescription>Performance metrics for your quizzes</CardDescription>
              </CardHeader>
              <CardContent>
                {analytics?.performance?.quizPerformance?.length > 0 ? (
                  <div className="space-y-4">
                    {analytics.performance.quizPerformance.slice(0, 5).map((quiz: any) => (
                      <div key={quiz.quizId} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-semibold">{quiz.title}</h4>
                          <p className="text-sm text-muted-foreground">{quiz.attempts} attempts</p>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold">{quiz.averageScore}%</div>
                          <div className="flex gap-1 mt-1">
                            {quiz.averageScore >= 90 && <Badge className="bg-green-500">Excellent</Badge>}
                            {quiz.averageScore >= 70 && quiz.averageScore < 90 && <Badge className="bg-yellow-500">Good</Badge>}
                            {quiz.averageScore < 70 && <Badge className="bg-red-500">Needs Work</Badge>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No quiz performance data available yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="students" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Top Performers */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-yellow-500" />
                    Top Performers
                  </CardTitle>
                  <CardDescription>Highest scoring students this period</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {topPerformers.map((student, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-yellow-500/10 flex items-center justify-center">
                            <Award className="h-4 w-4 text-yellow-600" />
                          </div>
                          <div>
                            <p className="font-medium">{student.name}</p>
                            <p className="text-sm text-muted-foreground">{student.completed} quizzes completed</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-green-600">{student.score}%</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Students Needing Attention */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-orange-500" />
                    Needs Attention
                  </CardTitle>
                  <CardDescription>Students who may need additional support</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {strugglingStudents.map((student, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center">
                            <AlertCircle className="h-4 w-4 text-orange-600" />
                          </div>
                          <div>
                            <p className="font-medium">{student.name}</p>
                            <p className="text-sm text-muted-foreground">{student.attempts} attempts</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline" className="text-orange-600">{student.score}%</Badge>
                          {student.needsAttention && (
                            <Badge variant="destructive" className="ml-2 text-xs">Attention</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Student Performance Table */}
            <Card>
              <CardHeader>
                <CardTitle>Class Performance</CardTitle>
                <CardDescription>Detailed breakdown of student performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">Student</th>
                        <th className="text-left p-2">Avg Score</th>
                        <th className="text-left p-2">Attempts</th>
                        <th className="text-left p-2">Status</th>
                        <th className="text-left p-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topPerformers.map((student, index) => (
                        <tr key={index} className="border-b">
                          <td className="p-2">{student.name}</td>
                          <td className="p-2 font-medium">{student.score}%</td>
                          <td className="p-2">{student.completed}</td>
                          <td className="p-2">
                            <Badge variant={student.score >= 85 ? "default" : "secondary"}>
                              {student.score >= 85 ? "Excellent" : "Good"}
                            </Badge>
                          </td>
                          <td className="p-2">
                            <Button size="sm" variant="outline">View Details</Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Trends</CardTitle>
                <CardDescription>Track improvement over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {performanceTrends.map((trend, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Calendar className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{trend.month}</p>
                          <p className="text-sm text-muted-foreground">Monthly Performance</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold">{trend.average}%</div>
                        <p className="text-sm text-muted-foreground">{trend.completions} completions</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Subject-wise Performance</CardTitle>
                <CardDescription>Performance breakdown by subject</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {subjects.map((subject, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <h4 className="font-semibold mb-2">{subject}</h4>
                      <div className="text-2xl font-bold text-blue-600">{85 - index * 2}%</div>
                      <p className="text-sm text-muted-foreground">{12 - index} quizzes completed</p>
                      <div className="mt-2">
                        <Badge variant={index < 2 ? "default" : "secondary"}>
                          {index < 2 ? "Strong" : "Good"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-purple-500" />
                  AI-Generated Insights
                </CardTitle>
                <CardDescription>Intelligent analysis and recommendations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg">
                    <h4 className="font-semibold text-blue-900">Performance Trend</h4>
                    <p className="text-blue-800 mt-1">
                      Student scores have improved by 5.2% over the last month. Your teaching methods are showing positive results.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded-r-lg">
                    <h4 className="font-semibold text-green-900">Engagement Boost</h4>
                    <p className="text-green-800 mt-1">
                      Quiz completion rates increased by 12%. Consider using more interactive question types.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-yellow-50 border-l-4 border-yellow-500 rounded-r-lg">
                    <h4 className="font-semibold text-yellow-900">Area for Improvement</h4>
                    <p className="text-yellow-800 mt-1">
                      Some students are struggling with advanced topics. Consider adding prerequisite materials.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-purple-50 border-l-4 border-purple-500 rounded-r-lg">
                    <h4 className="font-semibold text-purple-900">Recommendation</h4>
                    <p className="text-purple-800 mt-1">
                      Try creating more diverse question types (short answer, matching) to improve engagement.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Recommended actions based on your data</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <Button className="h-20 flex-col gap-2" onClick={() => setLocation('/quizzes/create')}>
                    <BookOpen className="h-6 w-6" />
                    <span>Create New Quiz</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col gap-2">
                    <Users className="h-6 w-6" />
                    <span>Review Struggling Students</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col gap-2">
                    <Target className="h-6 w-6" />
                    <span>Adjust Difficulty</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col gap-2">
                    <TrendingUp className="h-6 w-6" />
                    <span>Export Report</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
