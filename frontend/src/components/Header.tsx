import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, GraduationCap } from "lucide-react";
import ApplicationForm from "./ApplicationForm";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isApplicationFormOpen, setIsApplicationFormOpen] = useState(false);

  const menuItems = [
    { name: "Home", href: "/" },
    { name: "Programs", href: "/#programs" },
    { name: "Facilities", href: "/#facilities" },
    { name: "Admissions", href: "/#admissions" },
    { name: "Contact", href: "/#contact" },
    { name: "Student Portal", href: "/student-portal" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border shadow-sm">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-xl font-bold text-foreground">FISAT</h1>
              <p className="text-xs text-muted-foreground">Federal Institute of Science And Technology</p>
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            {menuItems.map((item) => (
              item.href.startsWith('/#') ? (
                <a
                  key={item.name}
                  href={item.href}
                  className="text-foreground hover:text-primary transition-colors font-medium"
                >
                  {item.name}
                </a>
              ) : (
                <Link
                  key={item.name}
                  to={item.href}
                  className="text-foreground hover:text-primary transition-colors font-medium"
                >
                  {item.name}
                </Link>
              )
            ))}
            <Link to="/student-portal">
              <Button variant="outline" size="sm">Sign In</Button>
            </Link>
            <Button 
              variant="hero" 
              size="sm"
              onClick={() => setIsApplicationFormOpen(true)}
            >
              Apply Now
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-foreground"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pb-4 space-y-3 animate-fade-in">
            {menuItems.map((item) => (
              item.href.startsWith('/#') ? (
                <a
                  key={item.name}
                  href={item.href}
                  className="block text-foreground hover:text-primary transition-colors font-medium py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </a>
              ) : (
                <Link
                  key={item.name}
                  to={item.href}
                  className="block text-foreground hover:text-primary transition-colors font-medium py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              )
            ))}
            <div className="flex gap-2 mt-4">
              <Link to="/student-portal" className="flex-1">
                <Button variant="outline" className="w-full">Sign In</Button>
              </Link>
              <Button 
                variant="hero" 
                className="flex-1"
                onClick={() => {
                  setIsApplicationFormOpen(true);
                  setIsMenuOpen(false);
                }}
              >
                Apply Now
              </Button>
            </div>
          </div>
        )}
      </nav>
      
      {/* Application Form Modal */}
      <ApplicationForm 
        isOpen={isApplicationFormOpen}
        onClose={() => setIsApplicationFormOpen(false)}
      />
    </header>
  );
};

export default Header;
