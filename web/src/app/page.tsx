import Navbar from "@/components/Navbar";
import PhoneToConsoleFlow from "@/components/PhoneToConsoleFlow";
import HeroSection from "@/components/HeroSection";
import TrustStrip from "@/components/TrustStrip";
import ProblemSection from "@/components/ProblemSection";
import WhySection from "@/components/WhySection";
import HowSection from "@/components/HowSection";
import MetricsGrid from "@/components/MetricsGrid";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="relative">
      <Navbar />
      <PhoneToConsoleFlow />
      <HeroSection />
      <TrustStrip />
      <ProblemSection />
      <WhySection />
      <HowSection />
      <MetricsGrid />
      <Footer />
    </main>
  );
}
