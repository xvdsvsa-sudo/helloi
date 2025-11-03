import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Send, Plus, Search, MessageSquare, User, Clock } from 'lucide-react';

// Mock data for demonstration
const mockConversations = [
  {
    id: 1,
    participantId: 101,
    participantName: 'Dr. Sarah Johnson',
    participantRole: 'teacher',
    participantAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    subject: 'Quiz Performance Feedback',
    lastMessage: 'Great job on the last quiz! Your understanding of photosynthesis is excellent.',
    lastMessageTime: '2 hours ago',
    unread: true,
    messages: [
      {
        id: 1,
        senderId: 101,
        senderName: 'Dr. Sarah Johnson',
        senderRole: 'teacher',
        content: 'Hi! I wanted to discuss your recent quiz performance.',
        timestamp: '2024-01-15 10:30 AM',
      },
      {
        id: 2,
        senderId: 1,
        senderName: 'You',
        senderRole: 'student',
        content: 'Hi Dr. Johnson! Thank you for reaching out. I would love to hear your feedback.',
        timestamp: '2024-01-15 10:45 AM',
      },
      {
        id: 3,
        senderId: 101,
        senderName: 'Dr. Sarah Johnson',
        senderRole: 'teacher',
        content: 'Great job on the last quiz! Your understanding of photosynthesis is excellent. However, I noticed you struggled with the cellular respiration questions. Would you like some additional resources?',
        timestamp: '2024-01-15 11:00 AM',
      },
    ],
  },
  {
    id: 2,
    participantId: 102,
    participantName: 'Mr. James Wilson',
    participantRole: 'teacher',
    participantAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=James',
    subject: 'Assignment Submission',
    lastMessage: 'Please submit your essay by Friday.',
    lastMessageTime: '1 day ago',
    unread: false,
    messages: [
      {
        id: 1,
        senderId: 102,
        senderName: 'Mr. James Wilson',
        senderRole: 'teacher',
        content: 'Hi! Just a reminder about the upcoming essay assignment.',
        timestamp: '2024-01-14 2:30 PM',
      },
      {
        id: 2,
        senderId: 1,
        senderName: 'You',
        senderRole: 'student',
        content: 'Thank you for the reminder. I will submit it by Friday.',
        timestamp: '2024-01-14 3:00 PM',
      },
      {
        id: 3,
        senderId: 102,
        senderName: 'Mr. James Wilson',
        senderRole: 'teacher',
        content: 'Perfect! Please submit your essay by Friday.',
        timestamp: '2024-01-14 3:15 PM',
      },
    ],
  },
  {
    id: 3,
    participantId: 103,
    participantName: 'Ms. Emily Chen',
    participantRole: 'teacher',
    participantAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
    subject: 'Math Tutoring Session',
    lastMessage: 'Would you like to schedule a tutoring session?',
    lastMessageTime: '3 days ago',
    unread: false,
    messages: [
      {
        id: 1,
        senderId: 103,
        senderName: 'Ms. Emily Chen',
        senderRole: 'teacher',
        content: 'Hi! I noticed you might benefit from some extra help with calculus. Would you like to schedule a tutoring session?',
        timestamp: '2024-01-13 9:00 AM',
      },
    ],
  },
];

