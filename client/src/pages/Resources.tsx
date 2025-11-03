import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { resourceApi } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { FileText, Download, Upload, Search, Filter, Folder } from 'lucide-react';

export default function Resources() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResources();
  }, [selectedCategory, searchQuery]);

  const loadResources = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (selectedCategory !== 'All') params.subject = selectedCategory;
      if (searchQuery) params.search = searchQuery;
      
      const data: any = await resourceApi.getAll(params);
      setResources(data.resources || mockResources);
    } catch (error: any) {
      setResources(mockResources);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (resource: any) => {
    toast({
      title: 'Downloading',
      description: `Downloading ${resource.title}...`,
    });
  };

  const mockResources = [
    { id: 1, title: 'Introduction to Mathematics', type: 'document', url: '#', subject: 'Math', downloads: 145 },
    { id: 2, title: 'Physics Fundamentals', type: 'document', url: '#', subject: 'Physics', downloads: 98 },
    { id: 3, title: 'Chemistry Lab Guide', type: 'document', url: '#', subject: 'Chemistry', downloads: 76 },
    { id: 4, title: 'Biology Study Notes', type: 'document', url: '#', subject: 'Biology', downloads: 112 },
    { id: 5, title: 'English Literature Guide', type: 'document', url: '#', subject: 'English', downloads: 89 },
    { id: 6, title: 'History Timeline', type: 'document', url: '#', subject: 'History', downloads: 67 },
  ];

  const categories = ['All', 'Math', 'Physics', 'Chemistry', 'Biology', 'English', 'History'];

  const filteredResources = resources.filter(resource => {
    const matchesSearch = !searchQuery || resource.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || resource.subject === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <Folder className="h-8 w-8" />
                Resource Library
              </h1>
              <p className="text-muted-foreground mt-2">
                Browse and download educational materials
              </p>
            </div>
            {(user?.role === 'teacher' || user?.role === 'admin') && (
              <Button onClick={() => setLocation('/resources/upload')}>
                <Upload className="h-4 w-4 mr-2" />
                Upload Resource
              </Button>
            )}
          </div>

          {/* Search and Filter */}
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search resources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>

          {/* Categories */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {categories.map((category) => (
              <Badge
                key={category}
                variant={selectedCategory === category ? 'default' : 'secondary'}
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Badge>
            ))}
          </div>
        </div>

        {/* Resources Grid */}
        {filteredResources.length === 0 ? (
          <Card className="p-12 text-center">
            <Folder className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No resources found</h3>
            <p className="text-muted-foreground">
              {searchQuery ? 'Try adjusting your search' : 'No resources available in this category'}
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((resource) => (
              <Card key={resource.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <FileText className="h-12 w-12 text-primary" />
                  <Badge variant="outline">{resource.type}</Badge>
                </div>
                
                <h3 className="font-semibold mb-2">{resource.title}</h3>
                
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <span>{resource.downloads} downloads</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">{resource.subject}</Badge>
                  <Button size="sm" onClick={() => handleDownload(resource)}>
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
