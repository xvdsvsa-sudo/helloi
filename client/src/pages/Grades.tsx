import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Award, Download, Filter, TrendingUp, TrendingDown, Minus, MessageSquare } from "lucide-react";

export default function Grades() {
  const [filterSubject, setFilterSubject] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [grades] = useState([
    {
      id: 1,
      quiz: 'Mathematics Quiz - Chapter 5',
      subject: 'Mathematics',
      score: 92,
      maxScore: 100,
      date: '2025-10-28',
      feedback: 'Excellent work! Keep it up.',
      teacher: 'Mr. Johnson',
      trend: 'up',
    },
    {
      id: 2,
      quiz: 'Science Assessment - Physics',
      subject: 'Science',
      score: 85,
      maxScore: 100,
      date: '2025-10-25',
      feedback: 'Good understanding of concepts.',
      teacher: 'Ms. Smith',
      trend: 'up',
    },
    {
      id: 3,
      quiz: 'History Test - World War II',
      subject: 'History',
      score: 78,
      maxScore: 100,
      date: '2025-10-22',
      feedback: 'Review Chapter 3-5 for better understanding.',
      teacher: 'Dr. Williams',
      trend: 'down',
    },
    {
      id: 4,
      quiz: 'English Literature - Poetry',
      subject: 'English',
      score: 88,
      maxScore: 100,
      date: '2025-10-20',
      feedback: 'Great analysis of the poems!',
      teacher: 'Mrs. Brown',
      trend: 'same',
    },
    {
      id: 5,
      quiz: 'Mathematics Quiz - Algebra',
      subject: 'Mathematics',
      score: 95,
      maxScore: 100,
      date: '2025-10-18',
      feedback: 'Perfect! Outstanding performance.',
      teacher: 'Mr. Johnson',
      trend: 'up',
    },
  ]);

  const subjects = ['all', 'Mathematics', 'Science', 'History', 'English'];

  const filteredGrades = grades.filter(grade => {
    const matchesSubject = filterSubject === 'all' || grade.subject === filterSubject;
    const matchesSearch = grade.quiz.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  const averageScore = grades.reduce((acc, g) => acc + (g.score / g.maxScore) * 100, 0) / grades.length;
  const totalQuizzes = grades.length;
  const passedQuizzes = grades.filter(g => (g.score / g.maxScore) * 100 >= 60).length;

  const getScoreColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600 dark:text-green-400';
    if (percentage >= 75) return 'text-blue-600 dark:text-blue-400';
    if (percentage >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBadge = (percentage: number) => {
    if (percentage >= 90) return { variant: 'default' as const, label: 'Excellent' };
    if (percentage >= 75) return { variant: 'secondary' as const, label: 'Good' };
    if (percentage >= 60) return { variant: 'outline' as const, label: 'Pass' };
    return { variant: 'destructive' as const, label: 'Needs Improvement' };
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Grades & Reports</h1>
            <p className="text-muted-foreground">View your quiz scores and teacher feedback</p>
          </div>
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Download Report
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{averageScore.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">Across all subjects</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Quizzes</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalQuizzes}</div>
              <p className="text-xs text-muted-foreground">Completed assessments</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pass Rate</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{((passedQuizzes / totalQuizzes) * 100).toFixed(0)}%</div>
              <p className="text-xs text-muted-foreground">{passedQuizzes} of {totalQuizzes} passed</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filter Grades
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search quizzes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={filterSubject} onValueChange={setFilterSubject}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map(subject => (
                    <SelectItem key={subject} value={subject}>
                      {subject === 'all' ? 'All Subjects' : subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Grades List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Grades</CardTitle>
            <CardDescription>Detailed view of all your quiz results</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredGrades.map((grade) => {
                const percentage = (grade.score / grade.maxScore) * 100;
                const scoreBadge = getScoreBadge(percentage);
                
                return (
                  <div key={grade.id} className="p-4 border rounded-lg hover:bg-accent transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{grade.quiz}</h3>
                          <Badge variant="outline">{grade.subject}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {grade.teacher} • {new Date(grade.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getScoreColor(percentage)}`}>
                          {grade.score}/{grade.maxScore}
                        </div>
                        <div className="flex items-center gap-2 justify-end mt-1">
                          <Badge variant={scoreBadge.variant}>{scoreBadge.label}</Badge>
                          {grade.trend === 'up' && <TrendingUp className="h-4 w-4 text-green-500" />}
                          {grade.trend === 'down' && <TrendingDown className="h-4 w-4 text-red-500" />}
                          {grade.trend === 'same' && <Minus className="h-4 w-4 text-gray-500" />}
                        </div>
                      </div>
                    </div>
                    
                    {grade.feedback && (
                      <div className="mt-3 p-3 bg-muted rounded-lg">
                        <div className="flex items-start gap-2">
                          <MessageSquare className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium">Teacher Feedback:</p>
                            <p className="text-sm text-muted-foreground mt-1">{grade.feedback}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* AI Performance Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-yellow-500" />
              AI Performance Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                <h4 className="font-semibold text-green-700 dark:text-green-400 mb-2">Strengths</h4>
                <p className="text-sm">You consistently perform well in Mathematics and Science. Your problem-solving skills are excellent!</p>
              </div>
              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <h4 className="font-semibold text-blue-700 dark:text-blue-400 mb-2">Areas to Improve</h4>
                <p className="text-sm">Focus more on History topics. Consider reviewing your notes and using the AI Study Tools for better retention.</p>
              </div>
              <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                <h4 className="font-semibold text-purple-700 dark:text-purple-400 mb-2">Next Goals</h4>
                <p className="text-sm">Aim to maintain your Math scores above 90% and improve History scores to 85% or higher.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
