import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Megaphone, Users, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function Announcements() {
  const { toast } = useToast();
  const [showDialog, setShowDialog] = useState(false);
  const [announcements, setAnnouncements] = useState([
    { id: 1, title: 'Quiz Next Week', message: 'Math quiz scheduled for Monday', target: 'Math 101', date: '2025-01-10', sent: true },
    { id: 2, title: 'Assignment Due', message: 'Science assignment due Friday', target: 'Science 201', date: '2025-01-12', sent: true },
  ]);
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', message: '', target: 'all' });

  const handleSend = () => {
    if (!newAnnouncement.title || !newAnnouncement.message) {
      toast({ title: 'Error', description: 'Please fill all fields', variant: 'destructive' });
      return;
    }
    setAnnouncements([{ ...newAnnouncement, id: announcements.length + 1, date: new Date().toISOString().split('T')[0], sent: true }, ...announcements]);
    setNewAnnouncement({ title: '', message: '', target: 'all' });
    setShowDialog(false);
    toast({ title: 'Success', description: 'Announcement sent successfully' });
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Announcements</h1>
            <p className="text-muted-foreground">Send announcements to your classes</p>
          </div>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" />New Announcement</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create Announcement</DialogTitle></DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Title *</Label>
                  <Input value={newAnnouncement.title} onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Message *</Label>
                  <Textarea value={newAnnouncement.message} onChange={(e) => setNewAnnouncement({ ...newAnnouncement, message: e.target.value })} rows={4} />
                </div>
                <div className="space-y-2">
                  <Label>Send To</Label>
                  <Select value={newAnnouncement.target} onValueChange={(v) => setNewAnnouncement({ ...newAnnouncement, target: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Classes</SelectItem>
                      <SelectItem value="Math 101">Math 101</SelectItem>
                      <SelectItem value="Science 201">Science 201</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
                <Button onClick={handleSend}>Send</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader><CardTitle className="text-sm">Total Sent</CardTitle></CardHeader>
            <CardContent><div className="text-2xl font-bold">{announcements.length}</div></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">This Week</CardTitle></CardHeader>
            <CardContent><div className="text-2xl font-bold">2</div></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Recipients</CardTitle></CardHeader>
            <CardContent><div className="text-2xl font-bold">55</div></CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle>Recent Announcements</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {announcements.map((ann) => (
                <div key={ann.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Megaphone className="h-5 w-5 text-primary" />
                      <h3 className="font-semibold">{ann.title}</h3>
                    </div>
                    <Badge className="bg-green-500">Sent</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{ann.message}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>{ann.target}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(ann.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
