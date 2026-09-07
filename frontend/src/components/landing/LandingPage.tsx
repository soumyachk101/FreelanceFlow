"use client";

import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { CTASection } from "@/components/landing/CTASection";
import { LandingFooter } from "@/components/landing/LandingFooter";

export default function LandingPage() {
 return (
 <div className="min-h-screen bg-white dark:bg-gray-900">
 <LandingNavbar />
 <HeroSection />
 <FeaturesSection />
 <PricingSection />
 <CTASection />
 <LandingFooter />
 </div>
 );
}
