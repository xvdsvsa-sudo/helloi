import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Download, Filter, Award } from 'lucide-react';

export default function GradeBook() {
  const { toast } = useToast();
  const [filterClass, setFilterClass] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [grades, setGrades] = useState([
    { id: 1, studentName: 'John Doe', class: 'Math 101', quiz1: 85, quiz2: 92, quiz3: 78, average: 85 },
    { id: 2, studentName: 'Jane Smith', class: 'Math 101', quiz1: 95, quiz2: 88, quiz3: 91, average: 91.3 },
    { id: 3, studentName: 'Bob Johnson', class: 'Science 201', quiz1: 72, quiz2: 80, quiz3: 85, average: 79 },
  ]);

  const filteredGrades = grades.filter(g => 
    (filterClass === 'all' || g.class === filterClass) &&
    g.studentName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const exportGrades = () => {
    const csv = [
      ['Student', 'Class', 'Quiz 1', 'Quiz 2', 'Quiz 3', 'Average'],
      ...filteredGrades.map(g => [g.studentName, g.class, g.quiz1, g.quiz2, g.quiz3, g.average])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'grades.csv';
    a.click();
    toast({ title: 'Success', description: 'Grades exported successfully' });
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Grade Book</h1>
            <p className="text-muted-foreground">Manage and track student grades</p>
          </div>
          <Button onClick={exportGrades}><Download className="h-4 w-4 mr-2" />Export CSV</Button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader><CardTitle className="text-sm">Total Students</CardTitle></CardHeader>
            <CardContent><div className="text-2xl font-bold">{grades.length}</div></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Class Average</CardTitle></CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(grades.reduce((acc, g) => acc + g.average, 0) / grades.length).toFixed(1)}%
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Pass Rate</CardTitle></CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {((grades.filter(g => g.average >= 70).length / grades.length) * 100).toFixed(0)}%
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Filter className="h-5 w-5" />Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Input placeholder="Search students..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="flex-1" />
              <Select value={filterClass} onValueChange={setFilterClass}>
                <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Classes</SelectItem>
                  <SelectItem value="Math 101">Math 101</SelectItem>
                  <SelectItem value="Science 201">Science 201</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Student Grades</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">Student</th>
                    <th className="text-left p-3">Class</th>
                    <th className="text-center p-3">Quiz 1</th>
                    <th className="text-center p-3">Quiz 2</th>
                    <th className="text-center p-3">Quiz 3</th>
                    <th className="text-center p-3">Average</th>
                    <th className="text-center p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredGrades.map((grade) => (
                    <tr key={grade.id} className="border-b hover:bg-muted">
                      <td className="p-3 font-semibold">{grade.studentName}</td>
                      <td className="p-3">{grade.class}</td>
                      <td className="text-center p-3">{grade.quiz1}%</td>
                      <td className="text-center p-3">{grade.quiz2}%</td>
                      <td className="text-center p-3">{grade.quiz3}%</td>
                      <td className="text-center p-3 font-bold">{grade.average}%</td>
                      <td className="text-center p-3">
                        {grade.average >= 90 ? (
                          <span className="text-green-600 flex items-center justify-center gap-1">
                            <Award className="h-4 w-4" />A
                          </span>
                        ) : grade.average >= 70 ? (
                          <span className="text-blue-600">B</span>
                        ) : (
                          <span className="text-red-600">C</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
