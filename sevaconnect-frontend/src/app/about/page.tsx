import { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroSection from "@/components/about/HeroSection";
import OurValues from "@/components/about/OurValues";
import MissionVision from "@/components/about/MissionVision";
import ImpactMetrics from "@/components/about/ImpactMetrics";
import ContactSection from "@/components/about/ContactSection";
import FAQSection from "@/components/about/FAQSection";

export const metadata: Metadata = {
  title: "About Us | SevaSaarthi",
  description: "Learn about SevaSaarthi's mission to bridge the gap between NGOs and Educational Institutions for sustainable community development.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col justify-between">
      <div>
        <Header />
        <main className="bg-white pb-20">
          <HeroSection />
          <OurValues />
          <MissionVision />
          <ImpactMetrics />
          <FAQSection />
          <ContactSection />
        </main>
      </div>
      <Footer />
    </div>
  );
}