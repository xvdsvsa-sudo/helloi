import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Loader2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface AIToolPanelProps {
  title: string;
  description: string;
  inputPlaceholder: string;
  onGenerate?: (input: string, options: Record<string, string>) => void;
  options?: Array<{ label: string; key: string; values: string[] }>;
  tokenCost?: number;
}

export function AIToolPanel({
  title,
  description,
  inputPlaceholder,
  onGenerate,
  options = [],
  tokenCost = 10,
}: AIToolPanelProps) {
  const [input, setInput] = useState('');
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState('');

  const handleGenerate = async () => {
    setIsLoading(true);
    console.log('Generating AI content with:', { input, options: selectedOptions });
    
    setTimeout(() => {
      setResult(`AI-generated result based on your input:\n\n"${input}"\n\nThis is a sample response demonstrating the AI capability. In the full application, this would connect to OpenAI API.`);
      setIsLoading(false);
    }, 2000);

    if (onGenerate) {
      onGenerate(input, selectedOptions);
    }
  };

  return (
    <Card className="p-6 border-primary/20" data-testid="card-ai-tool">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-xl font-semibold">{title}</h3>
            <Badge variant="default" className="gap-1">
              <Sparkles className="h-3 w-3" />
              AI
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Badge variant="outline" className="text-xs">
          {tokenCost} tokens
        </Badge>
      </div>

      <div className="space-y-4">
        {options.map((option) => (
          <div key={option.key}>
            <label className="text-sm font-medium mb-2 block">{option.label}</label>
            <Select
              value={selectedOptions[option.key]}
              onValueChange={(value) => setSelectedOptions(prev => ({ ...prev, [option.key]: value }))}
            >
              <SelectTrigger data-testid={`select-${option.key}`}>
                <SelectValue placeholder={`Select ${option.label.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {option.values.map((val) => (
                  <SelectItem key={val} value={val}>{val}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}

        <div>
          <label className="text-sm font-medium mb-2 block">Input</label>
          <Textarea
            placeholder={inputPlaceholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[120px]"
            data-testid="textarea-ai-input"
          />
        </div>

        <Button
          onClick={handleGenerate}
          disabled={!input || isLoading}
          className="w-full gap-2"
          data-testid="button-generate"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate with AI
            </>
          )}
        </Button>

        {result && (
          <div className="mt-4 p-4 bg-muted rounded-md">
            <p className="text-sm font-medium mb-2">Result:</p>
            <p className="text-sm whitespace-pre-wrap" data-testid="text-ai-result">{result}</p>
          </div>
        )}
      </div>
    </Card>
  );
}
