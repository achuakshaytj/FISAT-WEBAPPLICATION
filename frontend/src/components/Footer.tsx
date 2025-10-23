import { GraduationCap, Facebook, Twitter, Linkedin, Instagram, Youtube } from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-secondary/50 border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <GraduationCap className="h-8 w-8 text-primary" />
              <div>
                <h3 className="font-bold text-foreground">FISAT</h3>
                <p className="text-xs text-muted-foreground">Excellence in Education</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Empowering students to achieve their dreams through quality education and holistic development.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="#" className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Twitter className="h-4 w-4" />
              </a>
              <a href="#" className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Linkedin className="h-4 w-4" />
              </a>
              <a href="#" className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="#" className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#about" className="text-muted-foreground hover:text-primary transition-colors">About Us</a></li>
              <li><a href="#programs" className="text-muted-foreground hover:text-primary transition-colors">Academic Programs</a></li>
              <li><a href="#facilities" className="text-muted-foreground hover:text-primary transition-colors">Campus Facilities</a></li>
              <li><a href="#admissions" className="text-muted-foreground hover:text-primary transition-colors">Admissions</a></li>
              <li><a href="#contact" className="text-muted-foreground hover:text-primary transition-colors">Contact Us</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Student Portal</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Faculty Portal</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">E-Library</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Placements</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Research</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Important</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Exam Results</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Academic Calendar</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Notifications</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Grievance Portal</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Alumni Network</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
            <p>© {currentYear} Federal Institute of Science And Technology. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-primary transition-colors">Sitemap</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
