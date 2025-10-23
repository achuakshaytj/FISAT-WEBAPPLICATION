import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, BookOpen, FileText, ClipboardCheck, BarChart3, Star, Library, Chrome, User, Home, TrendingUp, FolderOpen, BookMarked, Briefcase, Bell, MessageSquare, AlertCircle, Scale, Users, Utensils, Calendar, ThumbsUp, HelpCircle, Video, LogOut, Eye, EyeOff, Lock, CheckCircle, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { authAPI, apiUtils, applicationsAPI } from "@/services/api";

const StudentPortal = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeSection, setActiveSection] = useState("profile");
  const { toast } = useToast();

  // Check if user is already logged in on component mount
  useState(() => {
    if (apiUtils.isAuthenticated()) {
      const user = apiUtils.getCurrentUser();
      if (user) {
        if (user.userType === 'student') {
          setIsLoggedIn(true);
        } else if (user.userType === 'admin') {
          navigate("/admin-dashboard");
        } else if (user.userType === 'faculty') {
          navigate("/faculty-dashboard");
        }
      }
    }
  });

  // Determine user type based on username prefix (for display purposes)
  const getUserType = (username: string) => {
    if (username === "admin") return "admin";
    if (username.startsWith("FIT")) return "student";
    if (username.startsWith("FAC")) return "faculty";
    return null;
  };

  // Get user type display name and color
  const getUserTypeInfo = (username: string) => {
    const type = getUserType(username);
    switch (type) {
      case "admin":
        return { name: "Admin", color: "text-red-600", bgColor: "bg-red-50", borderColor: "border-red-200" };
      case "student":
        return { name: "Student", color: "text-blue-600", bgColor: "bg-blue-50", borderColor: "border-blue-200" };
      case "faculty":
        return { name: "Faculty", color: "text-green-600", bgColor: "bg-green-50", borderColor: "border-green-200" };
      default:
        return null;
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Basic validation
    if (!username.trim() || !password.trim()) {
      setError("Please enter both username and password");
      setIsLoading(false);
      return;
    }

    try {
      // Call backend API for authentication
      const loginResponse = await authAPI.login(username, password);
      
      const userTypeInfo = getUserTypeInfo(username);
      toast({
        title: "Login Successful!",
        description: `Welcome ${userTypeInfo?.name || loginResponse.user.userType}! Redirecting to your dashboard...`,
      });

      // Redirect based on user type from backend response
      switch (loginResponse.user.userType) {
        case "admin":
          navigate("/admin-dashboard");
          break;
        case "student":
          setIsLoggedIn(true); // Stay on student portal for students
          break;
        case "faculty":
          navigate("/faculty-dashboard");
          break;
        default:
          setError("Invalid user type");
      }

    } catch (error: unknown) {
      console.error('Login error:', error);
      const errorMessage = error instanceof Error ? error.message : "Login failed. Please check your credentials.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      setIsLoggedIn(false);
      setUsername("");
      setPassword("");
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      });
    } catch (error) {
      console.error('Logout error:', error);
      // Clear local state even if API call fails
      setIsLoggedIn(false);
      setUsername("");
      setPassword("");
    }
  };

  const benefits = [
    { icon: BookOpen, text: "Learning convenience" },
    { icon: FileText, text: "Access course materials" },
    { icon: ClipboardCheck, text: "Submit assignments online" },
    { icon: BarChart3, text: "Tests appear online" },
    { icon: Star, text: "Access to results of various tests" },
    { icon: Star, text: "Evaluate or rate the faculty" },
    { icon: Library, text: "Easy library access" },
  ];

  const sidebarItems = [
    { id: "profile", label: "My Profile", icon: User },
    { id: "documents", label: "My Documents", icon: FolderOpen },
    { id: "attendance", label: "Attendance", icon: ClipboardCheck },
    { id: "assignments", label: "Assignment Mark", icon: FileText },
    { id: "performance", label: "My Performance", icon: TrendingUp },
    { id: "results", label: "University Results", icon: BarChart3 },
    { id: "hostel", label: "Hostel & Transport", icon: Home },
    { id: "messages", label: "Message Box", icon: MessageSquare },
    { id: "grievance", label: "Student's Grievance", icon: AlertCircle },
    { id: "rules", label: "Rules and Regulations", icon: Scale },
    { id: "committee", label: "Committee", icon: Users },
    { id: "mess", label: "Mess", icon: Utensils },
    { id: "leave", label: "Leave Management", icon: Calendar },
    { id: "feedback", label: "Feedback", icon: ThumbsUp },
    { id: "quiz", label: "Quiz And Course Survey", icon: HelpCircle },
    { id: "online", label: "Online Meetings", icon: Video },
  ];

  const [mockStudentData, setMockStudentData] = useState({
    rollNo: "-",
    universityRegNo: "",
    admissionNo: "-",
    name: "-",
    email: "-",
    gender: "-",
    birthDay: "-",
    fatherName: "-",
    motherName: "-",
    address: "-",
    studentPhone: "-",
    parentPhone: "-",
    admissionDate: "-",
    religion: "-",
    caste: "-",
    sslcPercentage: "-",
    plusTwoPercentage: "-",
    previousInstitution: "-",
    educationStream: "-",
    cgpa: "-",
    preferredProgram: "-",
  });

  // Edit fields
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [editFatherName, setEditFatherName] = useState("");
  const [editMotherName, setEditMotherName] = useState("");
  const [editParentPhone, setEditParentPhone] = useState("");
  const [editSSLC, setEditSSLC] = useState("");
  const [editPlusTwo, setEditPlusTwo] = useState("");
  const [editPrevInstitution, setEditPrevInstitution] = useState("");
  const [editEducationStream, setEditEducationStream] = useState("");
  const [editCgpa, setEditCgpa] = useState("");
  const [editPreferredProgram, setEditPreferredProgram] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  // Load latest application + user profile after login
  useState(() => {
    if (isLoggedIn) {
      (async () => {
        try {
          const user = apiUtils.getCurrentUser();
          const profEmail = user?.email || "-";
          // Fetch latest application for this user
          const latest = await applicationsAPI.getMyLatest();
          const app = latest?.data?.application;
          const isStudent = user?.userType === 'student';
          const studentData = isStudent ? (app?.studentData || {}) : {};

          const mapped = {
            rollNo: app?.applicationId || user?.username || "-",
            universityRegNo: "",
            admissionNo: app?.applicationId || user?.username || "-",
            name: (studentData.studentName as string) || (user?.profile as any)?.name || user?.username || "-",
            email: profEmail,
            gender: (user?.profile as any)?.gender || "-",
            birthDay: (user?.profile as any)?.birthDay || "-",
            fatherName: (studentData.fatherName as string) || "-",
            motherName: (studentData.motherName as string) || "-",
            address: (user?.profile as any)?.address || "-",
            studentPhone: (user?.profile as any)?.phone || "-",
            parentPhone: (studentData.parentPhone as string) || "-",
            admissionDate: (user?.profile as any)?.admissionDate || "-",
            religion: (user?.profile as any)?.religion || "-",
            caste: (user?.profile as any)?.caste || "-",
            sslcPercentage: (studentData.sslcPercentage as string) || "-",
            plusTwoPercentage: (studentData.plusTwoPercentage as string) || "-",
            previousInstitution: (studentData.previousInstitution as string) || "-",
            educationStream: (studentData.educationStream as string) || "-",
            cgpa: (studentData.cgpa as string) || "-",
            preferredProgram: (studentData.preferredProgram as string) || "-",
          } as any;
          setMockStudentData(mapped);
          setEditName(mapped.name || "");
          setEditPhone(mapped.studentPhone !== '-' ? mapped.studentPhone : (user?.profile as any)?.phone || "");
          setEditAddress(mapped.address !== '-' ? mapped.address : (user?.profile as any)?.address || "");
          setEditFatherName(mapped.fatherName !== '-' ? mapped.fatherName : "");
          setEditMotherName(mapped.motherName !== '-' ? mapped.motherName : "");
          setEditParentPhone(mapped.parentPhone !== '-' ? mapped.parentPhone : "");
          setEditSSLC(mapped.sslcPercentage !== '-' ? mapped.sslcPercentage : "");
          setEditPlusTwo(mapped.plusTwoPercentage !== '-' ? mapped.plusTwoPercentage : "");
          setEditPrevInstitution(mapped.previousInstitution !== '-' ? mapped.previousInstitution : "");
          setEditEducationStream(mapped.educationStream !== '-' ? mapped.educationStream : "");
          setEditCgpa(mapped.cgpa !== '-' ? mapped.cgpa : "");
          setEditPreferredProgram(mapped.preferredProgram !== '-' ? mapped.preferredProgram : "");
        } catch {
          // non-fatal
        }
      })();
    }
  });

  const saveProfileEdits = async () => {
    try {
      setSavingProfile(true);
      const updated = await authAPI.updateProfile({
        name: editName,
        phone: editPhone,
        address: editAddress,
        fatherName: editFatherName,
        motherName: editMotherName,
        parentPhone: editParentPhone,
        sslcPercentage: editSSLC,
        plusTwoPercentage: editPlusTwo,
        previousInstitution: editPrevInstitution,
        educationStream: editEducationStream,
        cgpa: editCgpa,
        preferredProgram: editPreferredProgram,
      });
      setMockStudentData((prev) => ({
        ...prev,
        name: (updated.profile as any)?.name || editName || prev.name,
        studentPhone: (updated.profile as any)?.phone || editPhone || prev.studentPhone,
        address: (updated.profile as any)?.address || editAddress || prev.address,
        fatherName: (updated.profile as any)?.fatherName || editFatherName || prev.fatherName,
        motherName: (updated.profile as any)?.motherName || editMotherName || prev.motherName,
        parentPhone: (updated.profile as any)?.parentPhone || editParentPhone || prev.parentPhone,
        sslcPercentage: (updated.profile as any)?.sslcPercentage || editSSLC || prev.sslcPercentage,
        plusTwoPercentage: (updated.profile as any)?.plusTwoPercentage || editPlusTwo || prev.plusTwoPercentage,
        previousInstitution: (updated.profile as any)?.previousInstitution || editPrevInstitution || prev.previousInstitution,
        educationStream: (updated.profile as any)?.educationStream || editEducationStream || prev.educationStream,
        cgpa: (updated.profile as any)?.cgpa || editCgpa || prev.cgpa,
        preferredProgram: (updated.profile as any)?.preferredProgram || editPreferredProgram || prev.preferredProgram,
      }));
      toast({ title: "Profile updated", description: "Your changes have been saved." });
    } catch (e) {
      toast({ title: "Error", description: "Failed to update profile", variant: "destructive" });
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async () => {
    try {
      setSavingPassword(true);
      if (!currentPassword || !newPassword) {
        toast({ title: "Validation", description: "Enter current and new password" });
        return;
      }
      const res = await authAPI.changePassword(currentPassword, newPassword);
      if (res?.success === false) throw new Error(res.message);
      setCurrentPassword("");
      setNewPassword("");
      toast({ title: "Password changed", description: "Your password has been updated." });
    } catch {
      toast({ title: "Error", description: "Failed to change password", variant: "destructive" });
    } finally {
      setSavingPassword(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        
        <main className="flex-1 bg-gradient-to-b from-secondary/30 to-background">
          {/* Hero Section */}
          <section className="py-12 bg-primary text-primary-foreground">
            <div className="container mx-auto px-4 text-center">
              <h1 className="text-4xl font-bold mb-4">FISAT Student Portal</h1>
              <p className="text-lg opacity-90">
                Convenience and the ability to learn at any place and any time.
              </p>
            </div>
          </section>

          {/* Abstract Section */}
          <section className="py-12 bg-secondary/20">
            <div className="container mx-auto px-4 max-w-4xl">
              <h2 className="text-3xl font-bold text-center mb-6">About the Portal</h2>
              <p className="text-lg text-foreground/80 leading-relaxed text-center">
                The FISAT Student Portal is a comprehensive digital platform designed to streamline your academic journey. 
                Access course materials, submit assignments, view test results, and engage with faculty—all from a single, 
                secure interface. Our portal empowers students with 24/7 access to essential academic resources, enabling 
                flexible learning and efficient communication between students, faculty, and administration.
              </p>
            </div>
          </section>

          {/* Main Content */}
          <section className="py-16">
            <div className="container mx-auto px-4">
              <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto">
                {/* Student Benefits */}
                <div>
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                      <GraduationCap className="w-10 h-10 text-primary" />
                    </div>
                    <h2 className="text-3xl font-bold">Student Benefits</h2>
                  </div>

                  <div className="space-y-4">
                    {benefits.map((benefit, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <p className="text-foreground/80">{benefit.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Login Card */}
                <div>
                  <Card className="shadow-lg">
                    <CardHeader className="text-center">
                      <CardTitle className="text-2xl">Sign In</CardTitle>
                      <CardDescription>Access your account - Admin, Student, or Faculty</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleSignIn} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="username">Username</Label>
                          <div className="relative">
                            <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              id="username"
                              type="text"
                              placeholder="Enter your username"
                              value={username}
                              onChange={(e) => setUsername(e.target.value)}
                              className="pl-10"
                              disabled={isLoading}
                              required
                            />
                          </div>
                          
                          {/* User Type Indicator */}
                          {username && getUserTypeInfo(username) && (
                            <div className={`flex items-center gap-2 p-2 rounded-md ${getUserTypeInfo(username)?.bgColor} ${getUserTypeInfo(username)?.borderColor} border`}>
                              <CheckCircle className={`h-4 w-4 ${getUserTypeInfo(username)?.color}`} />
                              <span className={`text-sm font-medium ${getUserTypeInfo(username)?.color}`}>
                                {getUserTypeInfo(username)?.name} Login Detected
                              </span>
                            </div>
                          )}
                          
                          {/* Username Format Help */}
                          <div className="text-xs text-muted-foreground space-y-1">
                            <p>Username formats:</p>
                            <ul className="ml-4 space-y-1">
                              <li>• <span className="font-medium">ADMIN</span>xxx - Admin Login</li>
                              <li>• <span className="font-medium">FIT</span>xxx - Student Login</li>
                              <li>• <span className="font-medium">FAC</span>xxx - Faculty Login</li>
                            </ul>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="password">Password</Label>
                          <div className="relative">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Star className="h-4 w-4" />
                              CGPA: {mockStudentData.cgpa} | {mockStudentData.educationStream}
                            </div>
                            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              id="password"
                              type={showPassword ? "text" : "password"}
                              placeholder="Enter your password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              className="pl-10 pr-10"
                              disabled={isLoading}
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                              disabled={isLoading}
                            >
                              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>

                        {/* Error Message */}
                        {error && (
                          <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{error}</AlertDescription>
                          </Alert>
                        )}

                        <Button
                          type="submit"
                          className="w-full"
                          size="lg"
                          disabled={isLoading || !username.trim() || !password.trim()}
                        >
                          {isLoading ? (
                            <div className="flex items-center gap-2">
                              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                              Signing In...
                            </div>
                          ) : (
                            "Sign In"
                          )}
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          className="w-full"
                          size="lg"
                          disabled={isLoading}
                        >
                          <Chrome className="w-5 h-5 mr-2" />
                          Sign in with Google
                        </Button>

                        <div className="text-center">
                          <a href="#" className="text-sm text-primary hover:underline">
                            Forgot Password?
                          </a>
                        </div>
                      </form>

                      {/* Demo Credentials */}
                      <div className="mt-6 p-4 bg-secondary/50 rounded-lg">
                        <h4 className="text-sm font-medium text-foreground mb-2">Demo Credentials:</h4>
                        <div className="text-xs text-muted-foreground space-y-1">
                          <p><span className="font-medium">Admin:</span> ADMIN001 / password</p>
                          <p><span className="font-medium">Student:</span> FIT2024001 / password</p>
                          <p><span className="font-medium">Faculty:</span> FAC001 / password</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation Bar */}
      <nav className="bg-primary text-primary-foreground shadow-md">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-6">
              <button className="flex items-center gap-2 hover:opacity-80">
                <Home className="w-4 h-4" />
                <span className="text-sm">Home</span>
              </button>
              <button className="flex items-center gap-2 hover:opacity-80">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm">My performance</span>
              </button>
              <button className="flex items-center gap-2 hover:opacity-80">
                <FolderOpen className="w-4 h-4" />
                <span className="text-sm">Documents</span>
              </button>
              <button className="flex items-center gap-2 hover:opacity-80">
                <BookMarked className="w-4 h-4" />
                <span className="text-sm">My Library</span>
              </button>
              <button className="flex items-center gap-2 hover:opacity-80">
                <Briefcase className="w-4 h-4" />
                <span className="text-sm">Placements</span>
              </button>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => navigate('/linkwee')} className="flex items-center gap-2 hover:opacity-80">
                <MessageSquare className="w-4 h-4" />
                <span className="text-sm">Linkwee</span>
              </button>
              <button className="relative hover:opacity-80">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  0
                </span>
              </button>
              <button onClick={handleLogout} className="flex items-center gap-2 hover:opacity-80">
                <LogOut className="w-4 h-4" />
                <span className="text-sm">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Dashboard */}
      <main className="flex-1 bg-secondary/10">
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-12 gap-6">
            {/* Sidebar */}
            <aside className="col-span-12 lg:col-span-3">
              <Card className="shadow-md">
                <CardContent className="p-0">
                  {/* Profile Photo */}
                  <div className="p-6 border-b">
                    <div className="w-32 h-32 mx-auto bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                      <User className="w-16 h-16 text-muted-foreground" />
                    </div>
                  </div>

                  {/* Navigation Menu */}
                  <div className="py-2">
                    <div className="px-4 py-2 bg-primary text-primary-foreground font-semibold">
                      Profile Settings
                    </div>
                    {sidebarItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setActiveSection(item.id)}
                          className={`w-full flex items-center gap-3 px-6 py-3 text-sm hover:bg-secondary/50 transition-colors ${
                            activeSection === item.id ? "bg-secondary font-medium" : ""
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </aside>

            {/* Main Content Area */}
            <div className="col-span-12 lg:col-span-9">
              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle className="text-2xl">MY PROFILE</CardTitle>
                  <p className="text-sm text-muted-foreground">Field(s) marked with * are required</p>
                </CardHeader>
                <CardContent className="space-y-8">
                  {/* Edit My Profile (Student editable) */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 pb-2 border-b">Edit My Profile</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-muted-foreground">Name:</Label>
                        <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Phone:</Label>
                        <Input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
                      </div>
                      <div className="md:col-span-2">
                        <Label className="text-muted-foreground">Address:</Label>
                        <Input value={editAddress} onChange={(e) => setEditAddress(e.target.value)} />
                      </div>
                    </div>
                    <div className="mt-3">
                      <Button onClick={saveProfileEdits} disabled={savingProfile}>{savingProfile ? 'Saving...' : 'Save Changes'}</Button>
                    </div>
                  </div>
                  {/* Account Details */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 pb-2 border-b">Account Details</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-muted-foreground">Roll No:</Label>
                        <p className="font-medium">{mockStudentData.rollNo}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">University Reg. No:</Label>
                        <p className="font-medium">{mockStudentData.universityRegNo || "-"}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Admission No:</Label>
                        <p className="font-medium">{mockStudentData.admissionNo}</p>
                      </div>
                    </div>
                  </div>

                  {/* Profile Details */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 pb-2 border-b">Profile Details</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-muted-foreground">Name:*</Label>
                        <p className="font-medium">{mockStudentData.name}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Email:*</Label>
                        <p className="font-medium">{mockStudentData.email}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Gender:*</Label>
                        <p className="font-medium capitalize">{mockStudentData.gender}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Birth Day:*</Label>
                        <p className="font-medium">{mockStudentData.birthDay}</p>
                      </div>
                    </div>
                  </div>

                  {/* Personal Details (Editable) */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 pb-2 border-b">Personal Details</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-muted-foreground">Father:*</Label>
                        <Input value={editFatherName} onChange={(e)=>setEditFatherName(e.target.value)} />
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Mother:*</Label>
                        <Input value={editMotherName} onChange={(e)=>setEditMotherName(e.target.value)} />
                      </div>
                      <div className="md:col-span-2">
                        <Label className="text-muted-foreground">Address:*</Label>
                        <Input value={editAddress} onChange={(e)=>setEditAddress(e.target.value)} />
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Student Phone (MOB):*</Label>
                        <Input value={editPhone} onChange={(e)=>setEditPhone(e.target.value)} />
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Parent Phone (MOB):*</Label>
                        <Input value={editParentPhone} onChange={(e)=>setEditParentPhone(e.target.value)} />
                      </div>
                    </div>
                    <div className="mt-3">
                      <Button onClick={saveProfileEdits} disabled={savingProfile}>{savingProfile ? 'Saving...' : 'Save Personal Details'}</Button>
                    </div>
                  </div>

                  {/* Admission Details */}
                  <div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-muted-foreground">Admission Date:</Label>
                        <p className="font-medium">{mockStudentData.admissionDate}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Religion:</Label>
                        <p className="font-medium">{mockStudentData.religion}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Caste:</Label>
                        <p className="font-medium">{mockStudentData.caste}</p>
                      </div>
                    </div>
                  </div>

                  {/* Previous Institution Details (Editable) */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 pb-2 border-b">Previous Institution Details</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-muted-foreground">SSLC Percentage:</Label>
                        <Input value={editSSLC} onChange={(e)=>setEditSSLC(e.target.value)} />
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Plus Two Percentage:</Label>
                        <Input value={editPlusTwo} onChange={(e)=>setEditPlusTwo(e.target.value)} />
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Previous Institution:</Label>
                        <Input value={editPrevInstitution} onChange={(e)=>setEditPrevInstitution(e.target.value)} />
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Education Stream:</Label>
                        <Input value={editEducationStream} onChange={(e)=>setEditEducationStream(e.target.value)} />
                      </div>
                      <div>
                        <Label className="text-muted-foreground">CGPA:</Label>
                        <Input value={editCgpa} onChange={(e)=>setEditCgpa(e.target.value)} />
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Preferred Program:</Label>
                        <Input value={editPreferredProgram} onChange={(e)=>setEditPreferredProgram(e.target.value)} />
                      </div>
                    </div>
                    <div className="mt-3">
                      <Button onClick={saveProfileEdits} disabled={savingProfile}>{savingProfile ? 'Saving...' : 'Save Institutional Details'}</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default StudentPortal;
