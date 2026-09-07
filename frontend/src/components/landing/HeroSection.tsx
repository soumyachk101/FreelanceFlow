import Link from "next/link";
import { ArrowRight, Check, DollarSign, BarChart3, Clock, Shield, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
 return (
 <section className="relative overflow-hidden py-20 sm:py-32">
 <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
 <div className="mx-auto max-w-3xl text-center">
 <div className="inline-flex items-center rounded-full bg-primary-50 px-3 py-1 text-sm font-medium text-primary-700 dark:bg-primary-900/20 dark:text-primary-300 mb-6">
 <Zap className="h-4 w-4 mr-1" />
 Introducing AI-Powered Finance Management
 </div>
 <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl dark:text-gray-100">
 Manage Your Freelance Business <span className="text-primary-600">Smarter</span>
 </h1>
 <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-400">
 The all-in-one finance dashboard for freelancers. Track income, manage expenses, create invoices, and get AI-powered insights.
 </p>
 <div className="mt-10 flex items-center justify-center gap-4">
 <Button size="lg" asChild>
 <Link href="/auth/signup">Start Free Trial <ArrowRight className="h-4 w-4" /></Link>
 </Button>
 <Button size="lg" variant="outline" asChild>
 <Link href="/auth/login">Sign In</Link>
 </Button>
 </div>
 <div className="mt-8 flex items-center justify-center gap-6 text-sm text-gray-500 dark:text-gray-400">
 <span className="flex items-center gap-1"><Check className="h-4 w-4 text-green-500" /> Free 14-day trial</span>
 <span className="flex items-center gap-1"><Check className="h-4 w-4 text-green-500" /> No credit card required</span>
 <span className="flex items-center gap-1"><Check className="h-4 w-4 text-green-500" /> Cancel anytime</span>
 </div>
 </div>
 </div>
 </section>
 );
}
