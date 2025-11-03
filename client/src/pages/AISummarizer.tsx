import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { aiApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { ArrowLeft, Sparkles, Copy, Download, Zap } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AISummarizer() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [formData, setFormData] = useState({
    content: '',
    style: 'balanced',
    language: 'en',
  });

  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [wordCount, setWordCount] = useState(0);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const content = e.target.value;
    setFormData({ ...formData, content });
    setWordCount(content.trim().split(/\s+/).length);
  };

  const handleSummarize = async () => {
    if (!formData.content.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter content to summarize',
        variant: 'destructive',
      });
      return;
    }

    try {
      setLoading(true);
      const data: any = await aiApi.summarize({
        content: formData.content,
        style: formData.style,
        language: formData.language,
      });
      setSummary(data.summary);
      toast({
        title: 'Success',
        description: 'Content summarized successfully!',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to summarize content',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (summary) {
      navigator.clipboard.writeText(summary);
      toast({
        title: 'Copied',
        description: 'Summary copied to clipboard',
      });
    }
  };

  const handleDownload = () => {
    if (summary) {
      const element = document.createElement('a');
      const file = new Blob([summary], { type: 'text/plain' });
      element.href = URL.createObjectURL(file);
      element.download = 'summary.txt';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      toast({
        title: 'Downloaded',
        description: 'Summary downloaded successfully',
      });
    }
  };

  const handleClear = () => {
    setFormData({ ...formData, content: '' });
    setSummary(null);
    setWordCount(0);
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation('/ai-tools')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Sparkles className="h-8 w-8 text-yellow-500" />
              AI Summarizer
            </h1>
            <p className="text-muted-foreground">
              Condense long texts into concise summaries
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input Section */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Content to Summarize</CardTitle>
                <CardDescription>
                  Paste your text, article, or document here
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium">Text Content *</label>
                    <span className="text-xs text-muted-foreground">
                      {wordCount} words
                    </span>
                  </div>
                  <Textarea
                    placeholder="Paste your text here... (minimum 50 words recommended)"
                    value={formData.content}
                    onChange={handleContentChange}
                    rows={8}
                    className="resize-none"
                  />
                  <p className="text-xs text-muted-foreground">
                    Supports up to 5,000 words per summarization
                  </p>
                </div>

                {/* Options */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Summary Style</label>
                    <Select
                      value={formData.style}
                      onValueChange={(value) =>
                        setFormData({ ...formData, style: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="brief">Brief (50% reduction)</SelectItem>
                        <SelectItem value="balanced">Balanced (70% reduction)</SelectItem>
                        <SelectItem value="detailed">Detailed (30% reduction)</SelectItem>
                        <SelectItem value="bullet_points">Bullet Points</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Language</label>
                    <Select
                      value={formData.language}
                      onValueChange={(value) =>
                        setFormData({ ...formData, language: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="de">German</SelectItem>
                        <SelectItem value="es">Spanish</SelectItem>
                        <SelectItem value="fr">French</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button
                    onClick={handleSummarize}
                    disabled={loading || !formData.content.trim()}
                    className="flex-1 gap-2"
                  >
                    <Sparkles className="h-4 w-4" />
                    {loading ? 'Summarizing...' : 'Summarize'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleClear}
                    disabled={!formData.content}
                  >
                    Clear
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Info Section */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  How It Works
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="font-semibold mb-1">1. Paste Content</p>
                  <p className="text-muted-foreground">
                    Copy and paste any text you want to summarize
                  </p>
                </div>
                <div>
                  <p className="font-semibold mb-1">2. Choose Style</p>
                  <p className="text-muted-foreground">
                    Select how concise you want the summary
                  </p>
                </div>
                <div>
                  <p className="font-semibold mb-1">3. Get Summary</p>
                  <p className="text-muted-foreground">
                    AI generates a concise summary instantly
                  </p>
                </div>
                <div>
                  <p className="font-semibold mb-1">4. Use & Share</p>
                  <p className="text-muted-foreground">
                    Copy, download, or share your summary
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Token Cost</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Estimated tokens:</span>
                    <Badge>{Math.ceil(wordCount / 10)}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Your current balance: 2,300 tokens
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>✓ Use clear, well-structured text</p>
                <p>✓ Include key points and main ideas</p>
                <p>✓ Longer texts work better</p>
                <p>✓ Try different styles for variety</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Summary Output */}
        {summary && (
          <Card className="border-2 border-primary">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>Generated Summary</CardTitle>
                  <CardDescription>
                    Your summarized content is ready
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopy}
                    className="gap-2"
                  >
                    <Copy className="h-4 w-4" />
                    Copy
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownload}
                    className="gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-muted p-4 rounded-lg whitespace-pre-wrap">
                {summary}
              </div>
              <div className="mt-4 flex justify-between text-sm text-muted-foreground">
                <span>
                  Original: {wordCount} words
                </span>
                <span>
                  Summary: {summary.trim().split(/\s+/).length} words
                </span>
                <span>
                  Reduction: {Math.round((1 - summary.trim().split(/\s+/).length / wordCount) * 100)}%
                </span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
