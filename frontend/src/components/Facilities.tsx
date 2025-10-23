import { Card } from "@/components/ui/card";
import labImage from "@/assets/lab-facility.jpg";
import libraryImage from "@/assets/library-facility.jpg";
import sportsImage from "@/assets/sports-facility.jpg";

const Facilities = () => {
  const facilities = [
    {
      title: "State-of-the-Art Laboratories",
      description: "Equipped with the latest technology and equipment for hands-on learning and research across all engineering disciplines.",
      image: labImage,
    },
    {
      title: "Modern Library & Resources",
      description: "A vast collection of books, journals, and digital resources with 24/7 access to global knowledge databases.",
      image: libraryImage,
    },
    {
      title: "Sports & Recreation Complex",
      description: "World-class sports facilities including indoor stadium, gym, and outdoor courts for holistic development.",
      image: sportsImage,
    },
  ];

  return (
    <section id="facilities" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="text-primary font-semibold text-sm uppercase tracking-wide">Campus Facilities</span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mt-2 mb-4">
            World-Class Infrastructure
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Experience learning in an environment that fosters innovation, creativity, and excellence.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {facilities.map((facility, index) => (
            <Card 
              key={index} 
              className="overflow-hidden group hover:shadow-2xl transition-all duration-300 border-border/50 animate-fade-in"
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              <div className="relative overflow-hidden h-64">
                <img 
                  src={facility.image} 
                  alt={facility.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent"></div>
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-bold text-foreground mb-3">{facility.title}</h3>
                <p className="text-muted-foreground">{facility.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Facilities;
