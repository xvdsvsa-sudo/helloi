import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Video, Link as LinkIcon, Download, Eye } from 'lucide-react';

interface ResourceCardProps {
  title: string;
  type: 'document' | 'video' | 'link';
  subject: string;
  grade?: string;
  downloads?: number;
  uploadedBy?: string;
  isPublic?: boolean;
}

export function ResourceCard({
  title,
  type,
  subject,
  grade,
  downloads = 0,
  uploadedBy,
  isPublic = true,
}: ResourceCardProps) {
  const getIcon = () => {
    switch (type) {
      case 'video': return Video;
      case 'link': return LinkIcon;
      default: return FileText;
    }
  };

  const Icon = getIcon();

  const getTypeColor = () => {
    switch (type) {
      case 'video': return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      case 'link': return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      default: return 'bg-green-500/10 text-green-700 dark:text-green-400';
    }
  };

  return (
    <Card className="p-4 hover-elevate cursor-pointer" data-testid={`card-resource-${type}`}>
      <div className="flex items-start gap-3 mb-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-md ${getTypeColor()}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm mb-1 truncate">{title}</h3>
          <p className="text-xs text-muted-foreground">{subject}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        {grade && <Badge variant="outline" className="text-xs">{grade}</Badge>}
        <Badge variant="secondary" className="text-xs capitalize">{type}</Badge>
        {isPublic && <Badge variant="outline" className="text-xs">Public</Badge>}
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
        <span className="flex items-center gap-1">
          <Download className="h-3 w-3" />
          {downloads} downloads
        </span>
        {uploadedBy && <span>by {uploadedBy}</span>}
      </div>

      <div className="flex gap-2">
        <Button size="sm" variant="outline" className="flex-1" data-testid="button-view-resource">
          <Eye className="h-3 w-3 mr-1" />
          View
        </Button>
        <Button size="sm" className="flex-1" data-testid="button-download-resource">
          <Download className="h-3 w-3 mr-1" />
          Download
        </Button>
      </div>
    </Card>
  );
}
