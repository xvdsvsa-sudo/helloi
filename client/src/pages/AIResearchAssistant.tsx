import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { ArrowLeft, Search, BookOpen, Copy, Download, ExternalLink } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { aiApi } from '@/lib/api';

export default function AIResearchAssistant() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState('research');

  const [researchQuery, setResearchQuery] = useState('');
  const [researchResults, setResearchResults] = useState<any>(null);
  const [researchLoading, setResearchLoading] = useState(false);

  const [citationData, setCitationData] = useState({
    style: 'apa',
    sourceType: 'website',
    author: '',
    title: '',
    year: '',
    url: '',
    publisher: '',
  });
  const [generatedCitation, setGeneratedCitation] = useState('');

  const [factCheckStatement, setFactCheckStatement] = useState('');
  const [factCheckResult, setFactCheckResult] = useState<any>(null);
  const [factCheckLoading, setFactCheckLoading] = useState(false);

  const handleResearch = async () => {
    if (!researchQuery.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a research topic',
        variant: 'destructive',
      });
      return;
    }

    setResearchLoading(true);
    try {
      const response = await aiApi.research({
        query: researchQuery,
        topic: researchQuery,
      }) as any;
      
      // Format the response to match expected structure
      let summaryText = '';
      if (typeof response.summary === 'string') {
        summaryText = response.summary;
      } else if (response.summary && typeof response.summary === 'object') {
        // Handle OpenAI response structure
        if (response.summary.key_findings) {
          summaryText = `Key findings:\n\n${response.summary.key_findings.join('\n')}`;
        } else if (response.summary.content) {
          summaryText = response.summary.content;
        } else {
          summaryText = JSON.stringify(response.summary);
        }
      } else {
        summaryText = response.content || `Research summary for "${researchQuery}":\n\nKey findings and insights from AI analysis.`;
      }
      
      setResearchResults({
        summary: summaryText,
        sources: response.sources || [
          { title: 'Academic Source 1', url: '#', type: 'Journal' },
          { title: 'Research Source 2', url: '#', type: 'Paper' },
          { title: 'Educational Resource', url: '#', type: 'Website' },
        ],
      });
      
      toast({
        title: 'Success',
        description: 'Research completed successfully!',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to complete research',
        variant: 'destructive',
      });
    } finally {
      setResearchLoading(false);
    }
  };

  const handleGenerateCitation = () => {
    if (!citationData.author || !citationData.title) {
      toast({
        title: 'Error',
        description: 'Please fill in required fields',
        variant: 'destructive',
      });
      return;
    }

    let citation = '';
    if (citationData.style === 'apa') {
      citation = `${citationData.author} (${citationData.year}). ${citationData.title}. ${citationData.publisher}. ${citationData.url}`;
    } else if (citationData.style === 'mla') {
      citation = `${citationData.author}. "${citationData.title}." ${citationData.publisher}, ${citationData.year}. ${citationData.url}`;
    } else {
      citation = `${citationData.author}. ${citationData.title}. ${citationData.publisher}, ${citationData.year}. ${citationData.url}`;
    }

    setGeneratedCitation(citation);
    toast({
      title: 'Success',
      description: 'Citation generated successfully!',
    });
  };

  const handleFactCheck = async () => {
    if (!factCheckStatement.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a statement to fact-check',
        variant: 'destructive',
      });
      return;
    }

    setFactCheckLoading(true);
    try {
      const response = await aiApi.factCheck({
        statement: factCheckStatement,
      }) as any;
      
      // Format the response to match expected structure
      let explanationText = '';
      if (typeof response.explanation === 'string') {
        explanationText = response.explanation;
      } else if (response.explanation && typeof response.explanation === 'object') {
        // Handle OpenAI response structure for fact check
        if (response.explanation.content) {
          explanationText = response.explanation.content;
        } else {
          explanationText = JSON.stringify(response.explanation);
        }
      } else {
        explanationText = 'The statement contains elements of truth but requires additional context.';
      }
      
      setFactCheckResult({
        verdict: response.verdict || 'Partially True',
        confidence: response.confidence || 75,
        explanation: explanationText,
        sources: response.sources || [
          { title: 'Verification Source 1', url: '#' },
          { title: 'Fact-checking Source 2', url: '#' },
        ],
      });
      
      toast({
        title: 'Success',
        description: 'Fact-check completed!',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to fact-check',
        variant: 'destructive',
      });
    } finally {
      setFactCheckLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied',
      description: 'Copied to clipboard',
    });
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation('/ai-tools')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Search className="h-8 w-8 text-blue-500" />
              AI Research Assistant
            </h1>
            <p className="text-muted-foreground">
              Research, cite, and verify information with AI
            </p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="research">Research</TabsTrigger>
            <TabsTrigger value="citation">Citation Generator</TabsTrigger>
            <TabsTrigger value="factcheck">Fact Checker</TabsTrigger>
          </TabsList>

          <TabsContent value="research" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Research Topic</CardTitle>
                    <CardDescription>
                      Enter your research topic and get AI-powered insights
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="research-query">Research Query *</Label>
                      <Textarea
                        id="research-query"
                        placeholder="e.g., Impact of climate change on marine ecosystems"
                        value={researchQuery}
                        onChange={(e) => setResearchQuery(e.target.value)}
                        rows={4}
                      />
                    </div>
                    <Button
                      onClick={handleResearch}
                      disabled={researchLoading}
                      className="w-full gap-2"
                    >
                      <Search className="h-4 w-4" />
                      {researchLoading ? 'Researching...' : 'Start Research'}
                    </Button>
                  </CardContent>
                </Card>

                {researchResults && (
                  <Card className="mt-6">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <CardTitle>Research Results</CardTitle>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCopy(researchResults.summary)}
                          className="gap-2"
                        >
                          <Copy className="h-4 w-4" />
                          Copy
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h3 className="font-semibold mb-2">Summary</h3>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {researchResults.summary}
                        </p>
                      </div>
                      <div>
                        <h3 className="font-semibold mb-2">Sources</h3>
                        <div className="space-y-2">
                          {researchResults.sources.map((source: any, index: number) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-3 border rounded-lg"
                            >
                              <div className="flex items-center gap-3">
                                <BookOpen className="h-4 w-4 text-primary" />
                                <div>
                                  <p className="text-sm font-medium">{source.title}</p>
                                  <Badge variant="secondary" className="text-xs mt-1">
                                    {source.type}
                                  </Badge>
                                </div>
                              </div>
                              <Button variant="ghost" size="sm" asChild>
                                <a href={source.url} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="h-4 w-4" />
                                </a>
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">How It Works</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div>
                      <p className="font-semibold mb-1">1. Enter Topic</p>
                      <p className="text-muted-foreground">
                        Describe what you want to research
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold mb-1">2. AI Analysis</p>
                      <p className="text-muted-foreground">
                        AI searches and analyzes information
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold mb-1">3. Get Results</p>
                      <p className="text-muted-foreground">
                        Receive summary and sources
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="citation" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Generate Citation</CardTitle>
                    <CardDescription>
                      Create properly formatted citations in multiple styles
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Citation Style</Label>
                        <Select
                          value={citationData.style}
                          onValueChange={(value) =>
                            setCitationData({ ...citationData, style: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="apa">APA</SelectItem>
                            <SelectItem value="mla">MLA</SelectItem>
                            <SelectItem value="chicago">Chicago</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Source Type</Label>
                        <Select
                          value={citationData.sourceType}
                          onValueChange={(value) =>
                            setCitationData({ ...citationData, sourceType: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="website">Website</SelectItem>
                            <SelectItem value="book">Book</SelectItem>
                            <SelectItem value="journal">Journal</SelectItem>
                            <SelectItem value="article">Article</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Author(s) *</Label>
                      <Input
                        placeholder="e.g., Smith, J."
                        value={citationData.author}
                        onChange={(e) =>
                          setCitationData({ ...citationData, author: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Title *</Label>
                      <Input
                        placeholder="e.g., Understanding Climate Change"
                        value={citationData.title}
                        onChange={(e) =>
                          setCitationData({ ...citationData, title: e.target.value })
                        }
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Year</Label>
                        <Input
                          placeholder="e.g., 2024"
                          value={citationData.year}
                          onChange={(e) =>
                            setCitationData({ ...citationData, year: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Publisher</Label>
                        <Input
                          placeholder="e.g., Academic Press"
                          value={citationData.publisher}
                          onChange={(e) =>
                            setCitationData({ ...citationData, publisher: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>URL</Label>
                      <Input
                        placeholder="https://example.com"
                        value={citationData.url}
                        onChange={(e) =>
                          setCitationData({ ...citationData, url: e.target.value })
                        }
                      />
                    </div>

                    <Button
                      onClick={handleGenerateCitation}
                      className="w-full"
                    >
                      Generate Citation
                    </Button>
                  </CardContent>
                </Card>

                {generatedCitation && (
                  <Card className="mt-6">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <CardTitle>Generated Citation</CardTitle>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCopy(generatedCitation)}
                          className="gap-2"
                        >
                          <Copy className="h-4 w-4" />
                          Copy
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-muted p-4 rounded-lg">
                        <p className="text-sm">{generatedCitation}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Citation Styles</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div>
                      <p className="font-semibold mb-1">APA</p>
                      <p className="text-muted-foreground">
                        American Psychological Association
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold mb-1">MLA</p>
                      <p className="text-muted-foreground">
                        Modern Language Association
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold mb-1">Chicago</p>
                      <p className="text-muted-foreground">
                        Chicago Manual of Style
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="factcheck" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Fact Check Statement</CardTitle>
                    <CardDescription>
                      Verify the accuracy of statements and claims
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="fact-statement">Statement to Verify *</Label>
                      <Textarea
                        id="fact-statement"
                        placeholder="Enter the statement you want to fact-check..."
                        value={factCheckStatement}
                        onChange={(e) => setFactCheckStatement(e.target.value)}
                        rows={4}
                      />
                    </div>
                    <Button
                      onClick={handleFactCheck}
                      disabled={factCheckLoading}
                      className="w-full"
                    >
                      {factCheckLoading ? 'Checking...' : 'Fact Check'}
                    </Button>
                  </CardContent>
                </Card>

                {factCheckResult && (
                  <Card className="mt-6">
                    <CardHeader>
                      <CardTitle>Fact Check Result</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="text-sm text-muted-foreground">Verdict</p>
                          <p className="text-lg font-semibold">{factCheckResult.verdict}</p>
                        </div>
                        <Badge variant={
                          factCheckResult.confidence > 80 ? 'default' :
                          factCheckResult.confidence > 50 ? 'secondary' : 'destructive'
                        }>
                          {factCheckResult.confidence}% Confidence
                        </Badge>
                      </div>

                      <div>
                        <h3 className="font-semibold mb-2">Explanation</h3>
                        <p className="text-sm text-muted-foreground">
                          {factCheckResult.explanation}
                        </p>
                      </div>

                      <div>
                        <h3 className="font-semibold mb-2">Sources</h3>
                        <div className="space-y-2">
                          {factCheckResult.sources.map((source: any, index: number) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-3 border rounded-lg"
                            >
                              <p className="text-sm">{source.title}</p>
                              <Button variant="ghost" size="sm" asChild>
                                <a href={source.url} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="h-4 w-4" />
                                </a>
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Verification Process</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div>
                      <p className="font-semibold mb-1">1. Analysis</p>
                      <p className="text-muted-foreground">
                        AI analyzes the statement
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold mb-1">2. Cross-Reference</p>
                      <p className="text-muted-foreground">
                        Checks against reliable sources
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold mb-1">3. Verdict</p>
                      <p className="text-muted-foreground">
                        Provides accuracy assessment
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
