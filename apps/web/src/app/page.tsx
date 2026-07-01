import Navbar from "@/components/Navbar";
import PhoneToConsoleFlow from "@/components/PhoneToConsoleFlow";
import HeroSection from "@/components/HeroSection";
import ProblemSection from "@/components/ProblemSection";
import WhySection from "@/components/WhySection";
import HowSection from "@/components/HowSection";
import SandboxSection from "@/components/SandboxSection";
import TrustStrip from "@/components/TrustStrip";
import MetricsGrid from "@/components/MetricsGrid";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="relative">
      <Navbar />
      <PhoneToConsoleFlow />
      <HeroSection />
      <ProblemSection />
      <WhySection />
      <HowSection />
      <SandboxSection />
      <TrustStrip />
      <MetricsGrid />
      <Footer />
    </main>
  );
}
