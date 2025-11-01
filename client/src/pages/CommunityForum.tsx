import { Navbar } from '@/components/Navbar';
import { CommunityPostCard } from '@/components/CommunityPostCard';
import { ChatbotWidget } from '@/components/ChatbotWidget';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, Search } from 'lucide-react';
import teacherAvatar from '@assets/generated_images/professional_teacher_avatar_portrait_7e60b115.png';
import studentAvatar from '@assets/generated_images/young_student_avatar_portrait_851b18fa.png';

export default function CommunityForum() {
  const categories = ['All', 'Announcements', 'Study Groups', 'Teaching Tips', 'Q&A', 'Resources'];

  return (
    <div className="min-h-screen bg-background">
      <Navbar variant="authenticated" userRole="student" userName="Emma Wilson" />
      
      <main className="container px-4 md:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-2">Community Forum</h1>
          <p className="text-muted-foreground">Connect, collaborate, and share knowledge with peers and educators.</p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search discussions..."
              className="pl-10"
              data-testid="input-search-forum"
            />
          </div>
          <Button className="gap-2" data-testid="button-new-post">
            <Plus className="h-4 w-4" />
            New Post
          </Button>
        </div>

        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {categories.map((category) => (
            <Badge
              key={category}
              variant={category === 'All' ? 'default' : 'outline'}
              className="cursor-pointer hover-elevate whitespace-nowrap"
              data-testid={`badge-category-${category.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {category}
            </Badge>
          ))}
        </div>

        <div className="space-y-4">
          <CommunityPostCard
            authorName="Admin Team"
            authorRole="admin"
            title="New AI Features Released!"
            content="We're excited to announce new AI-powered features including adaptive learning paths and enhanced quiz generation. Check out the updates in your dashboard!"
            category="Announcements"
            timestamp="1 day ago"
            initialLikes={156}
            initialReplies={34}
          />

          <CommunityPostCard
            authorName="Dr. Sarah Johnson"
            authorRole="teacher"
            authorAvatar={teacherAvatar}
            title="Best practices for effective online learning"
            content="I've been teaching online for 5 years now and wanted to share some tips that have really helped my students succeed. First, establish a consistent routine..."
            category="Teaching Tips"
            timestamp="2 hours ago"
            initialLikes={42}
            initialReplies={8}
          />

          <CommunityPostCard
            authorName="Emma Wilson"
            authorRole="student"
            authorAvatar={studentAvatar}
            title="Looking for study group partners for Physics"
            content="Hi everyone! I'm preparing for the upcoming physics exam and would love to form a study group. Anyone interested in meeting twice a week?"
            category="Study Groups"
            timestamp="5 hours ago"
            initialLikes={15}
            initialReplies={12}
          />

          <CommunityPostCard
            authorName="Michael Chen"
            authorRole="student"
            title="How to approach difficult math problems?"
            content="I'm struggling with calculus and would appreciate any study tips or resource recommendations. What strategies work best for you?"
            category="Q&A"
            timestamp="1 day ago"
            initialLikes={28}
            initialReplies={19}
          />

          <CommunityPostCard
            authorName="Prof. David Martinez"
            authorRole="teacher"
            title="Free Chemistry Resources Collection"
            content="I've compiled a list of excellent free resources for chemistry students. Includes interactive simulations, video lectures, and practice problems."
            category="Resources"
            timestamp="2 days ago"
            initialLikes={89}
            initialReplies={15}
          />
        </div>
      </main>

      <ChatbotWidget />
    </div>
  );
}
