import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ThumbsUp, MessageSquare, Share2 } from 'lucide-react';
import { useState } from 'react';

interface CommunityPostCardProps {
  authorName: string;
  authorRole: 'student' | 'teacher' | 'admin';
  authorAvatar?: string;
  title: string;
  content: string;
  category: string;
  timestamp: string;
  initialLikes?: number;
  initialReplies?: number;
}

export function CommunityPostCard({
  authorName,
  authorRole,
  authorAvatar,
  title,
  content,
  category,
  timestamp,
  initialLikes = 0,
  initialReplies = 0,
}: CommunityPostCardProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = () => {
    if (isLiked) {
      setLikes(prev => prev - 1);
      setIsLiked(false);
    } else {
      setLikes(prev => prev + 1);
      setIsLiked(true);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'teacher': return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'admin': return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      default: return 'bg-green-500/10 text-green-700 dark:text-green-400';
    }
  };

  return (
    <Card className="p-6 hover-elevate cursor-pointer" data-testid="card-community-post">
      <div className="flex items-start gap-3 mb-4">
        <Avatar>
          <AvatarImage src={authorAvatar} />
          <AvatarFallback>{authorName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold">{authorName}</span>
            <Badge className={getRoleColor(authorRole)} variant="outline">
              {authorRole}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">{timestamp}</p>
        </div>
        <Badge variant="secondary">{category}</Badge>
      </div>

      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground mb-4">{content}</p>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          className={`gap-2 ${isLiked ? 'text-primary' : ''}`}
          onClick={handleLike}
          data-testid="button-like-post"
        >
          <ThumbsUp className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
          {likes}
        </Button>
        <Button variant="ghost" size="sm" className="gap-2" data-testid="button-reply-post">
          <MessageSquare className="h-4 w-4" />
          {initialReplies}
        </Button>
        <Button variant="ghost" size="sm" className="gap-2" data-testid="button-share-post">
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </div>
    </Card>
  );
}
