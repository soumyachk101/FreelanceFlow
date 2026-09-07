import Link from "next/link";
import { Zap, Shield, BarChart3, Clock, DollarSign, Users, Check } from "lucide-react";

const features = [
 { icon: <DollarSign className="h-6 w-6" />, title: "Smart Invoicing", description: "Create and send professional invoices in seconds with auto-calculated taxes and payment tracking." },
 { icon: <BarChart3 className="h-6 w-6" />, title: "Financial Insights", description: "Track revenue, expenses, and profitability with beautiful charts and AI-powered recommendations." },
 { icon: <Clock className="h-6 w-6" />, title: "Time Tracking", description: "Log hours worked per project and automatically convert them into invoiceable items." },
 { icon: <Users className="h-6 w-6" />, title: "Client Management", description: "Keep all client information organized with contact details, project history, and payment records." },
 { icon: <Shield className="h-6 w-6" />, title: "Tax Estimates", description: "Get automatic tax calculations and estimates to stay compliant and avoid surprises." },
 { icon: <Zap className="h-6 w-6" />, title: "AI-Powered", description: "Let AI categorize expenses, predict cash flow, and suggest optimizations for your business." },
];

export function FeaturesSection() {
 return (
 <section id="features" className="py-20 bg-white dark:bg-gray-900">
 <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
 <div className="text-center mb-16">
 <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 sm:text-4xl">Everything You Need to Manage Your Freelance Business</h2>
 <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">From invoicing to tax estimates, we have got you covered.</p>
 </div>
 <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
 {features.map((feature, i) => (
 <div key={i} className="rounded-xl border border-gray-200 p-6 transition-all hover:shadow-lg dark:border-gray-700 dark:bg-gray-800">
 <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400">
 {feature.icon}
 </div>
 <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{feature.title}</h3>
 <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{feature.description}</p>
 </div>
 ))}
 </div>
 </div>
 </section>
 );
}