export default function Messages() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [conversations, setConversations] = useState(mockConversations);
  const [selectedConversation, setSelectedConversation] = useState(mockConversations[0]);
  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewMessageDialog, setShowNewMessageDialog] = useState(false);
  const [newMessageForm, setNewMessageForm] = useState({
    recipientName: '',
    subject: '',
    message: '',
  });
  const [sending, setSending] = useState(false);

  const filteredConversations = conversations.filter(
    (conv) =>
      conv.participantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendMessage = async () => {
    if (!messageText.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a message',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSending(true);
      // Simulate sending message
      await new Promise((resolve) => setTimeout(resolve, 500));

      const newMessage = {
        id: selectedConversation.messages.length + 1,
        senderId: user?.id || 1,
        senderName: 'You',
        senderRole: 'student',
        content: messageText,
        timestamp: new Date().toLocaleString(),
      };

      setSelectedConversation({
        ...selectedConversation,
        messages: [...selectedConversation.messages, newMessage],
        lastMessage: messageText,
        lastMessageTime: 'just now',
      });

      setMessageText('');
      toast({
        title: 'Success',
        description: 'Message sent successfully',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to send message',
        variant: 'destructive',
      });
    } finally {
      setSending(false);
    }
  };

  const handleNewMessage = async () => {
    if (!newMessageForm.recipientName || !newMessageForm.subject || !newMessageForm.message) {
      toast({
        title: 'Error',
        description: 'Please fill in all fields',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSending(true);
      // Simulate creating new conversation
      await new Promise((resolve) => setTimeout(resolve, 500));

      const newConversation = {
        id: conversations.length + 1,
        participantId: 100 + conversations.length,
        participantName: newMessageForm.recipientName,
        participantRole: 'teacher',
        participantAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newMessageForm.recipientName}`,
        subject: newMessageForm.subject,
        lastMessage: newMessageForm.message,
        lastMessageTime: 'just now',
        unread: false,
        messages: [
          {
            id: 1,
            senderId: user?.id || 1,
            senderName: 'You',
            senderRole: 'student',
            content: newMessageForm.message,
            timestamp: new Date().toLocaleString(),
          },
        ],
      };

      setConversations([newConversation, ...conversations]);
      setSelectedConversation(newConversation);
      setShowNewMessageDialog(false);
      setNewMessageForm({ recipientName: '', subject: '', message: '' });

      toast({
        title: 'Success',
        description: 'Message sent successfully',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to send message',
        variant: 'destructive',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Messages</h1>
            <p className="text-muted-foreground">
              Communicate with your teachers and get feedback
            </p>
          </div>
          <Dialog open={showNewMessageDialog} onOpenChange={setShowNewMessageDialog}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New Message
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Send New Message</DialogTitle>
                <DialogDescription>
                  Send a message to your teacher
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Teacher Name</label>
                  <Input
                    placeholder="e.g., Dr. Sarah Johnson"
                    value={newMessageForm.recipientName}
                    onChange={(e) =>
                      setNewMessageForm({
                        ...newMessageForm,
                        recipientName: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Subject</label>
                  <Input
                    placeholder="e.g., Quiz Performance"
                    value={newMessageForm.subject}
                    onChange={(e) =>
                      setNewMessageForm({
                        ...newMessageForm,
                        subject: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Message</label>
                  <Textarea
                    placeholder="Type your message here..."
                    value={newMessageForm.message}
                    onChange={(e) =>
                      setNewMessageForm({
                        ...newMessageForm,
                        message: e.target.value,
                      })
                    }
                    rows={4}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowNewMessageDialog(false)}
                >
                  Cancel
                </Button>
                <Button onClick={handleNewMessage} disabled={sending}>
                  {sending ? 'Sending...' : 'Send'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[600px]">
          {/* Conversations List */}
          <div className="lg:col-span-1 border rounded-lg overflow-hidden flex flex-col">
            <div className="p-4 border-b">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search conversations..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <ScrollArea className="flex-1">
              <div className="space-y-1 p-2">
                {filteredConversations.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No conversations found</p>
                  </div>
                ) : (
                  filteredConversations.map((conv) => (
                    <button
                      key={conv.id}
                      onClick={() => setSelectedConversation(conv)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        selectedConversation?.id === conv.id
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-muted'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-sm truncate">
                            {conv.participantName}
                          </div>
                          <div className="text-xs opacity-75 truncate">
                            {conv.subject}
                          </div>
                        </div>
                        {conv.unread && (
                          <Badge className="flex-shrink-0 h-5 w-5 p-0 flex items-center justify-center">
                            1
                          </Badge>
                        )}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-3 border rounded-lg overflow-hidden flex flex-col">
            {selectedConversation ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b bg-muted/50">
                  <div className="flex items-center gap-3">
                    <img
                      src={selectedConversation.participantAvatar}
                      alt={selectedConversation.participantName}
                      className="h-10 w-10 rounded-full"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold">
                        {selectedConversation.participantName}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {selectedConversation.subject}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {selectedConversation.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${
                          msg.senderRole === 'student' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            msg.senderRole === 'student'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted'
                          }`}
                        >
                          <p className="text-sm">{msg.content}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {msg.timestamp}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                {/* Message Input */}
                <div className="p-4 border-t">
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Type your message..."
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && e.ctrlKey) {
                          handleSendMessage();
                        }
                      }}
                      rows={2}
                      className="resize-none"
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={sending || !messageText.trim()}
                      className="gap-2"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Press Ctrl+Enter to send
                  </p>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">
                    Select a conversation to start messaging
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
