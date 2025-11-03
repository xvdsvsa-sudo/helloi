import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { assessmentApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { GraduationCap, Plus, Calendar, Clock, FileText, CheckCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function Assessments() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [assessments, setAssessments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newAssessment, setNewAssessment] = useState({
    title: '',
    description: '',
    maxScore: 100,
    dueDate: '',
  });

  useEffect(() => {
    loadAssessments();
  }, []);

  const loadAssessments = async () => {
    try {
      setLoading(true);
      const data: any = await assessmentApi.getAll();
      setAssessments(data.assessments || mockAssessments);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load assessments',
        variant: 'destructive',
      });
      setAssessments(mockAssessments);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAssessment = async () => {
    if (!newAssessment.title || !newAssessment.description) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    try {
      await assessmentApi.create(newAssessment);
      toast({
        title: 'Success',
        description: 'Assessment created successfully!',
      });
      setShowCreateDialog(false);
      setNewAssessment({ title: '', description: '', maxScore: 100, dueDate: '' });
      loadAssessments();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create assessment',
        variant: 'destructive',
      });
    }
  };

  const mockAssessments = [
    {
      id: 1,
      title: 'Mid-Term Essay',
      description: 'Write a comprehensive essay on the topic discussed in class',
      maxScore: 100,
      dueDate: '2024-02-15',
      status: 'pending',
      submitted: false,
    },
    {
      id: 2,
      title: 'Research Project',
      description: 'Complete research project with citations and bibliography',
      maxScore: 150,
      dueDate: '2024-02-20',
      status: 'pending',
      submitted: false,
    },
    {
      id: 3,
      title: 'Lab Report',
      description: 'Submit detailed lab report with observations and conclusions',
      maxScore: 75,
      dueDate: '2024-01-30',
      status: 'graded',
      submitted: true,
      score: 68,
    },
  ];

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <GraduationCap className="h-8 w-8" />
              Assessments
            </h1>
            <p className="text-muted-foreground">
              {user?.role === 'teacher' ? 'Manage and grade assessments' : 'View and submit your assessments'}
            </p>
          </div>
          {user?.role === 'teacher' && (
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create Assessment
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Assessment</DialogTitle>
                  <DialogDescription>
                    Create a new assessment for your students
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      id="title"
                      placeholder="Enter assessment title"
                      value={newAssessment.title}
                      onChange={(e) =>
                        setNewAssessment({ ...newAssessment, title: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      placeholder="Enter assessment description"
                      value={newAssessment.description}
                      onChange={(e) =>
                        setNewAssessment({ ...newAssessment, description: e.target.value })
                      }
                      rows={4}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="maxScore">Max Score</Label>
                      <Input
                        id="maxScore"
                        type="number"
                        value={newAssessment.maxScore}
                        onChange={(e) =>
                          setNewAssessment({
                            ...newAssessment,
                            maxScore: parseInt(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dueDate">Due Date</Label>
                      <Input
                        id="dueDate"
                        type="date"
                        value={newAssessment.dueDate}
                        onChange={(e) =>
                          setNewAssessment({ ...newAssessment, dueDate: e.target.value })
                        }
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateAssessment}>Create Assessment</Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {assessments.map((assessment) => (
            <Card key={assessment.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{assessment.title}</CardTitle>
                    <CardDescription className="mt-2">
                      {assessment.description}
                    </CardDescription>
                  </div>
                  <Badge
                    variant={
                      assessment.status === 'graded'
                        ? 'default'
                        : assessment.submitted
                        ? 'secondary'
                        : 'outline'
                    }
                  >
                    {assessment.status === 'graded'
                      ? 'Graded'
                      : assessment.submitted
                      ? 'Submitted'
                      : 'Pending'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Due: {new Date(assessment.dueDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FileText className="h-4 w-4" />
                    <span>Max Score: {assessment.maxScore} points</span>
                  </div>
                  {assessment.status === 'graded' && (
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="font-semibold">
                        Score: {assessment.score}/{assessment.maxScore}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  {user?.role === 'student' && !assessment.submitted && (
                    <Button className="flex-1" size="sm">
                      Submit
                    </Button>
                  )}
                  {user?.role === 'student' && assessment.submitted && (
                    <Button className="flex-1" variant="outline" size="sm">
                      View Submission
                    </Button>
                  )}
                  {user?.role === 'teacher' && (
                    <>
                      <Button className="flex-1" variant="outline" size="sm">
                        View
                      </Button>
                      <Button className="flex-1" size="sm">
                        Grade
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {assessments.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <GraduationCap className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No assessments yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                {user?.role === 'teacher'
                  ? 'Create your first assessment to get started'
                  : 'No assessments have been assigned yet'}
              </p>
              {user?.role === 'teacher' && (
                <Button onClick={() => setShowCreateDialog(true)}>
                  Create Assessment
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
