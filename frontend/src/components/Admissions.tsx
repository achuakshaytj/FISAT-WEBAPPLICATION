import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Calendar, FileText, UserCheck } from "lucide-react";

const Admissions = () => {
  const steps = [
    {
      icon: FileText,
      title: "Application Form",
      description: "Fill out the online application form with your academic details and personal information.",
    },
    {
      icon: UserCheck,
      title: "Entrance Exam",
      description: "Qualify in JEE Main or state-level entrance examination with required cutoff marks.",
    },
    {
      icon: Calendar,
      title: "Counseling",
      description: "Attend the counseling session and choose your preferred branch based on your rank.",
    },
    {
      icon: CheckCircle2,
      title: "Admission",
      description: "Complete document verification and fee payment to secure your seat at FISAT.",
    },
  ];

  const highlights = [
    "Scholarship opportunities for meritorious students",
    "Industry-integrated curriculum",
    "100% placement assistance",
    "International exchange programs",
    "Research opportunities from day one",
    "Experienced faculty from top institutions",
  ];

  return (
    <section id="admissions" className="py-20 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="text-primary font-semibold text-sm uppercase tracking-wide">Admissions 2025</span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mt-2 mb-4">
            Join the FISAT Family
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Begin your journey towards excellence. Follow these simple steps to become part of our vibrant community.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <Card 
                key={index} 
                className="p-6 text-center hover:shadow-lg transition-all duration-300 border-border/50 group animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                  <Icon className="h-8 w-8" />
                </div>
                <div className="text-sm font-bold text-primary mb-2">Step {index + 1}</div>
                <h3 className="text-lg font-bold text-foreground mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </Card>
            );
          })}
        </div>

        <Card className="p-8 md:p-12 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-3xl font-bold text-foreground mb-4">Why Choose FISAT?</h3>
              <ul className="space-y-3">
                {highlights.map((highlight, index) => (
                  <li key={index} className="flex items-start gap-3 animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                    <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-6">
              <div className="bg-card p-6 rounded-lg border border-border">
                <div className="text-sm text-primary font-semibold mb-2">Application Deadline</div>
                <div className="text-3xl font-bold text-foreground mb-1">June 30, 2025</div>
                <div className="text-sm text-muted-foreground">Limited seats available</div>
              </div>
              <Button variant="hero" size="lg" className="w-full">
                Apply Now for 2025
              </Button>
              <Button variant="outline" size="lg" className="w-full">
                Download Prospectus
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
};

export default Admissions;
