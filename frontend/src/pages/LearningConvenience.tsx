import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, FileText, ClipboardCheck, BarChart3, Star, Library, CheckCircle2 } from "lucide-react";

const LearningConvenience = () => {
  const benefits = [
    { icon: BookOpen, text: "Learning convenience", color: "text-blue-500" },
    { icon: FileText, text: "Access course materials", color: "text-green-500" },
    { icon: ClipboardCheck, text: "Submit assignments online", color: "text-purple-500" },
    { icon: BarChart3, text: "Tests appear online", color: "text-orange-500" },
    { icon: Star, text: "Access to results of various tests", color: "text-yellow-500" },
    { icon: Star, text: "Evaluate or rate the faculty", color: "text-pink-500" },
    { icon: Library, text: "Easy library access", color: "text-indigo-500" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-gradient-to-b from-secondary/30 to-background">
        {/* Hero Section */}
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <CheckCircle2 className="w-20 h-20 mx-auto mb-6 animate-pulse" />
            <h1 className="text-5xl font-bold mb-4">Welcome to FISAT Portal</h1>
            <p className="text-xl opacity-90 max-w-2xl mx-auto">
              Experience seamless learning with our comprehensive digital platform
            </p>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-16">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 className="text-4xl font-bold text-center mb-12">
              Your Learning Benefits
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon;
                return (
                  <Card 
                    key={index} 
                    className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 border-2"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className={`w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0 ${benefit.color}`}>
                          <Icon className="w-8 h-8" />
                        </div>
                        <p className="text-lg font-semibold text-foreground">
                          {benefit.text}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Additional Info */}
            <div className="mt-16 text-center">
              <Card className="shadow-lg bg-secondary/10">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold mb-4">
                    Everything You Need, All in One Place
                  </h3>
                  <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                    The FISAT Student Portal provides you with 24/7 access to all your academic resources. 
                    Stay connected with your courses, track your progress, and engage with faculty members 
                    from anywhere, at any time.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default LearningConvenience;
