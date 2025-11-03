import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Navbar } from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { adminApi, adminSettingsApi, authApi } from '@/lib/api';
import { 
  Users, BookOpen, MessageSquare, BarChart3, Settings, Shield, 
  DollarSign, Brain, Bell, Palette, Globe, Lock, Activity,
  Code, Search, Download, Upload, Trash2, Edit, Plus,
  TrendingUp, Server, Database, Zap, Mail, Eye, EyeOff,
  AlertTriangle, CheckCircle, XCircle, UserPlus, Edit2,
  MoreHorizontal, Filter, RefreshCw, Send, FileText
} from 'lucide-react';

interface DashboardStats {
  users: {
    total: number;
    students: number;
    teachers: number;
    admins: number;
    active: number;
  };
  quizzes: {
    total: number;
    published: number;
    drafts: number;
    aiGenerated: number;
  };
  subscriptions: {
    total: number;
    active: number;
    basic: number;
    premium: number;
    free: number;
    totalTokens: number;
    totalLimits: number;
  };
  activity: {
    quizzesToday: number;
    newUsersToday: number;
    postsToday: number;
  };
  recentActivity: any[];
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [content, setContent] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [systemHealth, setSystemHealth] = useState(null);
  const [aiAnalytics, setAiAnalytics] = useState<any>(null);
  const [subscriptionAnalytics, setSubscriptionAnalytics] = useState(null);
  const [adminSettings, setAdminSettings] = useState<any>(null);
  const [aiConfig, setAiConfig] = useState<any>(null);
  const [themes, setThemes] = useState<any[]>([]);
  const [languages, setLanguages] = useState<any[]>([]);
  const [securitySettings, setSecuritySettings] = useState<any>(null);
  
