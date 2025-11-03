import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useLocation, useRoute } from 'wouter';
import { ArrowLeft, Plus, Trash2, Mail, BarChart3 } from 'lucide-react';

export default function ClassDetail() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [, params] = useRoute('/classes/:id');
  const [showDialog, setShowDialog] = useState(false);
  const [classInfo] = useState({ name: 'Math 101', subject: 'Mathematics', grade: '10th', schedule: 'Mon, Wed, Fri 9:00 AM' });
  const [students, setStudents] = useState([
    { id: 1, name: 'John Doe', email: 'john@example.com', average: 85 },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', average: 92 },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', average: 78 },
  ]);
  const [newStudent, setNewStudent] = useState({ name: '', email: '' });

  const handleAddStudent = () => {
    if (!newStudent.name || !newStudent.email) {
      toast({ title: 'Error', description: 'Please fill all fields', variant: 'destructive' });
      return;
    }
    setStudents([...students, { ...newStudent, id: students.length + 1, average: 0 }]);
    setNewStudent({ name: '', email: '' });
    setShowDialog(false);
    toast({ title: 'Success', description: 'Student added successfully' });
  };

  const handleRemoveStudent = (id: number) => {
    setStudents(students.filter(s => s.id !== id));
    toast({ title: 'Success', description: 'Student removed' });
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation('/classes')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{classInfo.name}</h1>
            <p className="text-muted-foreground">{classInfo.subject} • {classInfo.grade}</p>
          </div>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" />Add Student</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Student</DialogTitle></DialogHeader>
              <div className="space-y-4 py-4">
                <Input placeholder="Student Name" value={newStudent.name} onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })} />
                <Input placeholder="Email" type="email" value={newStudent.email} onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })} />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
                <Button onClick={handleAddStudent}>Add</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader><CardTitle className="text-sm">Total Students</CardTitle></CardHeader>
            <CardContent><div className="text-2xl font-bold">{students.length}</div></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Class Average</CardTitle></CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {students.length > 0 ? (students.reduce((acc, s) => acc + s.average, 0) / students.length).toFixed(1) : 0}%
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Schedule</CardTitle></CardHeader>
            <CardContent><div className="text-sm">{classInfo.schedule}</div></CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle>Students</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {students.map((student) => (
                <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-semibold">{student.name}</p>
                    <p className="text-sm text-muted-foreground">{student.email}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Average</p>
                      <p className="text-xl font-bold">{student.average}%</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setLocation(`/messages?student=${student.id}`)}>
                      <Mail className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setLocation(`/students/${student.id}`)}>
                      <BarChart3 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleRemoveStudent(student.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
