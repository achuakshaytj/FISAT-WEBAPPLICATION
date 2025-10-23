import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Users, 
  User,
  GraduationCap, 
  BookOpen, 
  Settings, 
  BarChart3, 
  UserCheck, 
  FileText, 
  Calendar,
  LogOut,
  Shield,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Mail,
  Phone,
  School,
  Star,
  X,
  Check,
  Eye,
  EyeOff
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { adminAPI, authAPI, apiUtils } from "@/services/api";

// Type for backend application data
interface BackendApplication {
  _id: string;
  applicationId: string;
  type: 'student' | 'faculty';
  status: 'pending' | 'approved' | 'rejected' | 'shortlisted';
  email: string;
  phone: string;
  whyFisat: string;
  studentData?: Record<string, unknown>;
  facultyData?: Record<string, unknown>;
  credentials?: {
    username: string;
    password?: string;
  };
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

// Type for stored credentials
interface StoredCredentials {
  username: string;
  password: string;
}

interface StudentApplication {
  id: string;
  applicationId: string;
  type: 'student';
  studentName: string;
  fatherName: string;
  motherName: string;
  email: string;
  phone: string;
  previousInstitution: string;
  educationStream: string;
  cgpa: string;
  whyFisat: string;
  preferredProgram: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  credentials?: {
    username: string;
    password: string;
  };
}

interface FacultyApplication {
  id: string;
  applicationId: string;
  type: 'faculty';
  name: string;
  email: string;
  phone: string;
  tenthSchoolName: string;
  tenthMarks: string;
  plusTwoSchoolName: string;
  plusTwoStream: string;
  plusTwoMarks: string;
  collegeName: string;
  universityName: string;
  degreeName: string;
  degreeCGPA: string;
  pgCollegeName: string;
  pgStream: string;
  pgCGPA: string;
  preferredSubject: string;
  whyFisat: string;
  status: 'pending' | 'approved' | 'rejected' | 'shortlisted';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  credentials?: {
    username: string;
    password: string;
  };
}

type Application = StudentApplication | FacultyApplication;

// Helper function to transform backend applications to frontend format
const transformBackendApplication = (app: BackendApplication): Application => {
  if (app.type === 'student' && app.studentData) {
    return {
      id: app._id,
      applicationId: app.applicationId,
      type: 'student',
      status: app.status,
      email: app.email,
      phone: app.phone,
      whyFisat: app.whyFisat,
      submittedAt: app.submittedAt,
      reviewedAt: app.reviewedAt,
      reviewedBy: app.reviewedBy,
      credentials: app.credentials,
      studentName: (app.studentData.studentName as string) || '',
      fatherName: (app.studentData.fatherName as string) || '',
      motherName: (app.studentData.motherName as string) || '',
      previousInstitution: (app.studentData.previousInstitution as string) || '',
      educationStream: (app.studentData.educationStream as string) || '',
      cgpa: (app.studentData.cgpa as string) || '',
      preferredProgram: (app.studentData.preferredProgram as string) || ''
    } as StudentApplication;
  } else if (app.type === 'faculty' && app.facultyData) {
    return {
      id: app._id,
      applicationId: app.applicationId,
      type: 'faculty',
      status: app.status,
      email: app.email,
      phone: app.phone,
      whyFisat: app.whyFisat,
      submittedAt: app.submittedAt,
      reviewedAt: app.reviewedAt,
      reviewedBy: app.reviewedBy,
      credentials: app.credentials,
      name: (app.facultyData.name as string) || '',
      tenthSchoolName: (app.facultyData.tenthSchoolName as string) || '',
      tenthMarks: (app.facultyData.tenthMarks as string) || '',
      plusTwoSchoolName: (app.facultyData.plusTwoSchoolName as string) || '',
      plusTwoStream: (app.facultyData.plusTwoStream as string) || '',
      plusTwoMarks: (app.facultyData.plusTwoMarks as string) || '',
      collegeName: (app.facultyData.collegeName as string) || '',
      universityName: (app.facultyData.universityName as string) || '',
      degreeName: (app.facultyData.degreeName as string) || '',
      degreeCGPA: (app.facultyData.degreeCGPA as string) || '',
      pgCollegeName: (app.facultyData.pgCollegeName as string) || '',
      pgStream: (app.facultyData.pgStream as string) || '',
      pgCGPA: (app.facultyData.pgCGPA as string) || '',
      preferredSubject: (app.facultyData.preferredSubject as string) || ''
    } as FacultyApplication;
  } else {
    // Fallback for incomplete data
    return {
      id: app._id,
      applicationId: app.applicationId,
      type: app.type,
      status: app.status,
      email: app.email,
      phone: app.phone,
      whyFisat: app.whyFisat,
      submittedAt: app.submittedAt,
      reviewedAt: app.reviewedAt,
      reviewedBy: app.reviewedBy,
      credentials: app.credentials,
      ...(app.type === 'student' ? {
        studentName: '',
        fatherName: '',
        motherName: '',
        previousInstitution: '',
        educationStream: '',
        cgpa: '',
        preferredProgram: ''
      } : {
        name: '',
        tenthSchoolName: '',
        tenthMarks: '',
        plusTwoSchoolName: '',
        plusTwoStream: '',
        plusTwoMarks: '',
        collegeName: '',
        universityName: '',
        degreeName: '',
        degreeCGPA: '',
        pgCollegeName: '',
        pgStream: '',
        pgCGPA: '',
        preferredSubject: ''
      })
    } as Application;
  }
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [showPasswordById, setShowPasswordById] = useState<Record<string, boolean>>({});

  // Check authentication on component mount
  useEffect(() => {
    if (!apiUtils.isAuthenticated() || !apiUtils.isAdmin()) {
      navigate("/student-portal");
      return;
    }
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      navigate("/student-portal");
    } catch (error) {
      console.error('Logout error:', error);
      navigate("/student-portal");
    }
  };

  // Load applications from backend API
  useEffect(() => {
    const loadApplications = async () => {
      try {
        setLoading(true);
        const response = await adminAPI.getApplications();
        if (response.success && response.data) {
          // Transform backend data to match frontend interface
          const transformedApplications = response.data.applications.map(transformBackendApplication);
          setApplications(transformedApplications);
        }
      } catch (error) {
        console.error('Failed to load applications:', error);
        toast({
          title: "Error",
          description: "Failed to load applications. Please refresh the page.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    loadApplications();
    
    // Poll for new applications every 30 seconds (reduced frequency for API calls)
    const interval = setInterval(loadApplications, 30000);
    return () => clearInterval(interval);
  }, [toast]);

  const generateUniqueCredentials = (type: 'student' | 'faculty') => {
    // Get existing credentials to ensure uniqueness
    const existingApplications = JSON.parse(localStorage.getItem('applications') || '[]');
    const existingCredentials = existingApplications
      .filter((app: BackendApplication) => app.credentials)
      .map((app: BackendApplication) => ({ 
        username: app.credentials!.username, 
        password: app.credentials!.password || '' 
      }));
    
    let username, password;
    let attempts = 0;
    const maxAttempts = 100;
    
    do {
      const timestamp = Date.now().toString().slice(-6);
      const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      const prefix = type === 'student' ? 'FIT' : 'FAC';
      
      username = `${prefix}${timestamp}${random}`;
      password = `${prefix}${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`;
      attempts++;
    } while (
      existingCredentials.some((cred: StoredCredentials) => cred.username === username || cred.password === password) &&
      attempts < maxAttempts
    );
    
    return { username, password };
  };

  const handleApproveApplication = async (applicationId: string) => {
    try {
      const response = await adminAPI.approveApplication(applicationId);
      
      if (response.success) {
        // Refresh applications list
        const updatedResponse = await adminAPI.getApplications();
        if (updatedResponse.success && updatedResponse.data) {
          const transformedApplications = updatedResponse.data.applications.map(transformBackendApplication);
          setApplications(transformedApplications);
        }

        const approvedApp = applications.find(app => app.id === applicationId);
        const appType = approvedApp?.type === 'student' ? 'Student' : 'Faculty';
        
        toast({
          title: `${appType} Application Approved!`,
          description: `Credentials have been generated and emailed to the applicant.`,
        });
      }
    } catch (error: unknown) {
      console.error('Approve application error:', error);
      const errorMessage = error instanceof Error ? error.message : "Failed to approve application";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    }
  };

  const handleRejectApplication = async (applicationId: string) => {
    try {
      const response = await adminAPI.rejectApplication(applicationId);
      
      if (response.success) {
        // Refresh applications list
        const updatedResponse = await adminAPI.getApplications();
        if (updatedResponse.success && updatedResponse.data) {
          const transformedApplications = updatedResponse.data.applications.map(transformBackendApplication);
          setApplications(transformedApplications);
        }

        toast({
          title: "Application Rejected",
          description: "Rejection notification sent to applicant.",
        });
      }
    } catch (error: unknown) {
      console.error('Reject application error:', error);
      const errorMessage = error instanceof Error ? error.message : "Failed to reject application";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    }
  };

  const handleShortlistFaculty = async (applicationId: string) => {
    try {
      const response = await adminAPI.shortlistApplication(applicationId);
      
      if (response.success) {
        // Refresh applications list
        const updatedResponse = await adminAPI.getApplications();
        if (updatedResponse.success && updatedResponse.data) {
          const transformedApplications = updatedResponse.data.applications.map(transformBackendApplication);
          setApplications(transformedApplications);
        }

        toast({
          title: "Faculty Shortlisted!",
          description: "Faculty has been shortlisted for interview call.",
        });
      }
    } catch (error: unknown) {
      console.error('Shortlist application error:', error);
      const errorMessage = error instanceof Error ? error.message : "Failed to shortlist application";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    }
  };

  const pendingApplications = applications.filter(app => app.status === 'pending');
  const approvedApplications = applications.filter(app => app.status === 'approved');
  const rejectedApplications = applications.filter(app => app.status === 'rejected');

  // Mock data for dashboard
  const stats = [
    { title: "Total Students", value: "5,247", change: "+12%", icon: Users, color: "text-blue-600" },
    { title: "Faculty Members", value: "342", change: "+5%", icon: UserCheck, color: "text-green-600" },
    { title: "Active Programs", value: "7", change: "0%", icon: BookOpen, color: "text-purple-600" },
    { title: "New Applications", value: pendingApplications.length.toString(), change: `${pendingApplications.length > 0 ? '+' : ''}${pendingApplications.length}`, icon: FileText, color: "text-orange-600" },
  ];

  const recentActivities = [
    { action: "New student admission", user: "FIT2024001", time: "2 hours ago", status: "success" },
    { action: "Faculty profile updated", user: "FAC001", time: "4 hours ago", status: "info" },
    { action: "System maintenance completed", user: "ADMIN001", time: "6 hours ago", status: "success" },
    { action: "Application deadline reminder", user: "System", time: "1 day ago", status: "warning" },
  ];

  const programStats = [
    { name: "Computer Science & Engineering", students: 1240, capacity: 180, utilization: 89 },
    { name: "Electronics & Communication", students: 890, capacity: 120, utilization: 74 },
    { name: "Mechanical Engineering", students: 1100, capacity: 120, utilization: 92 },
    { name: "Civil Engineering", students: 980, capacity: 120, utilization: 82 },
    { name: "Electrical & Electronics", students: 450, capacity: 60, utilization: 75 },
    { name: "Electronics & Instrumentation", students: 420, capacity: 60, utilization: 70 },
    { name: "Computer Science & Design", students: 380, capacity: 60, utilization: 63 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-background">
      {/* Header */}
      <header className="bg-background/95 backdrop-blur-sm border-b border-border/50 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-red-500/10 rounded-lg">
                <Shield className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
                <p className="text-sm text-muted-foreground">Federal Institute of Science And Technology</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="secondary" className="bg-red-500/10 text-red-600 border-red-500/20">
                Administrator
              </Badge>
              <Button variant="outline" onClick={handleLogout} className="gap-2">
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="applications" className="relative">
              Applications
              {pendingApplications.length > 0 && (
                <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs">
                  {pendingApplications.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="faculty">Faculty</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <Card key={index} className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">{stat.title}</p>
                        <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <TrendingUp className="h-3 w-3 text-green-600" />
                          <span className="text-xs text-green-600">{stat.change}</span>
                        </div>
                      </div>
                      <div className={`p-3 rounded-lg bg-secondary/50`}>
                        <Icon className={`h-6 w-6 ${stat.color}`} />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Program Statistics */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Program Enrollment</h3>
              <div className="space-y-4">
                {programStats.map((program, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">{program.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {program.students}/{program.capacity * 4} ({program.utilization}%)
                      </span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${program.utilization}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Recent Activities */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activities</h3>
              <div className="space-y-4">
                {recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-center gap-4 p-3 bg-secondary/30 rounded-lg">
                    <div className={`p-2 rounded-full ${
                      activity.status === 'success' ? 'bg-green-500/10' :
                      activity.status === 'warning' ? 'bg-yellow-500/10' : 'bg-blue-500/10'
                    }`}>
                      {activity.status === 'success' ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : activity.status === 'warning' ? (
                        <AlertTriangle className="h-4 w-4 text-yellow-600" />
                      ) : (
                        <FileText className="h-4 w-4 text-blue-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">by {activity.user} • {activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="applications" className="space-y-6">
            {/* Application Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Pending Applications</p>
                    <p className="text-2xl font-bold text-orange-600">{pendingApplications.length}</p>
                  </div>
                  <Clock className="h-8 w-8 text-orange-600" />
                </div>
              </Card>
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Approved Applications</p>
                    <p className="text-2xl font-bold text-green-600">{approvedApplications.length}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </Card>
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Rejected Applications</p>
                    <p className="text-2xl font-bold text-red-600">{rejectedApplications.length}</p>
                  </div>
                  <X className="h-8 w-8 text-red-600" />
                </div>
              </Card>
            </div>

            {/* Pending Applications */}
            {pendingApplications.length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-orange-600" />
                  Pending Applications ({pendingApplications.length})
                </h3>
                <div className="space-y-4">
                  {pendingApplications.map((application) => (
                    <Card key={application.id} className="p-4 border-l-4 border-l-orange-500">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">
                              {application.type === 'student' 
                                ? (application as StudentApplication).studentName 
                                : (application as FacultyApplication).name}
                            </span>
                            <Badge variant="outline">ID: {application.id}</Badge>
                            <Badge variant={application.type === 'student' ? 'default' : 'secondary'}>
                              {application.type === 'student' ? 'Student' : 'Faculty'}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Mail className="h-4 w-4" />
                            {application.email}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Phone className="h-4 w-4" />
                            {application.phone}
                          </div>
                          
                          {application.type === 'student' && (
                            <>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <School className="h-4 w-4" />
                                {(application as StudentApplication).previousInstitution}
                              </div>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Star className="h-4 w-4" />
                                CGPA: {(application as StudentApplication).cgpa} | {(application as StudentApplication).educationStream}
                              </div>
                            </>
                          )}
                          
                          {application.type === 'faculty' && (
                            <>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <GraduationCap className="h-4 w-4" />
                                {(application as FacultyApplication).degreeName} - CGPA: {(application as FacultyApplication).degreeCGPA}
                              </div>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <BookOpen className="h-4 w-4" />
                                Preferred Subject: {(application as FacultyApplication).preferredSubject}
                              </div>
                            </>
                          )}
                        </div>
                        <div className="space-y-2">
                          {application.type === 'student' && (
                            <div>
                              <p className="text-sm font-medium text-muted-foreground">Preferred Program:</p>
                              <p className="text-sm">{(application as StudentApplication).preferredProgram}</p>
                            </div>
                          )}
                          
                          {application.type === 'faculty' && (
                            <div>
                              <p className="text-sm font-medium text-muted-foreground">Education:</p>
                              <p className="text-sm">
                                {(application as FacultyApplication).collegeName} - {(application as FacultyApplication).universityName}
                              </p>
                              <p className="text-sm">
                                PG: {(application as FacultyApplication).pgCollegeName} ({(application as FacultyApplication).pgStream})
                              </p>
                            </div>
                          )}
                          
                          <div>
                            <p className="text-sm font-medium text-muted-foreground">Why FISAT:</p>
                            <p className="text-sm line-clamp-3">{application.whyFisat}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Submitted: {new Date(application.submittedAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex gap-2 mt-4">
                            <Button 
                              size="sm" 
                              onClick={() => handleApproveApplication(application.id)}
                              className="gap-1"
                            >
                              <Check className="h-4 w-4" />
                              Approve
                            </Button>
                            {application.type === 'faculty' && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleShortlistFaculty(application.id)}
                                className="gap-1"
                              >
                                <UserCheck className="h-4 w-4" />
                                Shortlist
                              </Button>
                            )}
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => handleRejectApplication(application.id)}
                              className="gap-1"
                            >
                              <X className="h-4 w-4" />
                              Reject
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </Card>
            )}

            {/* Recent Approved Applications */}
            {approvedApplications.length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Recently Approved Applications
                </h3>
                <div className="space-y-3">
                  {approvedApplications.slice(0, 5).map((application) => (
                    <div key={application.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                      <div>
                        <p className="font-medium">
                          {application.type === 'student' 
                            ? (application as StudentApplication).studentName 
                            : (application as FacultyApplication).name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {application.type === 'student' 
                            ? (application as StudentApplication).preferredProgram
                            : `Faculty - ${(application as FacultyApplication).preferredSubject}`}
                        </p>
                        <Badge variant={application.type === 'student' ? 'default' : 'secondary'} className="text-xs mt-1">
                          {application.type === 'student' ? 'Student' : 'Faculty'}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-green-600">
                          Username: {application.credentials?.username}
                        </p>
                        {application.credentials?.password && (
                          <div className="mt-1 flex items-center gap-2 justify-end">
                            <span className="text-xs text-muted-foreground">
                              Password: {showPasswordById[application.id] ? application.credentials.password : '••••••••'}
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 px-2"
                              onClick={() => setShowPasswordById(prev => ({ ...prev, [application.id]: !prev[application.id] }))}
                            >
                              {showPasswordById[application.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                          </div>
                        )}
                        <p className="text-xs text-muted-foreground">
                          Approved: {application.reviewedAt ? new Date(application.reviewedAt).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* All Approved Applications with Credentials */}
            {approvedApplications.length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Users className="h-5 w-5 text-green-600" />
                  All Approved Accounts (Students & Faculty)
                </h3>
                <div className="space-y-3">
                  {approvedApplications.map((application) => (
                    <div key={application.id} className="grid md:grid-cols-3 gap-3 items-center p-3 bg-background rounded-lg border">
                      <div className="space-y-1">
                        <p className="font-medium">
                          {application.type === 'student' 
                            ? (application as StudentApplication).studentName 
                            : (application as FacultyApplication).name}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge variant={application.type === 'student' ? 'default' : 'secondary'} className="text-xs">
                            {application.type === 'student' ? 'Student' : 'Faculty'}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{application.applicationId}</span>
                        </div>
                      </div>
                      <div className="text-sm">
                        <span className="font-medium">Username:</span> {application.credentials?.username || '—'}
                      </div>
                      <div className="flex items-center gap-2 justify-start md:justify-end">
                        <span className="text-sm"><span className="font-medium">Password:</span> {application.credentials?.password && showPasswordById[application.id] ? application.credentials.password : (application.credentials?.password ? '••••••••' : '—')}</span>
                        {application.credentials?.password && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 px-2"
                            onClick={() => setShowPasswordById(prev => ({ ...prev, [application.id]: !prev[application.id] }))}
                          >
                            {showPasswordById[application.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* No Applications Message */}
            {applications.length === 0 && (
              <Card className="p-8 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No Applications Yet</h3>
                <p className="text-muted-foreground">New admission applications will appear here for review.</p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="students" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Student Management</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button className="h-20 flex-col gap-2">
                  <Users className="h-6 w-6" />
                  View All Students
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <FileText className="h-6 w-6" />
                  Admission Reports
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <BarChart3 className="h-6 w-6" />
                  Performance Analytics
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="faculty" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Faculty Management</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button className="h-20 flex-col gap-2">
                  <UserCheck className="h-6 w-6" />
                  View All Faculty
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <Calendar className="h-6 w-6" />
                  Schedule Management
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <GraduationCap className="h-6 w-6" />
                  Department Overview
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">System Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button variant="outline" className="h-16 flex-col gap-2">
                  <Settings className="h-5 w-5" />
                  General Settings
                </Button>
                <Button variant="outline" className="h-16 flex-col gap-2">
                  <Shield className="h-5 w-5" />
                  Security Settings
                </Button>
                <Button variant="outline" className="h-16 flex-col gap-2">
                  <Users className="h-5 w-5" />
                  User Management
                </Button>
                <Button variant="outline" className="h-16 flex-col gap-2">
                  <BarChart3 className="h-5 w-5" />
                  System Reports
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
