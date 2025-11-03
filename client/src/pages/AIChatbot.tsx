import { useState, useRef, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { aiApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { ArrowLeft, Send, Bot, User, Sparkles, Trash2, Download, LogIn, GraduationCap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function AIChatbot() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Hello! I\'m LehrKI Assistant, your AI educational companion. I\'m here to help you with your studies, homework, and any topic you\'d like to learn about! How can I assist you today?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response: any = await aiApi.chat({
        message: input,
        conversationHistory: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });

      const assistantMessage: Message = {
        role: 'assistant',
        content: response.response || 'I apologize, but I couldn\'t generate a response. Please try again.',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to get response',
        variant: 'destructive',
      });
      
      const errorMessage: Message = {
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: 'Hello! I\'m LehrKI Assistant, your AI educational companion. I\'m here to help you with your studies, homework, and any topic you\'d like to learn about! How can I assist you today?',
        timestamp: new Date(),
      },
    ]);
    toast({
      title: 'Chat Cleared',
      description: 'Conversation history has been cleared',
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation('/ai-tools')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <Sparkles className="h-8 w-8 text-yellow-500" />
                AI Tutor Chatbot
              </h1>
              <p className="text-muted-foreground">
                Your personal AI teacher assistant for learning - Completely Free!
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleClearChat} className="gap-2">
              <Trash2 className="h-4 w-4" />
              Clear Chat
            </Button>
            <Button variant="outline" onClick={() => {
              const chatText = messages.map(m => `${m.role === 'user' ? 'You' : 'LehrKI Assistant'} (${m.timestamp.toLocaleString()}):\n${m.content}\n`).join('\n');
              const blob = new Blob([chatText], { type: 'text/plain' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `lehrki-chat-${new Date().toISOString().split('T')[0]}.txt`;
              a.click();
              URL.revokeObjectURL(url);
              toast({ title: 'Chat Downloaded', description: 'Your conversation has been saved' });
            }} className="gap-2">
              <Download className="h-4 w-4" />
              Download
            </Button>
          </div>
        </div>

        <Card className="h-[calc(100vh-280px)] flex flex-col">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                Chat with AI Tutor
              </CardTitle>
              <Badge variant="secondary">{messages.length - 1} messages</Badge>
            </div>
          </CardHeader>
          
          <CardContent className="flex-1 overflow-y-auto p-6 space-y-4">
            {!isAuthenticated && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center space-y-3">
                <p className="text-sm text-green-800">💚 Enjoy unlimited free access to AI tutoring! Login for personalized features.</p>
                <div className="flex gap-2 justify-center">
                  <Button size="sm" variant="default" onClick={() => setLocation('/login')} className="gap-2 bg-green-600 hover:bg-green-700">
                    <LogIn className="h-4 w-4" />
                    Login
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setLocation('/register')} className="border-green-300 text-green-700 hover:bg-green-50">
                    Sign Up
                  </Button>
                </div>
              </div>
            )}
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {message.role === 'assistant' && (
                  <div className="relative w-8 h-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                    <GraduationCap className="h-5 w-5 text-green-600" />
                  </div>
                )}
                
                <div
                  className={`max-w-[80%] rounded-lg p-4 ${
                    message.role === 'user'
                      ? 'bg-green-600 text-white'
                      : 'bg-muted'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  <p className="text-xs opacity-70 mt-2">
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </div>

                {message.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center shrink-0">
                    <User className="h-5 w-5 text-white" />
                  </div>
                )}
              </div>
            ))}
            
            {loading && (
              <div className="flex gap-3 justify-start">
                <div className="relative w-8 h-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                  <GraduationCap className="h-5 w-5 text-green-600 animate-pulse" />
                </div>
                <div className="bg-muted rounded-lg p-4">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-bounce" style={{ animationDuration: '1.2s' }} />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-bounce" style={{ animationDelay: '0.2s', animationDuration: '1.2s' }} />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-bounce" style={{ animationDelay: '0.4s', animationDuration: '1.2s' }} />
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </CardContent>

          <div className="border-t p-4">
            <div className="flex gap-2">
              <Input
                placeholder="Ask me anything..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="flex-1"
              />
              <Button onClick={handleSend} disabled={loading || !input.trim()} className="gap-2 bg-green-600 hover:bg-green-700">
                <Send className="h-4 w-4" />
                Send
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-green-200">
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-green-600" />
                Quick Tips
              </h3>
              <p className="text-sm text-muted-foreground">
                Be specific with your questions for better educational answers
              </p>
            </CardContent>
          </Card>
          <Card className="border-green-200">
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-green-600" />
                Multi-Subject
              </h3>
              <p className="text-sm text-muted-foreground">
                Ask about any subject - Math, Science, History, Literature, and more
              </p>
            </CardContent>
          </Card>
          <Card className="border-green-200">
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Download className="h-4 w-4 text-green-600" />
                Free Education
              </h3>
              <p className="text-sm text-muted-foreground">
                Get unlimited help with explanations, examples, and step-by-step solutions - completely free!
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
