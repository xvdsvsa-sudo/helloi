import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, HelpCircle, Calendar } from 'lucide-react';

interface QuizCardProps {
  title: string;
  subject: string;
  questionCount: number;
  timeLimit?: number;
  dueDate?: string;
  status?: 'not-started' | 'in-progress' | 'completed';
  score?: number;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  onStart?: () => void;
}

export function QuizCard({
  title,
  subject,
  questionCount,
  timeLimit,
  dueDate,
  status = 'not-started',
  score,
  difficulty = 'Medium',
  onStart,
}: QuizCardProps) {
  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy': return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'Hard': return 'bg-red-500/10 text-red-700 dark:text-red-400';
      default: return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400';
    }
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'completed':
        return <Badge variant="secondary">Completed</Badge>;
      case 'in-progress':
        return <Badge variant="default">In Progress</Badge>;
      default:
        return <Badge variant="outline">Not Started</Badge>;
    }
  };

  return (
    <Card className="p-6 hover-elevate cursor-pointer" data-testid={`card-quiz-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-semibold">{title}</h3>
            {getStatusBadge()}
          </div>
          <p className="text-sm text-muted-foreground">{subject}</p>
        </div>
        <Badge className={getDifficultyColor(difficulty)} variant="outline">
          {difficulty}
        </Badge>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
        <div className="flex items-center gap-1">
          <HelpCircle className="h-4 w-4" />
          <span>{questionCount} questions</span>
        </div>
        {timeLimit && (
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{timeLimit} mins</span>
          </div>
        )}
        {dueDate && (
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>Due {dueDate}</span>
          </div>
        )}
      </div>

      {status === 'completed' && score !== undefined && (
        <div className="mb-4 p-3 bg-muted rounded-md">
          <p className="text-sm text-muted-foreground">Your Score</p>
          <p className="text-2xl font-bold">{score}%</p>
        </div>
      )}

      <Button
        className="w-full"
        variant={status === 'not-started' ? 'default' : 'outline'}
        onClick={() => {
          console.log(`Starting quiz: ${title}`);
          onStart?.();
        }}
        data-testid="button-quiz-action"
      >
        {status === 'completed' ? 'Review Results' : status === 'in-progress' ? 'Continue' : 'Start Quiz'}
      </Button>
    </Card>
  );
}
