import { Card } from '@/components/ui/card';
import { Brain, ClipboardCheck, MessageSquare, BarChart3, Book, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Learning',
    description: 'Personalized learning paths and adaptive question generation based on your performance.',
    badge: 'AI',
  },
  {
    icon: ClipboardCheck,
    title: 'Smart Assessments',
    description: 'Automated grading with detailed feedback and rubric-based evaluation.',
    badge: 'Automated',
  },
  {
    icon: MessageSquare,
    title: 'AI Tutoring Chatbot',
    description: 'Get instant help from our intelligent AI tutor available 24/7.',
    badge: 'AI',
  },
  {
    icon: BarChart3,
    title: 'Advanced Analytics',
    description: 'Track progress with detailed insights and performance predictions.',
    badge: 'Pro',
  },
  {
    icon: Book,
    title: 'Resource Library',
    description: 'Access and share educational materials organized by subject and grade.',
    badge: null,
  },
  {
    icon: Users,
    title: 'Community Forums',
    description: 'Collaborate with peers, share knowledge, and participate in discussions.',
    badge: null,
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 md:py-32">
      <div className="container px-4 md:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge variant="secondary" className="mb-4">Features</Badge>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Everything You Need to Excel
          </h2>
          <p className="text-xl text-muted-foreground">
            Comprehensive tools for students, teachers, and administrators powered by artificial intelligence.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="p-6 hover-elevate cursor-pointer transition-all"
              data-testid={`card-feature-${index}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-primary/10">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                {feature.badge && (
                  <Badge variant={feature.badge === 'AI' ? 'default' : 'secondary'} className="text-xs">
                    {feature.badge}
                  </Badge>
                )}
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
