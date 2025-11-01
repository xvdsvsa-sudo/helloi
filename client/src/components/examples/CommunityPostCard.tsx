import { CommunityPostCard } from '../CommunityPostCard';
import teacherAvatar from '@assets/generated_images/professional_teacher_avatar_portrait_7e60b115.png';
import studentAvatar from '@assets/generated_images/young_student_avatar_portrait_851b18fa.png';

export default function CommunityPostCardExample() {
  return (
    <div className="max-w-2xl mx-auto p-6 space-y-4">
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
        authorName="Admin Team"
        authorRole="admin"
        title="New AI Features Released!"
        content="We're excited to announce new AI-powered features including adaptive learning paths and enhanced quiz generation. Check out the updates in your dashboard!"
        category="Announcements"
        timestamp="1 day ago"
        initialLikes={156}
        initialReplies={34}
      />
    </div>
  );
}
