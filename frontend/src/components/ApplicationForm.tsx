import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { 
  User, 
  Mail, 
  GraduationCap, 
  School, 
  Users, 
  BookOpen, 
  Star,
  CheckCircle,
  AlertCircle,
  FileText,
  Send,
  UserCheck
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { applicationsAPI } from "@/services/api";

interface ApplicationFormProps {
  isOpen: boolean;
  onClose: () => void;
}

const ApplicationForm = ({ isOpen, onClose }: ApplicationFormProps) => {
  const [applicationType, setApplicationType] = useState<'student' | 'faculty' | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { toast } = useToast();

  // Student form data
  const [studentData, setStudentData] = useState({
    studentName: "",
    fatherName: "",
    motherName: "",
    email: "",
    phone: "",
    previousInstitution: "",
    educationStream: "",
    cgpa: "",
    whyFisat: "",
    preferredProgram: ""
  });

  // Faculty form data
  const [facultyData, setFacultyData] = useState({
    name: "",
    email: "",
    phone: "",
    tenthSchoolName: "",
    tenthMarks: "",
    plusTwoSchoolName: "",
    plusTwoStream: "",
    plusTwoMarks: "",
    collegeName: "",
    universityName: "",
    degreeName: "",
    degreeCGPA: "",
    pgCollegeName: "",
    pgStream: "",
    pgCGPA: "",
    preferredSubject: "",
    whyFisat: ""
  });

  const programs = [
    "Computer Science & Engineering",
    "Electronics & Communication Engineering", 
    "Mechanical Engineering",
    "Civil Engineering",
    "Electrical & Electronics Engineering",
    "Electronics & Instrumentation Engineering",
    "Computer Science & Design"
  ];

  const educationStreams = [
    "Science (PCM)",
    "Science (PCB)", 
    "Commerce",
    "Arts/Humanities",
    "Diploma in Engineering",
    "Other"
  ];

  const subjects = [
    "Computer Science",
    "Electronics",
    "Mathematics",
    "Physics",
    "Chemistry",
    "Mechanical Engineering",
    "Civil Engineering",
    "Electrical Engineering"
  ];

  const handleClose = () => {
    setApplicationType(null);
    setCurrentStep(0);
    setErrors({});
    setStudentData({
      studentName: "",
      fatherName: "",
      motherName: "",
      email: "",
      phone: "",
      previousInstitution: "",
      educationStream: "",
      cgpa: "",
      whyFisat: "",
      preferredProgram: ""
    });
    setFacultyData({
      name: "",
      email: "",
      phone: "",
      tenthSchoolName: "",
      tenthMarks: "",
      plusTwoSchoolName: "",
      plusTwoStream: "",
      plusTwoMarks: "",
      collegeName: "",
      universityName: "",
      degreeName: "",
      degreeCGPA: "",
      pgCollegeName: "",
      pgStream: "",
      pgCGPA: "",
      preferredSubject: "",
      whyFisat: ""
    });
    onClose();
  };

  const generateApplicationId = () => {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${applicationType?.toUpperCase()}${timestamp}${random}`;
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      // Prepare application data for backend
      const applicationData = {
        type: applicationType,
        email: applicationType === 'student' ? studentData.email : facultyData.email,
        phone: applicationType === 'student' ? studentData.phone : facultyData.phone,
        whyFisat: applicationType === 'student' ? studentData.whyFisat : facultyData.whyFisat,
        ...(applicationType === 'student' 
          ? { studentData } 
          : { facultyData }
        )
      };

      // Submit to backend API
      const response = await applicationsAPI.submit(applicationData);
      
      if (response.success && response.data) {
        const applicationId = (response.data as { applicationId: string }).applicationId;
        toast({
          title: "Application Submitted Successfully!",
          description: `Your application ID is ${applicationId}. You will receive an email notification once reviewed.`,
        });
        
        handleClose();
      } else {
        throw new Error(response.message || 'Submission failed');
      }
      
    } catch (error: unknown) {
      console.error('Application submission error:', error);
      const errorMessage = error instanceof Error ? error.message : "Failed to submit application. Please try again.";
      toast({
        title: "Submission Failed",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderTypeSelection = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-foreground mb-2">Choose Application Type</h3>
        <p className="text-muted-foreground">Select whether you're applying as a student or faculty member</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-4">
        <Card 
          className="p-6 cursor-pointer hover:shadow-lg transition-all border-2 hover:border-primary/50"
          onClick={() => {
            setApplicationType('student');
            setCurrentStep(1);
          }}
        >
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto">
              <GraduationCap className="h-8 w-8 text-blue-600" />
            </div>
            <h4 className="text-xl font-semibold">Student Application</h4>
            <p className="text-sm text-muted-foreground">Apply for admission to our B.Tech programs</p>
          </div>
        </Card>
        
        <Card 
          className="p-6 cursor-pointer hover:shadow-lg transition-all border-2 hover:border-primary/50"
          onClick={() => {
            setApplicationType('faculty');
            setCurrentStep(1);
          }}
        >
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto">
              <UserCheck className="h-8 w-8 text-green-600" />
            </div>
            <h4 className="text-xl font-semibold">Faculty Application</h4>
            <p className="text-sm text-muted-foreground">Apply to join our teaching faculty</p>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderStudentForm = () => (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground mb-2">Student Application</h3>
        <p className="text-sm text-muted-foreground">Please provide your details for admission</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="studentName">Student Name *</Label>
          <Input
            id="studentName"
            placeholder="Enter your full name"
            value={studentData.studentName}
            onChange={(e) => setStudentData(prev => ({ ...prev, studentName: e.target.value }))}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="email">Email Address *</Label>
          <Input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={studentData.email}
            onChange={(e) => setStudentData(prev => ({ ...prev, email: e.target.value }))}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number *</Label>
          <Input
            id="phone"
            placeholder="Enter 10-digit phone number"
            value={studentData.phone}
            onChange={(e) => setStudentData(prev => ({ ...prev, phone: e.target.value }))}
            maxLength={10}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="fatherName">Father's Name *</Label>
          <Input
            id="fatherName"
            placeholder="Enter father's name"
            value={studentData.fatherName}
            onChange={(e) => setStudentData(prev => ({ ...prev, fatherName: e.target.value }))}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="motherName">Mother's Name *</Label>
          <Input
            id="motherName"
            placeholder="Enter mother's name"
            value={studentData.motherName}
            onChange={(e) => setStudentData(prev => ({ ...prev, motherName: e.target.value }))}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="previousInstitution">Previous Institution *</Label>
          <Input
            id="previousInstitution"
            placeholder="Enter your previous school/college"
            value={studentData.previousInstitution}
            onChange={(e) => setStudentData(prev => ({ ...prev, previousInstitution: e.target.value }))}
          />
        </div>
        
        <div className="space-y-2">
          <Label>Education Stream *</Label>
          <Select value={studentData.educationStream} onValueChange={(value) => setStudentData(prev => ({ ...prev, educationStream: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Select your stream" />
            </SelectTrigger>
            <SelectContent>
              {educationStreams.map((stream) => (
                <SelectItem key={stream} value={stream}>{stream}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="cgpa">CGPA/Percentage *</Label>
          <Input
            id="cgpa"
            placeholder="Enter CGPA (0-10)"
            value={studentData.cgpa}
            onChange={(e) => setStudentData(prev => ({ ...prev, cgpa: e.target.value }))}
          />
        </div>
        
        <div className="space-y-2 md:col-span-2">
          <Label>Preferred Program *</Label>
          <Select value={studentData.preferredProgram} onValueChange={(value) => setStudentData(prev => ({ ...prev, preferredProgram: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Select your preferred B.Tech program" />
            </SelectTrigger>
            <SelectContent>
              {programs.map((program) => (
                <SelectItem key={program} value={program}>{program}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="whyFisat">Why did you choose FISAT College? *</Label>
          <Textarea
            id="whyFisat"
            placeholder="Please share your reasons for choosing FISAT College..."
            value={studentData.whyFisat}
            onChange={(e) => setStudentData(prev => ({ ...prev, whyFisat: e.target.value }))}
            rows={4}
          />
        </div>
      </div>
    </div>
  );

  const renderFacultyForm = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-foreground mb-2">Faculty Application</h3>
        <p className="text-sm text-muted-foreground">Please provide your academic and professional details</p>
      </div>
      
      {/* Personal Information */}
      <div className="space-y-4">
        <h4 className="font-medium text-foreground border-b pb-2">Personal Information</h4>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              placeholder="Enter your full name"
              value={facultyData.name}
              onChange={(e) => setFacultyData(prev => ({ ...prev, name: e.target.value }))}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="facultyEmail">Email Address *</Label>
            <Input
              id="facultyEmail"
              type="email"
              placeholder="Enter your email"
              value={facultyData.email}
              onChange={(e) => setFacultyData(prev => ({ ...prev, email: e.target.value }))}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="facultyPhone">Phone Number *</Label>
            <Input
              id="facultyPhone"
              placeholder="Enter 10-digit phone number"
              value={facultyData.phone}
              onChange={(e) => setFacultyData(prev => ({ ...prev, phone: e.target.value }))}
              maxLength={10}
            />
          </div>
        </div>
      </div>

      {/* 10th Standard */}
      <div className="space-y-4">
        <h4 className="font-medium text-foreground border-b pb-2">10th Standard Details</h4>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="tenthSchoolName">School Name *</Label>
            <Input
              id="tenthSchoolName"
              placeholder="Enter 10th school name"
              value={facultyData.tenthSchoolName}
              onChange={(e) => setFacultyData(prev => ({ ...prev, tenthSchoolName: e.target.value }))}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="tenthMarks">Marks/Percentage *</Label>
            <Input
              id="tenthMarks"
              placeholder="Enter 10th marks"
              value={facultyData.tenthMarks}
              onChange={(e) => setFacultyData(prev => ({ ...prev, tenthMarks: e.target.value }))}
            />
          </div>
        </div>
      </div>

      {/* Plus Two */}
      <div className="space-y-4">
        <h4 className="font-medium text-foreground border-b pb-2">Plus Two Details</h4>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="plusTwoSchoolName">School Name *</Label>
            <Input
              id="plusTwoSchoolName"
              placeholder="Enter Plus Two school name"
              value={facultyData.plusTwoSchoolName}
              onChange={(e) => setFacultyData(prev => ({ ...prev, plusTwoSchoolName: e.target.value }))}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="plusTwoStream">Stream *</Label>
            <Input
              id="plusTwoStream"
              placeholder="Enter stream (e.g., Science)"
              value={facultyData.plusTwoStream}
              onChange={(e) => setFacultyData(prev => ({ ...prev, plusTwoStream: e.target.value }))}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="plusTwoMarks">Marks/Percentage *</Label>
            <Input
              id="plusTwoMarks"
              placeholder="Enter Plus Two marks"
              value={facultyData.plusTwoMarks}
              onChange={(e) => setFacultyData(prev => ({ ...prev, plusTwoMarks: e.target.value }))}
            />
          </div>
        </div>
      </div>

      {/* Graduation */}
      <div className="space-y-4">
        <h4 className="font-medium text-foreground border-b pb-2">Graduation Details</h4>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="collegeName">College Name *</Label>
            <Input
              id="collegeName"
              placeholder="Enter college name"
              value={facultyData.collegeName}
              onChange={(e) => setFacultyData(prev => ({ ...prev, collegeName: e.target.value }))}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="universityName">University Name *</Label>
            <Input
              id="universityName"
              placeholder="Enter university name"
              value={facultyData.universityName}
              onChange={(e) => setFacultyData(prev => ({ ...prev, universityName: e.target.value }))}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="degreeName">Degree Name *</Label>
            <Input
              id="degreeName"
              placeholder="Enter degree name (e.g., B.Tech CSE)"
              value={facultyData.degreeName}
              onChange={(e) => setFacultyData(prev => ({ ...prev, degreeName: e.target.value }))}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="degreeCGPA">CGPA *</Label>
            <Input
              id="degreeCGPA"
              placeholder="Enter CGPA (0-10)"
              value={facultyData.degreeCGPA}
              onChange={(e) => setFacultyData(prev => ({ ...prev, degreeCGPA: e.target.value }))}
            />
          </div>
        </div>
      </div>

      {/* Post Graduation */}
      <div className="space-y-4">
        <h4 className="font-medium text-foreground border-b pb-2">Post Graduation Details</h4>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="pgCollegeName">PG College Name *</Label>
            <Input
              id="pgCollegeName"
              placeholder="Enter PG college name"
              value={facultyData.pgCollegeName}
              onChange={(e) => setFacultyData(prev => ({ ...prev, pgCollegeName: e.target.value }))}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="pgStream">PG Stream of Study *</Label>
            <Input
              id="pgStream"
              placeholder="Enter PG stream"
              value={facultyData.pgStream}
              onChange={(e) => setFacultyData(prev => ({ ...prev, pgStream: e.target.value }))}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="pgCGPA">PG CGPA *</Label>
            <Input
              id="pgCGPA"
              placeholder="Enter PG CGPA"
              value={facultyData.pgCGPA}
              onChange={(e) => setFacultyData(prev => ({ ...prev, pgCGPA: e.target.value }))}
            />
          </div>
        </div>
      </div>

      {/* Teaching Preference */}
      <div className="space-y-4">
        <h4 className="font-medium text-foreground border-b pb-2">Teaching Preference</h4>
        <div className="space-y-2">
          <Label>Preferred Subject to Teach *</Label>
          <Select value={facultyData.preferredSubject} onValueChange={(value) => setFacultyData(prev => ({ ...prev, preferredSubject: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Select preferred subject" />
            </SelectTrigger>
            <SelectContent>
              {subjects.map((subject) => (
                <SelectItem key={subject} value={subject}>{subject}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="facultyWhyFisat">Why did you choose FISAT College? *</Label>
          <Textarea
            id="facultyWhyFisat"
            placeholder="Please share your reasons for choosing FISAT College as your teaching destination..."
            value={facultyData.whyFisat}
            onChange={(e) => setFacultyData(prev => ({ ...prev, whyFisat: e.target.value }))}
            rows={4}
          />
        </div>
      </div>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            FISAT Application Portal
          </DialogTitle>
          <DialogDescription>
            {applicationType === null && "Choose your application type to get started"}
            {applicationType === 'student' && "Complete your student admission application"}
            {applicationType === 'faculty' && "Complete your faculty application"}
          </DialogDescription>
        </DialogHeader>
        
        <div className="min-h-[400px]">
          {currentStep === 0 && renderTypeSelection()}
          {currentStep === 1 && applicationType === 'student' && renderStudentForm()}
          {currentStep === 1 && applicationType === 'faculty' && renderFacultyForm()}
        </div>
        
        <div className="flex justify-between pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => {
              if (currentStep === 1) {
                setCurrentStep(0);
                setApplicationType(null);
              } else {
                handleClose();
              }
            }}
          >
            {currentStep === 1 ? 'Back' : 'Cancel'}
          </Button>
          
          {currentStep === 1 && (
            <Button 
              onClick={handleSubmit} 
              disabled={isSubmitting}
              className="gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Submit Application
                </>
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ApplicationForm;
