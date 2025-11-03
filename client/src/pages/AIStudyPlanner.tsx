import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { aiApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { ArrowLeft, Sparkles, Calendar, Clock, BookOpen, Zap, Download } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface StudySession {
  day: string;
  date: string;
  sessions: {
    time: string;
    subject: string;
    topic: string;
    duration: number;
    activities: string[];
  }[];
}

export default function AIStudyPlanner() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [formData, setFormData] = useState({
    subjects: '',
    availableHours: 2,
    deadline: '',
    preferences: 'balanced',
  });

  const [schedule, setSchedule] = useState<StudySession[] | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerateSchedule = async () => {
    if (!formData.subjects.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter at least one subject',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.deadline) {
      toast({
        title: 'Error',
        description: 'Please select a deadline',
        variant: 'destructive',
      });
      return;
    }

    try {
      setLoading(true);
      const subjects = formData.subjects.split(',').map((s) => s.trim());
      const daysUntilDeadline = Math.ceil(
        (new Date(formData.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      );
      
      const generatedSchedule = generateMockSchedule(subjects, daysUntilDeadline, formData.availableHours, formData.preferences);
      
      setSchedule(generatedSchedule);
      toast({
        title: 'Success',
        description: 'Study schedule generated successfully!',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to generate schedule',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const generateMockSchedule = (subjects: string[], days: number, hoursPerDay: number, preference: string): StudySession[] => {
    const schedule: StudySession[] = [];
    const daysToShow = Math.min(days, 7);
    const sessionDuration = preference === 'intensive' ? 90 : preference === 'spaced' ? 45 : 60;
    
    for (let i = 0; i < daysToShow; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
      const dateStr = date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
      
      const sessionsPerDay = Math.floor((hoursPerDay * 60) / sessionDuration);
      const sessions = [];
      
      for (let j = 0; j < sessionsPerDay; j++) {
        const subject = subjects[j % subjects.length];
        const startHour = 9 + Math.floor((j * sessionDuration) / 60);
        const startMin = (j * sessionDuration) % 60;
        const endHour = startHour + Math.floor(sessionDuration / 60);
        const endMin = (startMin + (sessionDuration % 60)) % 60;
        
        sessions.push({
          time: `${String(startHour).padStart(2, '0')}:${String(startMin).padStart(2, '0')} - ${String(endHour).padStart(2, '0')}:${String(endMin).padStart(2, '0')}`,
          subject: subject,
          topic: `${subject} - Session ${j + 1}`,
          duration: sessionDuration,
          activities: [
            'Review previous material',
            'Study new concepts',
            'Practice exercises',
            'Take notes and summarize',
          ],
        });
      }
      
      schedule.push({
        day: dayName,
        date: dateStr,
        sessions,
      });
    }
    
    return schedule;
  };

  const handleDownloadSchedule = () => {
    if (schedule) {
      const scheduleText = schedule
        .map(
          (day) =>
            `${day.day} (${day.date})\n` +
            day.sessions
              .map(
                (session) =>
                  `  ${session.time} - ${session.subject}: ${session.topic} (${session.duration}min)\n` +
                  `    Activities: ${session.activities.join(', ')}`
              )
              .join('\n')
        )
        .join('\n\n');

      const element = document.createElement('a');
      const file = new Blob([scheduleText], { type: 'text/plain' });
      element.href = URL.createObjectURL(file);
      element.download = 'study-schedule.txt';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      toast({
        title: 'Downloaded',
        description: 'Study schedule downloaded successfully',
      });
    }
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
              AI Study Planner
            </h1>
            <p className="text-muted-foreground">
              Create personalized study schedules powered by AI
            </p>
          </div>
        </div>

        {!schedule ? (
          // Planner Form
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Create Your Study Schedule</CardTitle>
                  <CardDescription>
                    Tell us about your study goals and we'll create a personalized schedule
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Subjects */}
                  <div className="space-y-2">
                    <Label htmlFor="subjects">Subjects to Study *</Label>
                    <Input
                      id="subjects"
                      placeholder="e.g., Mathematics, Physics, Chemistry"
                      value={formData.subjects}
                      onChange={(e) =>
                        setFormData({ ...formData, subjects: e.target.value })
                      }
                    />
                    <p className="text-sm text-muted-foreground">
                      Separate multiple subjects with commas
                    </p>
                  </div>

                  {/* Available Hours */}
                  <div className="space-y-2">
                    <Label htmlFor="hours">Available Study Hours Per Day</Label>
                    <div className="flex items-center gap-4">
                      <Input
                        id="hours"
                        type="number"
                        min="0.5"
                        max="12"
                        step="0.5"
                        value={formData.availableHours}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            availableHours: parseFloat(e.target.value),
                          })
                        }
                        className="w-24"
                      />
                      <span className="text-sm text-muted-foreground">hours</span>
                    </div>
                  </div>

                  {/* Deadline */}
                  <div className="space-y-2">
                    <Label htmlFor="deadline">Study Deadline *</Label>
                    <Input
                      id="deadline"
                      type="date"
                      value={formData.deadline}
                      onChange={(e) =>
                        setFormData({ ...formData, deadline: e.target.value })
                      }
                    />
                    <p className="text-sm text-muted-foreground">
                      When do you need to be ready?
                    </p>
                  </div>

                  {/* Study Preferences */}
                  <div className="space-y-3">
                    <Label>Study Preferences</Label>
                    <div className="space-y-2">
                      {[
                        {
                          value: 'intensive',
                          label: 'Intensive',
                          description: 'Deep focus, longer sessions',
                        },
                        {
                          value: 'balanced',
                          label: 'Balanced',
                          description: 'Mix of focus and breaks',
                        },
                        {
                          value: 'spaced',
                          label: 'Spaced Repetition',
                          description: 'Multiple short sessions',
                        },
                      ].map((pref) => (
                        <div key={pref.value} className="flex items-center gap-3">
                          <input
                            type="radio"
                            id={pref.value}
                            name="preferences"
                            value={pref.value}
                            checked={formData.preferences === pref.value}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                preferences: e.target.value,
                              })
                            }
                            className="rounded-full"
                          />
                          <div>
                            <Label htmlFor={pref.value} className="cursor-pointer font-medium">
                              {pref.label}
                            </Label>
                            <p className="text-sm text-muted-foreground">
                              {pref.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Generate Button */}
                  <Button
                    onClick={handleGenerateSchedule}
                    disabled={loading}
                    className="w-full gap-2"
                    size="lg"
                  >
                    <Sparkles className="h-4 w-4" />
                    {loading ? 'Generating Schedule...' : 'Generate Schedule'}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Info Section */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Zap className="h-5 w-5 text-yellow-500" />
                    Smart Features
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div>
                    <p className="font-semibold mb-1">📚 Subject Balance</p>
                    <p className="text-muted-foreground">
                      Automatically balances time across subjects
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold mb-1">⏰ Time Optimization</p>
                    <p className="text-muted-foreground">
                      Optimizes study sessions based on your availability
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold mb-1">🎯 Goal-Oriented</p>
                    <p className="text-muted-foreground">
                      Tailored to your deadline and learning style
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold mb-1">✓ Flexible</p>
                    <p className="text-muted-foreground">
                      Easily adjust and customize your schedule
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
                      <Badge>50</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Your current balance: 2,300 tokens
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          // Schedule Display
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>Your Personalized Study Schedule</CardTitle>
                    <CardDescription>
                      Follow this schedule to prepare effectively
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setSchedule(null)}
                    >
                      Back
                    </Button>
                    <Button onClick={handleDownloadSchedule} className="gap-2">
                      <Download className="h-4 w-4" />
                      Download
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Schedule Overview */}
            <Card>
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Duration
                    </p>
                    <p className="font-semibold">{schedule.length} days</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      Daily Hours
                    </p>
                    <p className="font-semibold">{formData.availableHours}h</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <BookOpen className="h-4 w-4" />
                      Subjects
                    </p>
                    <p className="font-semibold">
                      {formData.subjects.split(',').length}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Sessions</p>
                    <p className="font-semibold">
                      {schedule.reduce((acc, day) => acc + day.sessions.length, 0)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Daily Schedules */}
            <Tabs defaultValue={`day-0`} className="w-full">
              <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
                {schedule.map((day, index) => (
                  <TabsTrigger key={index} value={`day-${index}`}>
                    <div className="text-center">
                      <div className="text-xs font-semibold">{day.day}</div>
                      <div className="text-xs text-muted-foreground">{day.date}</div>
                    </div>
                  </TabsTrigger>
                ))}
              </TabsList>

              {schedule.map((day, dayIndex) => (
                <TabsContent key={dayIndex} value={`day-${dayIndex}`} className="space-y-4">
                  <h3 className="text-xl font-bold">
                    {day.day} - {day.date}
                  </h3>
                  {day.sessions.map((session, sessionIndex) => (
                    <Card key={sessionIndex}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg">
                              {session.subject}
                            </CardTitle>
                            <CardDescription>{session.topic}</CardDescription>
                          </div>
                          <div className="text-right">
                            <Badge>{session.time}</Badge>
                            <p className="text-sm text-muted-foreground mt-1">
                              {session.duration} min
                            </p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div>
                          <p className="text-sm font-semibold mb-2">Activities:</p>
                          <ul className="space-y-1">
                            {session.activities.map((activity, i) => (
                              <li key={i} className="text-sm flex items-start gap-2">
                                <span className="text-primary mt-1">✓</span>
                                {activity}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>
              ))}
            </Tabs>

            {/* Action Buttons */}
            <div className="flex gap-2 justify-center">
              <Button
                variant="outline"
                onClick={() => setSchedule(null)}
              >
                Create New Schedule
              </Button>
              <Button onClick={handleDownloadSchedule} className="gap-2">
                <Download className="h-4 w-4" />
                Download Schedule
              </Button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
