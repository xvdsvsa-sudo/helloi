import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { Upload, ArrowLeft, FileText } from 'lucide-react';

export default function ResourceUpload() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [uploading, setUploading] = useState(false);
  const [resource, setResource] = useState({
    title: '',
    description: '',
    category: 'lecture',
    subject: '',
    grade: '',
    visibility: 'public',
  });
  const [file, setFile] = useState<File | null>(null);

  const handleUpload = async () => {
    if (!resource.title || !file) {
      toast({ title: 'Error', description: 'Please fill required fields and select a file', variant: 'destructive' });
      return;
    }
    try {
      setUploading(true);
      // Simulate upload
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast({ title: 'Success', description: 'Resource uploaded successfully' });
      setLocation('/resources');
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation('/resources')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-3xl font-bold">Upload Resource</h1>
        </div>

        <Card>
          <CardHeader><CardTitle>Resource Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={resource.title} onChange={(e) => setResource({ ...resource, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={resource.description} onChange={(e) => setResource({ ...resource, description: e.target.value })} rows={3} />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={resource.category} onValueChange={(v) => setResource({ ...resource, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="lecture">Lecture Notes</SelectItem>
                    <SelectItem value="assignment">Assignment</SelectItem>
                    <SelectItem value="reading">Reading Material</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input value={resource.subject} onChange={(e) => setResource({ ...resource, subject: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Grade</Label>
                <Input value={resource.grade} onChange={(e) => setResource({ ...resource, grade: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Visibility</Label>
                <Select value={resource.visibility} onValueChange={(v) => setResource({ ...resource, visibility: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>File Upload</CardTitle></CardHeader>
          <CardContent>
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              {file ? (
                <div className="space-y-2">
                  <FileText className="h-12 w-12 mx-auto text-primary" />
                  <p className="font-semibold">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  <Button variant="outline" size="sm" onClick={() => setFile(null)}>Remove</Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="h-12 w-12 mx-auto text-muted-foreground" />
                  <p className="text-muted-foreground">Drag and drop or click to upload</p>
                  <Input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} className="max-w-xs mx-auto" />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-2">
          <Button onClick={handleUpload} disabled={uploading} className="flex-1">
            {uploading ? 'Uploading...' : 'Upload Resource'}
          </Button>
          <Button variant="outline" onClick={() => setLocation('/resources')}>Cancel</Button>
        </div>
      </div>
    </Layout>
  );
}
