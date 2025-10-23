import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BookOpen, 
  Users, 
  Calendar, 
  FileText, 
  Clock, 
  GraduationCap,
  LogOut,
  UserCheck,
  BarChart3,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  Star
} from "lucide-react";

const FacultyDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");

  const handleLogout = () => {
    navigate("/signin");
  };

  // Mock data for faculty dashboard
  const stats = [
    { title: "My Courses", value: "6", change: "+1", icon: BookOpen, color: "text-blue-600" },
    { title: "Total Students", value: "240", change: "+15", icon: Users, color: "text-green-600" },
    { title: "Pending Assignments", value: "18", change: "-3", icon: FileText, color: "text-orange-600" },
    { title: "This Week Classes", value: "12", change: "0", icon: Calendar, color: "text-purple-600" },
  ];

  const courses = [
    {
      id: 1,
      name: "Data Structures & Algorithms",
      code: "CS301",
      students: 45,
      semester: "5th Sem",
      department: "CSE",
      nextClass: "Today 10:00 AM",
      status: "active"
    },
    {
      id: 2,
      name: "Database Management Systems",
      code: "CS401",
      students: 42,
      semester: "7th Sem",
      department: "CSE",
      nextClass: "Tomorrow 2:00 PM",
      status: "active"
    },
    {
      id: 3,
      name: "Software Engineering",
      code: "CS501",
      students: 38,
      semester: "9th Sem",
      department: "CSE",
      nextClass: "Wed 11:00 AM",
      status: "active"
    },
    {
      id: 4,
      name: "Computer Networks",
      code: "CS402",
      students: 40,
      semester: "7th Sem",
      department: "CSE",
      nextClass: "Thu 3:00 PM",
      status: "active"
    }
  ];

  const recentActivities = [
    { action: "Assignment submitted", course: "CS301", student: "FIT2024001", time: "2 hours ago", status: "success" },
    { action: "New question posted", course: "CS401", student: "FIT2024015", time: "4 hours ago", status: "info" },
    { action: "Grade updated", course: "CS501", student: "FIT2024032", time: "6 hours ago", status: "success" },
    { action: "Assignment deadline reminder", course: "CS402", student: "System", time: "1 day ago", status: "warning" },
  ];

  const upcomingClasses = [
    { course: "Data Structures & Algorithms", time: "10:00 AM", room: "Lab 1", type: "Practical" },
    { course: "Database Management Systems", time: "2:00 PM", room: "Room 201", type: "Theory" },
    { course: "Software Engineering", time: "4:00 PM", room: "Room 105", type: "Theory" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-background">
      {/* Header */}
      <header className="bg-background/95 backdrop-blur-sm border-b border-border/50 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <GraduationCap className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Faculty Dashboard</h1>
                <p className="text-sm text-muted-foreground">Dr. John Smith • Computer Science Department</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="secondary" className="bg-green-500/10 text-green-600 border-green-500/20">
                Faculty Member
              </Badge>
              <Button variant="ghost" onClick={() => navigate('/linkwee')} className="gap-2">
                <MessageSquare className="h-4 w-4" />
                Linkwee
              </Button>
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
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="courses">My Courses</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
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
                          <span className="text-xs text-green-600">{stat.change} this month</span>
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

            {/* Today's Schedule */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Today's Classes</h3>
              <div className="space-y-4">
                {upcomingClasses.map((class_, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 bg-secondary/30 rounded-lg">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Clock className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground">{class_.course}</h4>
                      <p className="text-sm text-muted-foreground">{class_.time} • {class_.room} • {class_.type}</p>
                    </div>
                    <Badge variant="outline">{class_.type}</Badge>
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
                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                      ) : (
                        <MessageSquare className="h-4 w-4 text-blue-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.course} • {activity.student} • {activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="courses" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {courses.map((course) => (
                <Card key={course.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{course.name}</h3>
                      <p className="text-sm text-muted-foreground">{course.code} • {course.department}</p>
                    </div>
                    <Badge variant="secondary">{course.semester}</Badge>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{course.students} Students</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Next: {course.nextClass}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 mt-4">
                    <Button size="sm" className="flex-1">View Course</Button>
                    <Button size="sm" variant="outline">Attendance</Button>
                  </div>
                </Card>
              ))}
            </div>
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
                  <BarChart3 className="h-6 w-6" />
                  Grade Reports
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <FileText className="h-6 w-6" />
                  Assignment Review
                </Button>
              </div>
            </Card>

            {/* Quick Student Stats */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Student Performance Overview</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-green-500/10 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">85%</div>
                  <div className="text-sm text-muted-foreground">Average Grade</div>
                </div>
                <div className="text-center p-4 bg-blue-500/10 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">92%</div>
                  <div className="text-sm text-muted-foreground">Attendance Rate</div>
                </div>
                <div className="text-center p-4 bg-purple-500/10 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">78%</div>
                  <div className="text-sm text-muted-foreground">Assignment Completion</div>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Weekly Schedule</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Button variant="outline" className="h-16 flex-col gap-2">
                  <Calendar className="h-5 w-5" />
                  View Full Schedule
                </Button>
                <Button variant="outline" className="h-16 flex-col gap-2">
                  <Clock className="h-5 w-5" />
                  Time Table
                </Button>
                <Button variant="outline" className="h-16 flex-col gap-2">
                  <UserCheck className="h-5 w-5" />
                  Mark Attendance
                </Button>
              </div>
            </Card>

            {/* This Week's Classes */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">This Week's Classes</h3>
              <div className="space-y-4">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day, index) => (
                  <div key={day} className="p-4 border border-border/50 rounded-lg">
                    <h4 className="font-medium text-foreground mb-2">{day}</h4>
                    <div className="space-y-2">
                      {courses.slice(0, 2).map((course, courseIndex) => (
                        <div key={courseIndex} className="flex items-center justify-between text-sm">
                          <span>{course.name}</span>
                          <span className="text-muted-foreground">{10 + courseIndex}:00 AM - {11 + courseIndex}:00 AM</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default FacultyDashboard;
