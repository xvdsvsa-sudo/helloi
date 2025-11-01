import { Navbar } from '@/components/Navbar';
import { StatCard } from '@/components/StatCard';
import { ChatbotWidget } from '@/components/ChatbotWidget';
import { Users, ClipboardList, MessageSquare, BarChart3, Plus, FileText, Brain } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function TeacherDashboard() {
  const quickActions = [
    {
      icon: Plus,
      title: 'Create Quiz',
      description: 'Build a new quiz manually or with AI',
      badge: 'AI',
      color: 'bg-blue-500/10 text-blue-700 dark:text-blue-400',
    },
    {
      icon: Brain,
      title: 'AI Quiz Generator',
      description: 'Generate quizzes automatically',
      badge: 'AI',
      color: 'bg-purple-500/10 text-purple-700 dark:text-purple-400',
    },
    {
      icon: ClipboardList,
      title: 'Grade Submissions',
      description: '12 pending submissions',
      badge: '12',
      color: 'bg-orange-500/10 text-orange-700 dark:text-orange-400',
    },
    {
      icon: MessageSquare,
      title: 'Parent Letters',
      description: 'Generate AI parent communications',
      badge: 'AI',
      color: 'bg-green-500/10 text-green-700 dark:text-green-400',
    },
    {
      icon: FileText,
      title: 'Resources',
      description: 'Manage learning materials',
      badge: null,
      color: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400',
    },
    {
      icon: BarChart3,
      title: 'Analytics',
      description: 'View class performance',
      badge: null,
      color: 'bg-pink-500/10 text-pink-700 dark:text-pink-400',
    },
  ];

  const recentQuizzes = [
    { name: 'Physics Chapter 3', students: 24, completed: 18, avgScore: 87 },
    { name: 'History WWI & WWII', students: 24, completed: 12, avgScore: 82 },
    { name: 'Algebra Basics', students: 24, completed: 24, avgScore: 91 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar variant="authenticated" userRole="teacher" userName="Dr. Sarah Johnson" />
      
      <main className="container px-4 md:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-2">Teacher Dashboard</h1>
          <p className="text-muted-foreground">Manage your classes, quizzes, and student progress.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={Users}
            label="Total Students"
            value="124"
            change="+8 this semester"
            changeType="positive"
          />
          <StatCard
            icon={ClipboardList}
            label="Active Quizzes"
            value="18"
            change="3 need grading"
            changeType="neutral"
            badge="Active"
          />
          <StatCard
            icon={BarChart3}
            label="Class Average"
            value="88%"
            change="+3% from last month"
            changeType="positive"
          />
          <StatCard
            icon={MessageSquare}
            label="Messages"
            value="23"
            change="5 unread"
            changeType="neutral"
          />
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-6">Quick Actions</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <Card
                key={index}
                className="p-6 hover-elevate cursor-pointer"
                data-testid={`card-action-${index}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`h-12 w-12 rounded-md ${action.color} flex items-center justify-center`}>
                    <action.icon className="h-6 w-6" />
                  </div>
                  {action.badge && (
                    <Badge variant={action.badge === 'AI' ? 'default' : 'secondary'}>
                      {action.badge}
                    </Badge>
                  )}
                </div>
                <h3 className="font-semibold mb-1">{action.title}</h3>
                <p className="text-sm text-muted-foreground">{action.description}</p>
              </Card>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Recent Quizzes</h2>
            <Button variant="outline" size="sm">View All</Button>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b">
                  <tr className="text-left">
                    <th className="p-4 font-semibold">Quiz Name</th>
                    <th className="p-4 font-semibold">Students</th>
                    <th className="p-4 font-semibold">Completed</th>
                    <th className="p-4 font-semibold">Avg Score</th>
                    <th className="p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentQuizzes.map((quiz, index) => (
                    <tr key={index} className="border-b last:border-0 hover-elevate">
                      <td className="p-4 font-medium">{quiz.name}</td>
                      <td className="p-4 text-muted-foreground">{quiz.students}</td>
                      <td className="p-4">
                        <Badge variant="secondary">{quiz.completed}/{quiz.students}</Badge>
                      </td>
                      <td className="p-4">
                        <span className={`font-semibold ${
                          quiz.avgScore >= 90 ? 'text-green-600 dark:text-green-400' :
                          quiz.avgScore >= 80 ? 'text-blue-600 dark:text-blue-400' :
                          'text-yellow-600 dark:text-yellow-400'
                        }`}>
                          {quiz.avgScore}%
                        </span>
                      </td>
                      <td className="p-4">
                        <Button variant="outline" size="sm">View Details</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </main>

      <ChatbotWidget />
    </div>
  );
}
