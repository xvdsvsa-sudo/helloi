import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { Plus, Users, BookOpen, Calendar } from 'lucide-react';

export default function ClassManagement() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [showDialog, setShowDialog] = useState(false);
  const [classes, setClasses] = useState([
    { id: 1, name: 'Math 101', subject: 'Mathematics', grade: '10th', students: 25, schedule: 'Mon, Wed, Fri 9:00 AM' },
    { id: 2, name: 'Science 201', subject: 'Science', grade: '11th', students: 30, schedule: 'Tue, Thu 10:00 AM' },
    { id: 3, name: 'English 301', subject: 'English', grade: '12th', students: 20, schedule: 'Mon, Wed 2:00 PM' },
  ]);
  const [newClass, setNewClass] = useState({ name: '', subject: '', grade: '', schedule: '' });

  const handleCreate = () => {
    if (!newClass.name || !newClass.subject) {
      toast({ title: 'Error', description: 'Please fill required fields', variant: 'destructive' });
      return;
    }
    setClasses([...classes, { ...newClass, id: classes.length + 1, students: 0 }]);
    setNewClass({ name: '', subject: '', grade: '', schedule: '' });
    setShowDialog(false);
    toast({ title: 'Success', description: 'Class created successfully' });
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Class Management</h1>
            <p className="text-muted-foreground">Manage your classes and students</p>
          </div>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" />Create Class</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create New Class</DialogTitle></DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Class Name *</Label>
                  <Input value={newClass.name} onChange={(e) => setNewClass({ ...newClass, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Subject *</Label>
                  <Input value={newClass.subject} onChange={(e) => setNewClass({ ...newClass, subject: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Grade</Label>
                  <Input value={newClass.grade} onChange={(e) => setNewClass({ ...newClass, grade: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Schedule</Label>
                  <Input value={newClass.schedule} onChange={(e) => setNewClass({ ...newClass, schedule: e.target.value })} />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
                <Button onClick={handleCreate}>Create</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader><CardTitle className="text-sm">Total Classes</CardTitle></CardHeader>
            <CardContent><div className="text-2xl font-bold">{classes.length}</div></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Total Students</CardTitle></CardHeader>
            <CardContent><div className="text-2xl font-bold">{classes.reduce((acc, c) => acc + c.students, 0)}</div></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Avg Class Size</CardTitle></CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(classes.reduce((acc, c) => acc + c.students, 0) / classes.length).toFixed(0)}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {classes.map((cls) => (
            <Card key={cls.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setLocation(`/classes/${cls.id}`)}>
              <CardHeader>
                <CardTitle>{cls.name}</CardTitle>
                <div className="flex gap-2">
                  <Badge variant="secondary">{cls.subject}</Badge>
                  {cls.grade && <Badge variant="outline">{cls.grade}</Badge>}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>{cls.students} students</span>
                </div>
                {cls.schedule && (
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>{cls.schedule}</span>
                  </div>
                )}
                <Button variant="outline" size="sm" className="w-full">View Details</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
}
