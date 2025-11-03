import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, FileText, Calendar, Sparkles, BookOpen, Target, Zap, Search } from "lucide-react";
import { useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';

export default function AITools() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const allTools = [
    {
      title: 'AI Quiz Generator',
      description: 'Generate custom quizzes on any topic using AI',
      icon: Brain,
      color: 'bg-purple-500/10 text-purple-500',
      route: '/ai-tools/quiz-generator',
      features: ['Custom topics', 'Multiple difficulty levels', 'Instant generation'],
      teacherOnly: true,
    },
    {
      title: 'Content Summarizer',
      description: 'Summarize long content into brief, detailed, or bullet points',
      icon: BookOpen,
      color: 'bg-green-500/10 text-green-500',
      route: '/ai-tools/summarizer',
      features: ['3 summary styles', 'Multi-language', 'Fast processing'],
      teacherOnly: false,
    },
    {
      title: 'Study Schedule Planner',
      description: 'Create optimized study schedules with AI assistance',
      icon: Calendar,
      color: 'bg-pink-500/10 text-pink-500',
      route: '/ai-tools/study-planner',
      features: ['Time optimization', 'Deadline tracking', 'Smart reminders'],
      teacherOnly: false,
    },
    {
      title: 'Research Assistant',
      description: 'Get help with research, citations, and fact-checking',
      icon: Search,
      color: 'bg-blue-500/10 text-blue-500',
      route: '/ai-tools/research-assistant',
      features: ['Source finding', 'Citation generation', 'Fact verification'],
      teacherOnly: false,
    },
    {
      title: 'AI Tutor Chatbot',
      description: 'Ask questions and get instant explanations from AI',
      icon: Sparkles,
      color: 'bg-yellow-500/10 text-yellow-500',
      route: '/ai-tools/chatbot',
      features: ['24/7 availability', 'Personalized answers', 'Multi-subject support'],
      teacherOnly: false,
    },
  ];

  const tools = user?.role === 'teacher' || user?.role === 'admin' 
    ? allTools 
    : allTools.filter(tool => !tool.teacherOnly);

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Zap className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold">AI Study Tools</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Supercharge your learning with AI-powered tools designed to help you study smarter, not harder
          </p>
        </div>

        {/* Tools Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => {
            const Icon = tool.icon;
            
            return (
              <Card 
                key={tool.title} 
                className="hover:shadow-lg transition-all cursor-pointer group"
                onClick={() => setLocation(tool.route)}
              >
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg ${tool.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle>{tool.title}</CardTitle>
                  <CardDescription>{tool.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 mb-4">
                    {tool.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button className="w-full" variant="outline">
                    Launch Tool
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Usage Tips */}
        <Card className="bg-gradient-to-r from-primary/10 to-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              Tips for Using AI Tools
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h4 className="font-semibold mb-2">Be Specific</h4>
                <p className="text-sm text-muted-foreground">
                  The more specific your input, the better the AI can tailor results to your needs.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Review & Verify</h4>
                <p className="text-sm text-muted-foreground">
                  Always review AI-generated content and verify important information with your course materials.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Use Regularly</h4>
                <p className="text-sm text-muted-foreground">
                  Consistent use of AI tools can significantly improve your study efficiency and retention.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Combine Tools</h4>
                <p className="text-sm text-muted-foreground">
                  Use multiple tools together for best results - generate quizzes, create notes, and plan your schedule.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Token Usage Info */}
        <Card>
          <CardHeader>
            <CardTitle>AI Token Usage</CardTitle>
            <CardDescription>Each AI tool consumes tokens based on complexity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-sm">Quiz Generation (5 questions)</span>
                <span className="font-semibold">~150 tokens</span>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-sm">Study Notes (1 page)</span>
                <span className="font-semibold">~100 tokens</span>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-sm">Content Summarizer</span>
                <span className="font-semibold">~75 tokens</span>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-sm">Learning Path</span>
                <span className="font-semibold">~200 tokens</span>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-sm">AI Chat (per message)</span>
                <span className="font-semibold">~50 tokens</span>
              </div>
            </div>
            <Button className="w-full mt-4" onClick={() => setLocation('/subscription')}>
              View Token Balance & Upgrade
            </Button>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
