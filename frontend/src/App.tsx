import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { DetectorSection } from './components/DetectorSection';
import { FeaturesSection } from './components/FeaturesSection';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-inter bg-gradient-mesh relative overflow-x-hidden">
      <Header />
      <main className="flex flex-col gap-16 md:gap-24 relative z-10 w-full overflow-x-hidden pt-10">
        <HeroSection />
        <DetectorSection />
        <FeaturesSection />
        <AboutSection />
      </main>
      <Footer />
    </div>
  );
}

export default App;
