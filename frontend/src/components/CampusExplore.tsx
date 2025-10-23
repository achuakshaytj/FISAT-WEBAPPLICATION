import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Code, Cpu, Building2, Zap, Brain, Wrench, Gauge, Users, Clock, GraduationCap, MapPin } from "lucide-react";

const CampusExplore = () => {
  const [selectedProgram, setSelectedProgram] = useState<number | null>(null);

  const programs = [
    {
      id: 1,
      icon: Building2,
      title: "Civil Engineering",
      duration: "4 Years",
      intake: "120 Seats",
      description: "Build the infrastructure of tomorrow with structural design and construction management.",
      detailedDescription: "Our Civil Engineering program focuses on sustainable infrastructure development, smart city planning, and advanced construction technologies. Students gain hands-on experience with modern surveying equipment, structural analysis software, and green building techniques.",
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
      borderColor: "border-orange-500/20",
      highlights: ["Structural Engineering", "Transportation Systems", "Environmental Engineering", "Geotechnical Engineering"],
      careerPaths: ["Structural Engineer", "Project Manager", "Urban Planner", "Construction Manager"]
    },
    {
      id: 2,
      icon: Code,
      title: "Computer Science & Engineering",
      duration: "4 Years",
      intake: "180 Seats",
      description: "Master programming, algorithms, AI, and software development with cutting-edge curriculum.",
      detailedDescription: "Our flagship CSE program combines theoretical foundations with practical applications in emerging technologies. Students work on real-world projects involving AI, machine learning, cloud computing, and software engineering best practices.",
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      borderColor: "border-blue-500/20",
      highlights: ["Artificial Intelligence", "Data Science", "Cloud Computing", "Software Engineering"],
      careerPaths: ["Software Developer", "Data Scientist", "AI Engineer", "Full Stack Developer"]
    },
    {
      id: 3,
      icon: Cpu,
      title: "Electronics & Communication Engineering",
      duration: "4 Years",
      intake: "120 Seats",
      description: "Dive into embedded systems, VLSI, telecommunications, and IoT technologies.",
      detailedDescription: "This program covers the complete spectrum of electronics and communication technologies, from analog circuits to digital signal processing, wireless communications, and IoT systems. Students gain expertise in both hardware and software aspects.",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      borderColor: "border-purple-500/20",
      highlights: ["VLSI Design", "Wireless Communication", "Embedded Systems", "Signal Processing"],
      careerPaths: ["Electronics Engineer", "Telecom Engineer", "Embedded Systems Developer", "RF Engineer"]
    },
    {
      id: 4,
      icon: Zap,
      title: "Electrical & Electronics Engineering",
      duration: "4 Years",
      intake: "60 Seats",
      description: "Power systems, renewable energy, and electrical automation at your fingertips.",
      detailedDescription: "Focus on power generation, transmission, distribution, and renewable energy systems. The program emphasizes smart grid technologies, electric vehicles, and sustainable energy solutions for the future.",
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/10",
      borderColor: "border-yellow-500/20",
      highlights: ["Power Systems", "Renewable Energy", "Smart Grids", "Electric Vehicles"],
      careerPaths: ["Power Engineer", "Renewable Energy Specialist", "Electrical Designer", "Grid Engineer"]
    },
    {
      id: 5,
      icon: Gauge,
      title: "Electronics & Instrumentation Engineering",
      duration: "4 Years",
      intake: "60 Seats",
      description: "Precision measurement, control systems, and industrial automation technologies.",
      detailedDescription: "Specialized program focusing on measurement techniques, process control, and industrial automation. Students learn to design and implement sophisticated control systems for various industries.",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      borderColor: "border-green-500/20",
      highlights: ["Process Control", "Industrial Automation", "Instrumentation Design", "Sensor Technology"],
      careerPaths: ["Instrumentation Engineer", "Process Control Engineer", "Automation Specialist", "Quality Control Engineer"]
    },
    {
      id: 6,
      icon: Wrench,
      title: "Mechanical Engineering",
      duration: "4 Years",
      intake: "120 Seats",
      description: "Design, manufacture, and innovate with robotics, thermodynamics, and mechanics.",
      detailedDescription: "Comprehensive mechanical engineering program covering design, manufacturing, thermal systems, and robotics. Students work with CAD/CAM software, 3D printing, and advanced manufacturing technologies.",
      color: "text-red-500",
      bgColor: "bg-red-500/10",
      borderColor: "border-red-500/20",
      highlights: ["Robotics", "Manufacturing", "Thermal Engineering", "Design Engineering"],
      careerPaths: ["Design Engineer", "Manufacturing Engineer", "Robotics Engineer", "Automotive Engineer"]
    },
    {
      id: 7,
      icon: Brain,
      title: "Computer Science & Design",
      duration: "4 Years",
      intake: "60 Seats",
      description: "Blend creativity with technology through UI/UX design, human-computer interaction, and digital innovation.",
      detailedDescription: "An innovative program that combines computer science fundamentals with design thinking and user experience principles. Students learn to create intuitive digital products and interfaces.",
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
      borderColor: "border-cyan-500/20",
      highlights: ["UI/UX Design", "Human-Computer Interaction", "Design Thinking", "Digital Innovation"],
      careerPaths: ["UX Designer", "Product Designer", "Frontend Developer", "Design Technologist"]
    },
  ];

  const totalSeats = programs.reduce((sum, program) => sum + parseInt(program.intake), 0);

  return (
    <section id="campus-explore" className="py-20 bg-gradient-to-br from-background via-secondary/20 to-background">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full border border-primary/20 mb-4">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="text-primary font-semibold text-sm">Campus Explore</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-bold text-foreground mb-4">
            Discover Your <span className="bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">Perfect Program</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Explore our comprehensive range of B.Tech programs designed to prepare you for the future. 
            Each program combines theoretical knowledge with hands-on experience.
          </p>
          
          {/* Quick Stats */}
          <div className="flex justify-center gap-8 mb-12">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-1">7</div>
              <div className="text-sm text-muted-foreground">Programs</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-1">{totalSeats}</div>
              <div className="text-sm text-muted-foreground">Total Seats</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-1">4</div>
              <div className="text-sm text-muted-foreground">Years Duration</div>
            </div>
          </div>
        </div>

        {/* Programs Grid */}
        <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-12">
          {programs.map((program, index) => {
            const Icon = program.icon;
            const isSelected = selectedProgram === program.id;
            
            return (
              <Card 
                key={program.id}
                className={`p-6 cursor-pointer transition-all duration-300 hover:shadow-xl group animate-fade-in ${
                  isSelected 
                    ? `border-2 ${program.borderColor} shadow-lg` 
                    : 'border-border/50 hover:border-primary/30'
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
                onClick={() => setSelectedProgram(isSelected ? null : program.id)}
              >
                <div className={`w-16 h-16 ${program.bgColor} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className={`h-8 w-8 ${program.color}`} />
                </div>
                
                <h3 className="text-xl font-bold text-foreground mb-3">{program.title}</h3>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{program.duration}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-primary">{program.intake}</span>
                  </div>
                </div>
                
                <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
                  {program.description}
                </p>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  {program.highlights.slice(0, 2).map((highlight, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {highlight}
                    </Badge>
                  ))}
                  {program.highlights.length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{program.highlights.length - 2} more
                    </Badge>
                  )}
                </div>
                
                <Button 
                  variant={isSelected ? "default" : "ghost"} 
                  className="w-full"
                >
                  {isSelected ? "View Details" : "Explore Program"}
                </Button>
              </Card>
            );
          })}
        </div>

        {/* Detailed View */}
        {selectedProgram && (
          <div className="animate-fade-in">
            {programs
              .filter(program => program.id === selectedProgram)
              .map(program => {
                const Icon = program.icon;
                return (
                  <Card key={program.id} className={`p-8 border-2 ${program.borderColor} bg-gradient-to-br from-background to-secondary/30`}>
                    <div className="grid md:grid-cols-2 gap-8">
                      <div>
                        <div className="flex items-center gap-4 mb-6">
                          <div className={`w-20 h-20 ${program.bgColor} rounded-2xl flex items-center justify-center`}>
                            <Icon className={`h-10 w-10 ${program.color}`} />
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold text-foreground mb-1">{program.title}</h3>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {program.duration}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="h-4 w-4" />
                                {program.intake}
                              </span>
                              <span className="flex items-center gap-1">
                                <GraduationCap className="h-4 w-4" />
                                B.Tech
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <p className="text-muted-foreground mb-6 leading-relaxed">
                          {program.detailedDescription}
                        </p>
                        
                        <div className="mb-6">
                          <h4 className="font-semibold text-foreground mb-3">Key Highlights</h4>
                          <div className="flex flex-wrap gap-2">
                            {program.highlights.map((highlight, idx) => (
                              <Badge key={idx} variant="secondary">
                                {highlight}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-foreground mb-4">Career Opportunities</h4>
                        <div className="grid grid-cols-2 gap-3 mb-6">
                          {program.careerPaths.map((career, idx) => (
                            <div key={idx} className="flex items-center gap-2 p-3 bg-secondary/50 rounded-lg">
                              <div className={`w-2 h-2 ${program.bgColor} rounded-full`}></div>
                              <span className="text-sm font-medium">{career}</span>
                            </div>
                          ))}
                        </div>
                        
                        <div className="flex gap-3">
                          <Button className="flex-1">
                            Apply Now
                          </Button>
                          <Button variant="outline" className="flex-1">
                            Download Brochure
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
          </div>
        )}
      </div>
    </section>
  );
};

export default CampusExplore;