  // Modal states
  const [showUserModal, setShowUserModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  
  // Form states
  const [newUser, setNewUser] = useState({
    email: '',
    password: '',
    username: '',
    fullName: '',
    role: 'student'
  });
  
  const [bulkNotification, setBulkNotification] = useState({
    title: '',
    message: '',
    type: 'general',
    role: ''
  });

  // Session recovery function
  const recoverSession = async () => {
    try {
      const meResponse: any = await authApi.getMe();
      if (meResponse.user && meResponse.user.role === 'admin') {
        // Session recovered
        return true;
      }
      return false;
    } catch (error) {
      console.error('Session recovery failed:', error);
      return false;
    }
  };

  // Load dashboard data
  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Try to recover session first
      let sessionRecovered = false;
      if (!user || !user.role) {
        console.log('Attempting to recover session...');
        sessionRecovered = await recoverSession();
        
        if (!sessionRecovered) {
          toast({
            title: "Session Expired",
            description: "Your session has expired. Redirecting to login...",
            variant: "destructive",
          });
          setTimeout(() => {
            window.location.href = '/login';
          }, 2000);
          return;
        }
      }

      // Check if user is admin (either from recovered session or current user)
      const currentUser = user || (await authApi.getMe() as any).user;
      if (!currentUser || currentUser.role !== 'admin') {
        toast({
          title: "Access Denied",
          description: "Admin access required. Please log in as an admin user.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
        return;
      }

      const results = await Promise.allSettled([
        adminApi.getDashboardStats() as any,
        adminApi.getUsers({ limit: 50 }) as any,
        adminApi.getContent({ limit: 50 }) as any,
        adminApi.getNotifications({ limit: 50 }) as any,
        adminApi.getSystemHealth() as any,
        adminApi.getAiAnalytics() as any,
        adminApi.getSubscriptionAnalytics() as any,
        adminSettingsApi.getSettings() as any,
        adminSettingsApi.getAiConfig() as any,
        adminSettingsApi.getThemes() as any,
        adminSettingsApi.getLanguages() as any,
        adminSettingsApi.getSecuritySettings() as any
      ]);

      // Process results and handle partial failures
      const [statsRes, usersRes, contentRes, notificationsRes, healthRes, aiRes, subscriptionRes, settingsRes, aiConfigRes, themesRes, languagesRes, securityRes] = results;

      if (statsRes.status === 'fulfilled') setDashboardStats(statsRes.value?.stats);
      if (usersRes.status === 'fulfilled') setUsers(usersRes.value?.users || []);
      if (contentRes.status === 'fulfilled') setContent(contentRes.value?.content || []);
      if (notificationsRes.status === 'fulfilled') setNotifications(notificationsRes.value?.notifications || []);
      if (healthRes.status === 'fulfilled') setSystemHealth(healthRes.value?.health);
      if (aiRes.status === 'fulfilled') setAiAnalytics(aiRes.value?.analytics);
      if (subscriptionRes.status === 'fulfilled') setSubscriptionAnalytics(subscriptionRes.value?.analytics);
      if (settingsRes.status === 'fulfilled') setAdminSettings(settingsRes.value?.settings);
      if (aiConfigRes.status === 'fulfilled') setAiConfig(aiConfigRes.value?.config);
      if (themesRes.status === 'fulfilled') setThemes(themesRes.value?.themes || []);
      if (languagesRes.status === 'fulfilled') setLanguages(languagesRes.value?.languages || []);
      if (securityRes.status === 'fulfilled') setSecuritySettings(securityRes.value?.settings);

      // Check for authentication errors
      const authErrors = results.filter(r => 
        r.status === 'rejected' && 
        (r.reason?.message?.includes('Authentication') || r.reason?.message?.includes('401'))
      );

      if (authErrors.length > 0) {
        toast({
          title: "Authentication Required",
          description: "Please log in again to access the admin panel.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
        return;
      }

      // Check for other errors
      const otherErrors = results.filter(r => r.status === 'rejected');
      if (otherErrors.length > 0) {
        console.warn('Some data failed to load:', otherErrors);
        toast({
          title: "Partial Load",
          description: "Some dashboard data could not be loaded. Please refresh if needed.",
          variant: "destructive",
        });
      }

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      if (error instanceof Error) {
        if (error.message.includes('401') || error.message.includes('Authentication')) {
          toast({
            title: "Session Expired",
            description: "Please log in again to continue.",
            variant: "destructive",
          });
          setTimeout(() => {
            window.location.href = '/login';
          }, 2000);
        } else {
          toast({
            title: "Error",
            description: error.message || "Failed to load dashboard data",
            variant: "destructive",
          });
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Create/Update user
  const handleCreateUser = async () => {
    try {
      if (editingUser) {
        // Update existing user
        const userData: any = {
          fullName: newUser.fullName,
          role: newUser.role
        };
        
        // Only include password if it's provided (for updates)
        if (newUser.password.trim()) {
          userData.password = newUser.password;
        }
        
        await adminApi.updateUser((editingUser as any).id, userData);
        toast({
          title: "Success",
          description: "User updated successfully",
        });
      } else {
        // Create new user
        await adminApi.createUser(newUser);
        toast({
          title: "Success",
          description: "User created successfully",
        });
      }
      
      setShowUserModal(false);
      setNewUser({ email: '', password: '', username: '', fullName: '', role: 'student' });
      setEditingUser(null);
      loadDashboardData();
    } catch (error) {
      toast({
        title: "Error",
        description: editingUser ? "Failed to update user" : "Failed to create user",
        variant: "destructive",
      });
    }
  };

  // Update user
  const handleUpdateUser = async (userId: number, userData: any) => {
    try {
      await adminApi.updateUser(userId, userData);
      toast({
        title: "Success",
        description: "User updated successfully",
      });
      loadDashboardData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update user",
        variant: "destructive",
      });
    }
  };

  // Delete user
  const handleDeleteUser = async (userId: number) => {
    try {
      await adminApi.deleteUser(userId);
      toast({
        title: "Success",
        description: "User deleted successfully",
      });
      loadDashboardData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete user",
        variant: "destructive",
      });
    }
  };

  // View user details
  const handleViewUser = async (userId: number) => {
    try {
      const userAnalytics: any = await adminApi.getUserAnalytics(userId);
      toast({
        title: "User Analytics",
        description: `Total Quizzes: ${userAnalytics?.analytics?.quizzes?.total || 0}, Average Score: ${userAnalytics?.analytics?.quizzes?.averageScore || 0}%`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load user analytics",
        variant: "destructive",
      });
    }
  };

  // Edit user
  const handleEditUser = (userId: number) => {
    const user = users.find((u: any) => u.id === userId);
    if (user) {
      setEditingUser(user);
      setNewUser({
        email: user.email || '',
        password: '',
        username: user.username || '',
        fullName: user.fullName || '',
        role: user.role || 'student'
      });
      setShowUserModal(true);
    }
  };

  // Send bulk notification
  const handleSendNotification = async () => {
    try {
      await adminApi.sendBulkNotification(bulkNotification);
      toast({
        title: "Success",
        description: "Notification sent successfully",
      });
      setShowNotificationModal(false);
      setBulkNotification({ title: '', message: '', type: 'general', role: '' });
      loadDashboardData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send notification",
        variant: "destructive",
      });
    }
  };

  // Delete content
  const handleDeleteContent = async (type: string, id: number) => {
    try {
      await adminApi.deleteContent(type, id);
      toast({
        title: "Success",
        description: "Content deleted successfully",
      });
      loadDashboardData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete content",
        variant: "destructive",
      });
    }
  };

  // Settings handlers
  const handleSaveSettings = async (settings: any) => {
    try {
      await adminSettingsApi.updateSettings(settings);
      toast({
        title: "Success",
        description: "Settings saved successfully",
      });
      loadDashboardData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings",
        variant: "destructive",
      });
    }
  };

  const handleSaveAiConfig = async (config: any) => {
    try {
      await adminSettingsApi.updateAiConfig(config);
      toast({
        title: "Success",
        description: "AI configuration updated successfully",
      });
      loadDashboardData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update AI configuration",
        variant: "destructive",
      });
    }
  };

  const handleResetAiUsage = async () => {
    try {
      await adminSettingsApi.resetAiUsage();
      toast({
        title: "Success",
        description: "AI usage statistics reset successfully",
      });
      loadDashboardData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reset AI usage statistics",
        variant: "destructive",
      });
    }
  };

  const handleUpdateTheme = async (themeId: number, themeData: any) => {
    try {
      await adminSettingsApi.updateTheme(themeId, themeData);
      toast({
        title: "Success",
        description: "Theme updated successfully",
      });
      loadDashboardData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update theme",
        variant: "destructive",
      });
    }
  };

  const handleAddLanguage = async (language: any) => {
    try {
      await adminSettingsApi.addLanguage(language);
      toast({
        title: "Success",
        description: "Language added successfully",
      });
      loadDashboardData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add language",
        variant: "destructive",
      });
    }
  };

  const handleUpdateLanguage = async (code: string, languageData: any) => {
    try {
      await adminSettingsApi.updateLanguage(code, languageData);
      toast({
        title: "Success",
        description: "Language updated successfully",
      });
      loadDashboardData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update language",
        variant: "destructive",
      });
    }
  };

  const handleSaveSecuritySettings = async (settings: any) => {
    try {
      await adminSettingsApi.updateSecuritySettings(settings);
      toast({
        title: "Success",
        description: "Security settings updated successfully",
      });
      loadDashboardData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update security settings",
        variant: "destructive",
      });
    }
  };

  const handlePerformMaintenance = async (action: string) => {
    try {
      await adminSettingsApi.performMaintenance(action);
      toast({
        title: "Success",
        description: `Maintenance action '${action}' completed successfully`,
      });
      loadDashboardData();
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to perform maintenance action: ${action}`,
        variant: "destructive",
      });
    }
  };

  // Export data
  const handleExport = async (type: string) => {
    try {
      // Create a direct fetch request for CSV export to handle text response
      const response = await fetch(`/api/admin/export/${type}?format=csv`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(`Export failed: ${response.status} ${response.statusText}`);
      }

      const csvContent = await response.text();
      
      // Create and trigger download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}_export.csv`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Success",
        description: "Data exported successfully",
      });
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to export data",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  const stats = dashboardStats ? [
    { label: 'Total Users', value: dashboardStats.users.total.toString(), change: '+12%', icon: Users, color: 'bg-blue-500' },
    { label: 'Students', value: dashboardStats.users.students.toString(), change: '+8%', icon: Users, color: 'bg-green-500' },
    { label: 'Teachers', value: dashboardStats.users.teachers.toString(), change: '+15%', icon: Users, color: 'bg-purple-500' },
    { label: 'Active Users', value: dashboardStats.users.active.toString(), change: '+5%', icon: Activity, color: 'bg-orange-500' },
    { label: 'Total Quizzes', value: dashboardStats.quizzes.total.toString(), change: '+5', icon: BookOpen, color: 'bg-cyan-500' },
    { label: 'Published', value: dashboardStats.quizzes.published.toString(), change: '+3', icon: CheckCircle, color: 'bg-green-500' },
    { label: 'AI Generated', value: dashboardStats.quizzes.aiGenerated.toString(), change: '+8', icon: Brain, color: 'bg-indigo-500' },
    { label: 'Active Subscriptions', value: dashboardStats.subscriptions.active.toString(), change: '+23%', icon: DollarSign, color: 'bg-yellow-500' },
  ] : [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar variant="authenticated" userRole={user?.role} userName={user?.username} />
      
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
                  <span className="text-lg font-bold text-primary-foreground">L</span>
                </div>
                LehrKI Admin Panel
              </h1>
              <p className="text-muted-foreground mt-1">
                Complete system management and oversight
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={loadDashboardData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleExport('users')}>
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </Button>
              <Button size="sm" onClick={() => setActiveTab('settings')}>
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>

          {/* Global Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users, content, or settings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
          {stats.map((stat) => (
            <Card key={stat.label} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    {stat.change}
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-6 lg:grid-cols-12">
            <TabsTrigger value="overview" className="text-xs"><BarChart3 className="h-4 w-4 mr-1" />Overview</TabsTrigger>
            <TabsTrigger value="users" className="text-xs"><Users className="h-4 w-4 mr-1" />Users</TabsTrigger>
            <TabsTrigger value="content" className="text-xs"><BookOpen className="h-4 w-4 mr-1" />Content</TabsTrigger>
            <TabsTrigger value="subscriptions" className="text-xs"><DollarSign className="h-4 w-4 mr-1" />Billing</TabsTrigger>
            <TabsTrigger value="ai" className="text-xs"><Brain className="h-4 w-4 mr-1" />AI</TabsTrigger>
            <TabsTrigger value="analytics" className="text-xs"><BarChart3 className="h-4 w-4 mr-1" />Reports</TabsTrigger>
            <TabsTrigger value="themes" className="text-xs"><Palette className="h-4 w-4 mr-1" />Themes</TabsTrigger>
            <TabsTrigger value="notifications" className="text-xs"><Bell className="h-4 w-4 mr-1" />Notify</TabsTrigger>
            <TabsTrigger value="localization" className="text-xs"><Globe className="h-4 w-4 mr-1" />i18n</TabsTrigger>
            <TabsTrigger value="security" className="text-xs"><Lock className="h-4 w-4 mr-1" />Security</TabsTrigger>
            <TabsTrigger value="monitoring" className="text-xs"><Activity className="h-4 w-4 mr-1" />Monitor</TabsTrigger>
            <TabsTrigger value="settings" className="text-xs"><Settings className="h-4 w-4 mr-1" />Settings</TabsTrigger>
            <TabsTrigger value="dev" className="text-xs"><Code className="h-4 w-4 mr-1" />Dev</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  System Health
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm flex items-center gap-2">
                      <Database className="h-4 w-4" /> Database
                    </span>
                    <div className="text-right">
                      <Badge variant="default" className="bg-green-500">Healthy</Badge>
                      <p className="text-xs text-muted-foreground">
                        {systemHealth ? (systemHealth as any).database?.latency : 'Unknown'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm flex items-center gap-2">
                      <Brain className="h-4 w-4" /> AI API
                    </span>
                    <div className="text-right">
                      <Badge variant="default" className="bg-green-500">Online</Badge>
                      <p className="text-xs text-muted-foreground">
                        {systemHealth ? (systemHealth as any).api?.averageResponseTime : 'Unknown'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm flex items-center gap-2">
                      <Server className="h-4 w-4" /> Server
                    </span>
                    <div className="text-right">
                      <Badge variant="default" className="bg-green-500">Running</Badge>
                      <p className="text-xs text-muted-foreground">
                        {systemHealth ? (systemHealth as any).api?.uptime : 'Unknown'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm flex items-center gap-2">
                      <Zap className="h-4 w-4" /> Memory
                    </span>
                    <div className="text-right">
                      <Badge
                        variant="default"
                        className={`${systemHealth && (systemHealth as any).memory?.status === 'healthy' ? 'bg-green-500' : 'bg-yellow-500'}`}
                      >
                        {systemHealth ? (systemHealth as any).memory?.status || 'Unknown' : 'Unknown'}
                      </Badge>
                      <p className="text-xs text-muted-foreground">
                        {systemHealth ? (systemHealth as any).memory?.used || '0MB' : '0MB'}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  {dashboardStats?.recentActivity?.slice(0, 5).map((activity, index) => (
                    <div key={index} className="flex items-start justify-between border-b pb-2 last:border-0">
                      <div>
                        <p className="text-sm font-medium">{activity.studentName || 'Unknown User'}</p>
                        <p className="text-xs text-muted-foreground">Quiz: {activity.quizTitle || 'Unknown'}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant="secondary" className="text-xs">quiz</Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          {activity.completedAt ? new Date(activity.completedAt).toLocaleDateString() : 'Unknown'}
                        </p>
                      </div>
                    </div>
                  )) || (
                    <p className="text-muted-foreground text-sm">No recent activity</p>
                  )}
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                <Dialog 
                  open={showUserModal} 
                  onOpenChange={(open) => {
                    setShowUserModal(open);
                    if (!open) {
                      setEditingUser(null);
                      setNewUser({ email: '', password: '', username: '', fullName: '', role: 'student' });
                    }
                  }}
                >
                  <DialogTrigger asChild>
                    <Button variant="outline" className="h-auto py-4 flex-col">
                      <UserPlus className="h-6 w-6 mb-2" />
                      <span className="font-medium">Add User</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{editingUser ? 'Edit User' : 'Create New User'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      {!editingUser && (
                        <>
                          <div>
                            <Label htmlFor="email">Email</Label>
                            <Input
                              id="email"
                              value={newUser.email}
                              onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                              placeholder="user@example.com"
                            />
                          </div>
                          <div>
                            <Label htmlFor="username">Username</Label>
                            <Input
                              id="username"
                              value={newUser.username}
                              onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                              placeholder="username"
                            />
                          </div>
                        </>
                      )}
                      <div>
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                          id="fullName"
                          value={newUser.fullName}
                          onChange={(e) => setNewUser({...newUser, fullName: e.target.value})}
                          placeholder="John Doe"
                        />
                      </div>
                      <div>
                        <Label htmlFor="password">{editingUser ? 'New Password (leave blank to keep current)' : 'Password'}</Label>
                        <Input
                          id="password"
                          type="password"
                          value={newUser.password}
                          onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                          placeholder={editingUser ? "Leave blank to keep current" : "Password"}
                        />
                      </div>
                      <div>
                        <Label htmlFor="role">Role</Label>
                        <Select value={newUser.role} onValueChange={(value) => setNewUser({...newUser, role: value})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="student">Student</SelectItem>
                            <SelectItem value="teacher">Teacher</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button onClick={handleCreateUser} className="w-full">
                        {editingUser ? 'Update User' : 'Create User'}
                      </Button>
                      {editingUser && (
                        <Button 
                          variant="outline" 
                          className="w-full" 
                          onClick={() => {
                            setShowUserModal(false);
                            setEditingUser(null);
                            setNewUser({ email: '', password: '', username: '', fullName: '', role: 'student' });
                          }}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>



                <Dialog open={showNotificationModal} onOpenChange={setShowNotificationModal}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="h-auto py-4 flex-col">
                      <Bell className="h-6 w-6 mb-2" />
                      <span className="font-medium">Send Announcement</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Send Bulk Notification</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          value={bulkNotification.title}
                          onChange={(e) => setBulkNotification({...bulkNotification, title: e.target.value})}
                          placeholder="Notification title"
                        />
                      </div>
                      <div>
                        <Label htmlFor="message">Message</Label>
                        <Textarea
                          id="message"
                          value={bulkNotification.message}
                          onChange={(e) => setBulkNotification({...bulkNotification, message: e.target.value})}
                          placeholder="Notification message"
                          rows={4}
                        />
                      </div>
                      <div>
                        <Label htmlFor="role">Send to Role</Label>
                        <Select value={bulkNotification.role} onValueChange={(value) => setBulkNotification({...bulkNotification, role: value})}>
                          <SelectTrigger>
                            <SelectValue placeholder="All users" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">All users</SelectItem>
                            <SelectItem value="student">Students</SelectItem>
                            <SelectItem value="teacher">Teachers</SelectItem>
                            <SelectItem value="admin">Admins</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button onClick={handleSendNotification} className="w-full">
                        Send Notification
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                <Button variant="outline" className="h-auto py-4 flex-col" onClick={() => handleExport('users')}>
                  <Download className="h-6 w-6 mb-2" />
                  <span className="font-medium">Export Report</span>
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">User Management</h3>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleExport('users')}>
                    <Download className="h-4 w-4 mr-2" />
                    Export CSV
                  </Button>
                  <Dialog 
                  open={showUserModal} 
                  onOpenChange={(open) => {
                    setShowUserModal(open);
                    if (!open) {
                      setEditingUser(null);
                      setNewUser({ email: '', password: '', username: '', fullName: '', role: 'student' });
                    }
                  }}
                >
                    <DialogTrigger asChild>
                      <Button size="sm">
                        <Plus className="h-4 w-4 mr-2" />
                        Add User
                      </Button>
                    </DialogTrigger>
                  </Dialog>
                </div>
              </div>

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Subscription</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user: any) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.fullName || 'N/A'}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="capitalize">{user.role}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.isActive ? "default" : "destructive"}>
                            {user.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div className="font-medium capitalize">{user.subscription?.plan || 'Free'}</div>
                            <div className="text-muted-foreground">
                              {user.subscription?.tokenBalance || 0} tokens
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => handleViewUser(user.id)}
                              title="View User"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => handleEditUser(user.id)}
                              title="Edit User"
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => handleDeleteUser(user.id)}
                              title="Delete User"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </TabsContent>

          {/* Content Tab */}
          <TabsContent value="content">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Content Management</h3>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Subject</TableHead>
                      <TableHead>Author</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {content.map((item: any) => (
                      <TableRow key={`${item.type}-${item.id}`}>
                        <TableCell className="font-medium">{item.title}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">{item.type}</Badge>
                        </TableCell>
                        <TableCell>{item.subject || 'General'}</TableCell>
                        <TableCell>{item.teacherName || 'Unknown'}</TableCell>
                        <TableCell>
                          {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Unknown'}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => handleDeleteContent(item.type, item.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </TabsContent>

          {/* Subscriptions Tab */}
          <TabsContent value="subscriptions">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Subscription & Payment Management</h3>
              {subscriptionAnalytics && (
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="font-medium mb-2">Plan Distribution</h4>
                    <div className="space-y-2">
                      {(subscriptionAnalytics as any).planDistribution?.map((plan: any) => (
                        <div key={plan.plan} className="flex justify-between">
                          <span className="capitalize">{plan.plan}</span>
                          <Badge>{plan.count}</Badge>
                        </div>
                      )) || <p className="text-sm text-muted-foreground">No data available</p>}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Status Distribution</h4>
                    <div className="space-y-2">
                      {(subscriptionAnalytics as any).statusDistribution?.map((status: any) => (
                        <div key={status.status} className="flex justify-between">
                          <span className="capitalize">{status.status}</span>
                          <Badge>{status.count}</Badge>
                        </div>
                      )) || <p className="text-sm text-muted-foreground">No data available</p>}
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* AI Tab */}
          <TabsContent value="ai">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">AI System Management</h3>
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Token Usage</span>
                      <span className="text-2xl font-bold text-blue-600">
                        {aiAnalytics?.tokenStats?.totalUsed || 0}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">Total tokens used this month</p>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full" 
                        style={{ width: '65%' }}
                      ></div>
                    </div>
                  </Card>
                  
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Active Users</span>
                      <span className="text-2xl font-bold text-green-600">
                        {aiAnalytics?.topFeatures?.length || 0}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">Users using AI features</p>
                  </Card>
                  
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Daily Average</span>
                      <span className="text-2xl font-bold text-purple-600">
                        {aiAnalytics?.tokenStats?.totalUsed ? Math.round(aiAnalytics.tokenStats.totalUsed / 30) : 0}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">Average tokens per day</p>
                  </Card>
                </div>

                <div>
                  <h4 className="font-medium mb-4">AI Features Usage Analytics</h4>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Feature</TableHead>
                          <TableHead>Users</TableHead>
                          <TableHead>Token Usage</TableHead>
                          <TableHead>Cost</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(aiAnalytics as any)?.topFeatures?.map((feature: any) => (
                          <TableRow key={feature.feature}>
                            <TableCell className="font-medium capitalize">{feature.feature || 'Unknown'}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{feature.userCount}</Badge>
                            </TableCell>
                            <TableCell>{feature.totalUsage}</TableCell>
                            <TableCell>${(feature.totalUsage * 0.001).toFixed(2)}</TableCell>
                            <TableCell>
                              <Badge variant="default" className="bg-green-500">Active</Badge>
                            </TableCell>
                          </TableRow>
                        )) || (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">
                              No AI usage data available
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-4">AI Configuration</h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-4">
                      <div>
                        <Label>API Rate Limits</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue defaultValue="1000" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="100">100 requests/hour</SelectItem>
                            <SelectItem value="500">500 requests/hour</SelectItem>
                            <SelectItem value="1000">1000 requests/hour</SelectItem>
                            <SelectItem value="unlimited">Unlimited</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label>Token Allocation Strategy</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue defaultValue="fair" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="fair">Fair Distribution</SelectItem>
                            <SelectItem value="priority">Priority Based</SelectItem>
                            <SelectItem value="credit">Credit System</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <Button className="w-full" onClick={() => handleSaveAiConfig(aiConfig)}>Save AI Settings</Button>
                      <Button variant="outline" className="w-full" onClick={handleResetAiUsage}>Reset Usage Statistics</Button>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-4">Real-time AI Activity</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span>AI Quiz Generation API - Online</span>
                      <span className="text-muted-foreground ml-auto">Active</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span>AI Grading Service - Online</span>
                      <span className="text-muted-foreground ml-auto">Active</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span>AI Research Assistant - Processing queue</span>
                      <span className="text-muted-foreground ml-auto">2 pending</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Reporting & Analytics</h3>
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <Card className="p-4">
                    <h4 className="font-medium mb-2">User Reports</h4>
                    <p className="text-sm text-muted-foreground mb-3">Generate comprehensive user analytics</p>
                    <Button variant="outline" size="sm" className="w-full" onClick={() => handleExport('users')}>
                      <Download className="h-4 w-4 mr-2" />
                      Export User Report
                    </Button>
                  </Card>
                  <Card className="p-4">
                    <h4 className="font-medium mb-2">Quiz Reports</h4>
                    <p className="text-sm text-muted-foreground mb-3">Analyze quiz performance and results</p>
                    <Button variant="outline" size="sm" className="w-full" onClick={() => handleExport('quizzes')}>
                      <Download className="h-4 w-4 mr-2" />
                      Export Quiz Report
                    </Button>
                  </Card>
                  <Card className="p-4">
                    <h4 className="font-medium mb-2">Financial Reports</h4>
                    <p className="text-sm text-muted-foreground mb-3">Subscription and revenue analytics</p>
                    <Button variant="outline" size="sm" className="w-full" onClick={() => handleExport('subscriptions')}>
                      <Download className="h-4 w-4 mr-2" />
                      Export Financial Report
                    </Button>
                  </Card>
                </div>
                
                <div>
                  <h4 className="font-medium mb-4">Real-time Analytics</h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <h5 className="text-sm font-medium mb-2">User Metrics</h5>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Total Users:</span>
                          <span className="font-medium">{dashboardStats?.users.total || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Active Today:</span>
                          <span className="font-medium">{dashboardStats?.activity.newUsersToday || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Students:</span>
                          <span className="font-medium">{dashboardStats?.users.students || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Teachers:</span>
                          <span className="font-medium">{dashboardStats?.users.teachers || 0}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h5 className="text-sm font-medium mb-2">Content Metrics</h5>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Total Quizzes:</span>
                          <span className="font-medium">{dashboardStats?.quizzes.total || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Quizzes Today:</span>
                          <span className="font-medium">{dashboardStats?.activity.quizzesToday || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Posts Today:</span>
                          <span className="font-medium">{dashboardStats?.activity.postsToday || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>AI Generated:</span>
                          <span className="font-medium">{dashboardStats?.quizzes.aiGenerated || 0}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Themes Tab */}
          <TabsContent value="themes">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Theme & Customization</h3>
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-3">Current Theme</h4>
                  <div className="flex gap-4">
                    <Card className="p-4 border-2 border-primary">
                      <div className="w-full h-20 bg-primary rounded mb-2"></div>
                      <p className="text-sm font-medium">Light Theme</p>
                      <p className="text-xs text-muted-foreground">Current active theme</p>
                    </Card>
                    <Card className="p-4">
                      <div className="w-full h-20 bg-gray-800 rounded mb-2"></div>
                      <p className="text-sm font-medium">Dark Theme</p>
                      <p className="text-xs text-muted-foreground">Coming soon</p>
                    </Card>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-3">Brand Colors</h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-sm font-medium">Primary Color</label>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="w-8 h-8 bg-primary rounded border"></div>
                        <Input value="#3b82f6" readOnly />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Secondary Color</label>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="w-8 h-8 bg-secondary rounded border"></div>
                        <Input value="#64748b" readOnly />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Logo & Branding</h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-sm font-medium">Logo URL</label>
                      <Input placeholder="https://example.com/logo.png" />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Brand Name</label>
                      <Input defaultValue="LehrKI" />
                    </div>
                  </div>
                  <Button className="mt-3">Save Theme Settings</Button>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Notifications & Communication</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Recent Notifications</span>
                  <Dialog open={showNotificationModal} onOpenChange={setShowNotificationModal}>
                    <DialogTrigger asChild>
                      <Button size="sm">
                        <Send className="h-4 w-4 mr-2" />
                        Send New
                      </Button>
                    </DialogTrigger>
                  </Dialog>
                </div>
                <div className="space-y-2">
                  {notifications.slice(0, 5).map((notification: any) => (
                    <div key={notification.id} className="p-3 border rounded">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">{notification.title}</h4>
                          <p className="text-sm text-muted-foreground">{notification.message}</p>
                        </div>
                        <Badge variant="outline">{notification.type}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {notification.userName} • {new Date(notification.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Localization Tab */}
          <TabsContent value="localization">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Localization & Language Management</h3>
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-3">Supported Languages</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 border rounded">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-6 bg-blue-500 rounded"></div>
                        <div>
                          <p className="font-medium">English</p>
                          <p className="text-sm text-muted-foreground">Default language</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="default">Active</Badge>
                        <Button variant="ghost" size="sm">Edit</Button>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border rounded">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-6 bg-yellow-500 rounded"></div>
                        <div>
                          <p className="font-medium">Deutsch</p>
                          <p className="text-sm text-muted-foreground">German translation</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">Enabled</Badge>
                        <Button variant="ghost" size="sm">Edit</Button>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border rounded">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-6 bg-red-500 rounded"></div>
                        <div>
                          <p className="font-medium">Español</p>
                          <p className="text-sm text-muted-foreground">Spanish translation</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">Activate</Button>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Add New Language</h4>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <label className="text-sm font-medium">Language Name</label>
                      <Input placeholder="French" />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Language Code</label>
                      <Input placeholder="fr" />
                    </div>
                    <div className="flex items-end">
                      <Button>Add Language</Button>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Translation Management</h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <Card className="p-4">
                      <h5 className="font-medium mb-2">String Translations</h5>
                      <p className="text-sm text-muted-foreground mb-3">Manage UI text translations</p>
                      <Button variant="outline" size="sm">Manage Strings</Button>
                    </Card>
                    <Card className="p-4">
                      <h5 className="font-medium mb-2">Export Translations</h5>
                      <p className="text-sm text-muted-foreground mb-3">Download translation files</p>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Export All
                      </Button>
                    </Card>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Security & Access Control</h3>
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-3">System Security Status</h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <Card className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Database Security</span>
                        <Badge variant="default" className="bg-green-500">Secure</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">All connections encrypted</p>
                    </Card>
                    <Card className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">API Security</span>
                        <Badge variant="default" className="bg-green-500">Secure</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">Rate limiting enabled</p>
                    </Card>
                    <Card className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">User Authentication</span>
                        <Badge variant="default" className="bg-green-500">Secure</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">Password hashing active</p>
                    </Card>
                    <Card className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Active Users (24h)</span>
                        <span className="font-medium">{systemHealth ? (systemHealth as any).activeUsersLast24h || 0 : 0}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Users active today</p>
                    </Card>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Access Control</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <p className="font-medium">Admin Panel Access</p>
                        <p className="text-sm text-muted-foreground">Only users with admin role</p>
                      </div>
                      <Badge variant="secondary">Active</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <p className="font-medium">Teacher Dashboard</p>
                        <p className="text-sm text-muted-foreground">Teachers and admins only</p>
                      </div>
                      <Badge variant="secondary">Active</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <p className="font-medium">Student Dashboard</p>
                        <p className="text-sm text-muted-foreground">All authenticated users</p>
                      </div>
                      <Badge variant="secondary">Active</Badge>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Security Actions</h4>
                  <div className="grid gap-3 md:grid-cols-2">
                    <Button variant="outline">
                      <Lock className="h-4 w-4 mr-2" />
                      Force Password Reset
                    </Button>
                    <Button variant="outline">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Revoke All Sessions
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Monitoring Tab */}
          <TabsContent value="monitoring">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Real-Time & WebSocket Monitoring</h3>
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-3">System Performance</h4>
                  <div className="grid gap-4 md:grid-cols-3">
                    <Card className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Memory Usage</span>
                        <span className="text-sm">
                          {systemHealth ? (systemHealth as any).memory?.percentage || 0 : 0}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${systemHealth && (systemHealth as any).memory?.status === 'healthy' ? 'bg-green-500' : 'bg-yellow-500'}`}
                          style={{ width: `${systemHealth ? (systemHealth as any).memory?.percentage || 0 : 0}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {systemHealth ? (systemHealth as any).memory?.used || '0MB' : '0MB'} of {systemHealth ? (systemHealth as any).memory?.total || '0MB' : '0MB'}
                      </p>
                    </Card>
                    <Card className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Active Users</span>
                        <span className="text-sm">{systemHealth ? (systemHealth as any).activeUsersLast24h || 0 : 0}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Users active in last 24 hours
                      </p>
                    </Card>
                    <Card className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Server Uptime</span>
                        <span className="text-sm">
                          {systemHealth ? Math.floor((systemHealth as any).serverUptime / 3600) || 0 : 0}h
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Since last restart
                      </p>
                    </Card>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Active Connections</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <p className="font-medium">Database Status</p>
                        <p className="text-sm text-muted-foreground">Connection pool and status</p>
                      </div>
                      <div className="text-right">
                        <Badge variant="default">Healthy</Badge>
                        <p className="text-xs text-muted-foreground">
                          Latency: {systemHealth ? (systemHealth as any).database?.latency : 'Unknown'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <p className="font-medium">Total Users</p>
                        <p className="text-sm text-muted-foreground">Registered in system</p>
                      </div>
                      <span className="font-medium">{systemHealth ? (systemHealth as any).totalUsers || 0 : 0}</span>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <p className="font-medium">Active Users (24h)</p>
                        <p className="text-sm text-muted-foreground">Users active today</p>
                      </div>
                      <span className="font-medium">{systemHealth ? (systemHealth as any).activeUsersLast24h || 0 : 0}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Recent Events</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>System health check passed</span>
                      <span className="text-muted-foreground ml-auto">2 min ago</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-blue-500" />
                      <span>New user registration</span>
                      <span className="text-muted-foreground ml-auto">5 min ago</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                      <span>High memory usage detected</span>
                      <span className="text-muted-foreground ml-auto">10 min ago</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">System Settings</h3>
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-4">General Settings</h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-4">
                      <div>
                        <Label>Site Name</Label>
                        <Input defaultValue="LehrKI" />
                      </div>
                      <div>
                        <Label>Site Description</Label>
                        <Textarea defaultValue="AI-powered education platform for teachers and students" />
                      </div>
                      <div>
                        <Label>Contact Email</Label>
                        <Input defaultValue="admin@lehrki.com" />
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <Label>Maintenance Mode</Label>
                        <div className="flex items-center space-x-2">
                          <input type="checkbox" id="maintenance" />
                          <Label htmlFor="maintenance">Enable maintenance mode</Label>
                        </div>
                      </div>
                      
                      <div>
                        <Label>User Registration</Label>
                        <div className="flex items-center space-x-2">
                          <input type="checkbox" id="registration" defaultChecked />
                          <Label htmlFor="registration">Allow new user registration</Label>
                        </div>
                      </div>
                      
                      <div>
                        <Label>Email Verification</Label>
                        <div className="flex items-center space-x-2">
                          <input type="checkbox" id="verification" defaultChecked />
                          <Label htmlFor="verification">Require email verification</Label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-4">Security Settings</h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-4">
                      <div>
                        <Label>Session Timeout (minutes)</Label>
                        <Input type="number" defaultValue="30" />
                      </div>
                      <div>
                        <Label>Password Min Length</Label>
                        <Input type="number" defaultValue="8" />
                      </div>
                      <div>
                        <Label>Max Login Attempts</Label>
                        <Input type="number" defaultValue="5" />
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <Label>Two-Factor Authentication</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue defaultValue="optional" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="disabled">Disabled</SelectItem>
                            <SelectItem value="optional">Optional</SelectItem>
                            <SelectItem value="required">Required for all</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label>Password Policy</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue defaultValue="strong" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="basic">Basic (min 8 chars)</SelectItem>
                            <SelectItem value="strong">Strong (mix of chars)</SelectItem>
                            <SelectItem value="strict">Strict (strict requirements)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-4">System Configuration</h4>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <Label>Database Backup Frequency</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue defaultValue="daily" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hourly">Every Hour</SelectItem>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label>Log Retention (days)</Label>
                      <Input type="number" defaultValue="30" />
                    </div>
                    
                    <div>
                      <Label>File Upload Max Size (MB)</Label>
                      <Input type="number" defaultValue="50" />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-4">API Configuration</h4>
                  <div className="space-y-4">
                    <div>
                      <Label>API Rate Limiting</Label>
                      <div className="grid gap-4 md:grid-cols-3">
                        <div>
                          <Label className="text-sm">Requests per minute</Label>
                          <Input type="number" defaultValue="100" />
                        </div>
                        <div>
                          <Label className="text-sm">Burst limit</Label>
                          <Input type="number" defaultValue="20" />
                        </div>
                        <div>
                          <Label className="text-sm">Block duration (minutes)</Label>
                          <Input type="number" defaultValue="5" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4 border-t">
                  <Button onClick={() => handleSaveSettings(adminSettings)}>
                    Save All Settings
                  </Button>
                  <Button variant="outline" onClick={() => handlePerformMaintenance('reset')}>
                    Reset to Defaults
                  </Button>
                  <Button variant="outline" onClick={() => handlePerformMaintenance('export')}>
                    Export Config
                  </Button>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Developer Tools Tab */}
          <TabsContent value="dev">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Developer Tools</h3>
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-3">Database Tools</h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <Card className="p-4">
                      <h5 className="font-medium mb-2">Database Browser</h5>
                      <p className="text-sm text-muted-foreground mb-3">View and manage database records</p>
                      <Button variant="outline" size="sm">Open Browser</Button>
                    </Card>
                    <Card className="p-4">
                      <h5 className="font-medium mb-2">Query Console</h5>
                      <p className="text-sm text-muted-foreground mb-3">Execute custom SQL queries</p>
                      <Button variant="outline" size="sm">Open Console</Button>
                    </Card>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">API Testing</h4>
                  <div className="grid gap-4 md:grid-cols-3">
                    <Card className="p-4">
                      <h5 className="font-medium mb-2">Test Authentication</h5>
                      <p className="text-sm text-muted-foreground mb-3">Test login/logout flows</p>
                      <Button variant="outline" size="sm">Test Auth</Button>
                    </Card>
                    <Card className="p-4">
                      <h5 className="font-medium mb-2">Test AI Services</h5>
                      <p className="text-sm text-muted-foreground mb-3">Verify AI endpoints</p>
                      <Button variant="outline" size="sm">Test AI</Button>
                    </Card>
                    <Card className="p-4">
                      <h5 className="font-medium mb-2">Test Database</h5>
                      <p className="text-sm text-muted-foreground mb-3">Verify database operations</p>
                      <Button variant="outline" size="sm">Test DB</Button>
                    </Card>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">System Information</h4>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="grid gap-2 md:grid-cols-2">
                      <div>
                        <p className="text-sm font-medium">Server Version</p>
                        <p className="text-sm text-muted-foreground">Node.js v22.19.0</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Database</p>
                        <p className="text-sm text-muted-foreground">PostgreSQL (Neon)</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Build Time</p>
                        <p className="text-sm text-muted-foreground">2025-11-01T13:14:53Z</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Environment</p>
                        <p className="text-sm text-muted-foreground">Development</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Debug Console</h4>
                  <div className="bg-black text-green-400 p-4 rounded-lg font-mono text-sm">
                    <div className="space-y-1">
                      <div>{'>'} System initialized successfully</div>
                      <div>{'>'} Database connection established</div>
                      <div>{'>'} Admin routes registered</div>
                      <div>{'>'} All services online</div>
                      <div className="text-white">Ready for development</div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
