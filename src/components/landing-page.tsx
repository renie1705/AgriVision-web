
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { Header } from './header';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';

const features = [
  {
    icon: <Icons.sprout className="w-8 h-8 text-primary" />,
    title: 'Crop Suitability',
    description: 'Get AI-powered recommendations for the best crops to plant based on your location and soil type.',
    image: placeholderImages['feature-1']
  },
  {
    icon: <Icons.globe className="w-8 h-8 text-primary" />,
    title: 'Satellite Imagery',
    description: 'Analyze your fields with up-to-date satellite data to monitor crop health and growth.',
    image: placeholderImages['feature-2']
  },
  {
    icon: <Icons.leaf className="w-8 h-8 text-primary" />,
    title: 'Plant Health Analysis',
    description: 'Upload a photo of a plant to instantly diagnose diseases and get actionable recovery steps.',
    image: placeholderImages['feature-3']
  },
];

const stakeholders = [
    {
        icon: <Icons.logo className="w-8 h-8 text-primary" />,
        title: 'Farmers',
        description: 'Small and marginal farmers empowered with data-driven decisions.'
    },
    {
        icon: <Icons.bookText className="w-8 h-8 text-primary" />,
        title: 'Extension Officers',
        description: 'Providing agricultural extension officers with advanced tools and insights.'
    },
    {
        icon: <Icons.globe className="w-8 h-8 text-primary" />,
        title: 'Government & NGOs',
        description: 'Supporting government departments, NGOs, and cooperatives in their missions.'
    },
    {
        icon: <Icons.bot className="w-8 h-8 text-primary" />,
        title: 'Agri-tech Startups',
        description: 'Enabling innovation for agri-tech startups and entrepreneurs.'
    }
];

export function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative w-full h-[70vh] min-h-[500px] flex items-center justify-center text-center text-white">
            <Image 
                src={placeholderImages.hero.src}
                alt="A modern farm with technology"
                fill
                className="object-cover"
                data-ai-hint={placeholderImages.hero.hint}
                priority
            />
            <div className="absolute inset-0 bg-black/60" />
            <div className="relative container mx-auto px-4 md:px-6">
                <div className="max-w-3xl mx-auto">
                    <h1 className="text-4xl md:text-6xl font-headline font-bold text-white mb-4">
                        The Future of Farming is Here
                    </h1>
                    <p className="text-lg md:text-xl mb-8 text-white/90">
                        AgriVision leverages AI to provide you with data-driven insights for smarter, more efficient, and more profitable agriculture.
                    </p>
                    <Button asChild size="lg" className="text-lg px-8 py-6">
                        <Link href="/login">Get Started Free</Link>
                    </Button>
                </div>
            </div>
        </section>

        {/* Features Section */}
        <section className="py-12 md:py-24 bg-background">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-headline font-bold">
                Powerful Tools for Modern Agriculture
              </h2>
              <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
                From your soil to the satellite, get a complete picture of your farm's health and potential.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <div key={index} className="bg-card p-6 rounded-lg shadow-md flex flex-col items-center text-center">
                   <div className="bg-primary/10 p-4 rounded-full mb-4">
                     {feature.icon}
                   </div>
                  <h3 className="text-xl font-headline font-bold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stakeholders Section */}
        <section className="py-12 md:py-24 bg-muted/50">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-headline font-bold">
                Who We Serve
              </h2>
              <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
                Our platform is designed to benefit a wide range of stakeholders in the agricultural ecosystem.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {stakeholders.map((stakeholder, index) => (
                <div key={index} className="bg-card p-6 rounded-lg shadow-md flex flex-col items-center text-center">
                   <div className="bg-primary/10 p-4 rounded-full mb-4">
                     {stakeholder.icon}
                   </div>
                  <h3 className="text-xl font-headline font-bold mb-2">{stakeholder.title}</h3>
                  <p className="text-muted-foreground text-sm">{stakeholder.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        
      </main>

      {/* Footer */}
      <footer className="bg-card border-t">
        <div className="container mx-auto py-6 px-4 md:px-6 flex justify-between items-center text-muted-foreground text-sm">
          <p>&copy; {new Date().getFullYear()} AgriVision. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="#" className="hover:text-primary">Privacy Policy</Link>
            <Link href="#" className="hover:text-primary">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
