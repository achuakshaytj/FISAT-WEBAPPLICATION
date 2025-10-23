import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Code, Cpu, Building2, Zap, Brain, Wrench, Gauge } from "lucide-react";

const Programs = () => {
  const programs = [
    {
      icon: Building2,
      title: "Civil Engineering",
      duration: "4 Years",
      intake: "120 Seats",
      description: "Build the infrastructure of tomorrow with structural design and construction management.",
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
    },
    {
      icon: Code,
      title: "Computer Science & Engineering",
      duration: "4 Years",
      intake: "180 Seats",
      description: "Master programming, algorithms, AI, and software development with cutting-edge curriculum.",
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      icon: Cpu,
      title: "Electronics & Communication Engineering",
      duration: "4 Years",
      intake: "120 Seats",
      description: "Dive into embedded systems, VLSI, telecommunications, and IoT technologies.",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      icon: Zap,
      title: "Electrical & Electronics Engineering",
      duration: "4 Years",
      intake: "60 Seats",
      description: "Power systems, renewable energy, and electrical automation at your fingertips.",
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/10",
    },
    {
      icon: Gauge,
      title: "Electronics & Instrumentation Engineering",
      duration: "4 Years",
      intake: "60 Seats",
      description: "Precision measurement, control systems, and industrial automation technologies.",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      icon: Wrench,
      title: "Mechanical Engineering",
      duration: "4 Years",
      intake: "120 Seats",
      description: "Design, manufacture, and innovate with robotics, thermodynamics, and mechanics.",
      color: "text-red-500",
      bgColor: "bg-red-500/10",
    },
    {
      icon: Brain,
      title: "Computer Science & Design",
      duration: "4 Years",
      intake: "60 Seats",
      description: "Blend creativity with technology through UI/UX design, human-computer interaction, and digital innovation.",
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
    },
  ];

  return (
    <section id="programs" className="py-20 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="text-primary font-semibold text-sm uppercase tracking-wide">Our Programs</span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mt-2 mb-4">
            Academic Excellence Across Disciplines
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Choose from our diverse range of undergraduate and postgraduate programs designed to prepare you for the future.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {programs.map((program, index) => {
            const Icon = program.icon;
            return (
              <Card 
                key={index} 
                className="p-6 hover:shadow-xl transition-all duration-300 border-border/50 hover:border-primary/50 group animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`w-14 h-14 ${program.bgColor} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className={`h-7 w-7 ${program.color}`} />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">{program.title}</h3>
                <div className="flex justify-between items-center mb-3">
                  <p className="text-sm text-primary font-medium">{program.duration} • B.Tech</p>
                  <p className="text-sm text-muted-foreground font-medium">{program.intake}</p>
                </div>
                <p className="text-muted-foreground mb-4">{program.description}</p>
                <Button variant="ghost" className="w-full group-hover:bg-primary/10">
                  Learn More
                </Button>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Programs;
