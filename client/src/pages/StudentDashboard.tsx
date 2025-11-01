import { Navbar } from '@/components/Navbar';
import { StatCard } from '@/components/StatCard';
import { QuizCard } from '@/components/QuizCard';
import { AIToolPanel } from '@/components/AIToolPanel';
import { ChatbotWidget } from '@/components/ChatbotWidget';
import { TrendingUp, Award, Clock, Target, BookOpen, Brain } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function StudentDashboard() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar variant="authenticated" userRole="student" userName="Emma Wilson" />
      
      <main className="container px-4 md:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-2">Welcome back, Emma!</h1>
          <p className="text-muted-foreground">Here's your learning progress and upcoming tasks.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={TrendingUp}
            label="Overall Progress"
            value="87%"
            change="+12% from last week"
            changeType="positive"
          />
          <StatCard
            icon={Award}
            label="Quizzes Completed"
            value="24"
            change="+3 this week"
            changeType="positive"
            badge="Active"
          />
          <StatCard
            icon={Clock}
            label="Study Time"
            value="42h"
            change="6h this week"
            changeType="neutral"
          />
          <StatCard
            icon={Target}
            label="Average Score"
            value="92%"
            change="-2% from last month"
            changeType="negative"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Assigned Quizzes</h2>
              <Badge variant="secondary">3 pending</Badge>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <QuizCard
                title="Introduction to Physics"
                subject="Physics - Chapter 3"
                questionCount={15}
                timeLimit={30}
                dueDate="Dec 15"
                status="not-started"
                difficulty="Medium"
              />
              <QuizCard
                title="World History Quiz"
                subject="History - WWI & WWII"
                questionCount={20}
                timeLimit={45}
                dueDate="Dec 12"
                status="in-progress"
                difficulty="Hard"
              />
              <QuizCard
                title="Basic Algebra"
                subject="Mathematics"
                questionCount={10}
                timeLimit={20}
                status="completed"
                score={94}
                difficulty="Easy"
              />
              <QuizCard
                title="Chemistry Fundamentals"
                subject="Chemistry - Atoms & Molecules"
                questionCount={12}
                timeLimit={25}
                dueDate="Dec 20"
                status="not-started"
                difficulty="Medium"
              />
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-6">AI Study Assistant</h2>
            <AIToolPanel
              title="Quick Study Helper"
              description="Get AI-powered help with any topic"
              inputPlaceholder="What do you need help with?"
              tokenCost={5}
            />
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-6">Recommended Learning Paths</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="p-6 hover-elevate cursor-pointer">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                  <BookOpen className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Advanced Physics</h3>
                  <p className="text-xs text-muted-foreground">8 modules</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Continue your physics journey with quantum mechanics and relativity.
              </p>
              <Button variant="outline" className="w-full">Continue Learning</Button>
            </Card>

            <Card className="p-6 hover-elevate cursor-pointer border-primary/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                  <Brain className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">AI-Generated Path</h3>
                    <Badge variant="default" className="text-xs">AI</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">Based on your performance</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Personalized lessons to strengthen your weak areas in mathematics.
              </p>
              <Button className="w-full">Start Path</Button>
            </Card>

            <Card className="p-6 hover-elevate cursor-pointer">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                  <Award className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Chemistry Mastery</h3>
                  <p className="text-xs text-muted-foreground">12 modules</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Master organic chemistry with interactive lessons and experiments.
              </p>
              <Button variant="outline" className="w-full">Explore</Button>
            </Card>
          </div>
        </div>
      </main>

      <ChatbotWidget />
    </div>
  );
}
