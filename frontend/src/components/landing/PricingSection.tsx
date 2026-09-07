import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const plans = [
 { name: "Free", price: "$0", period: "forever", features: ["Up to 3 projects", "5 invoices/month", "Basic reports", "1GB storage"], cta: "Start Free", href: "/auth/signup" },
 { name: "Pro", price: "$12", period: "/month", features: ["Unlimited projects", "Unlimited invoices", "Advanced reports", "AI insights", "10GB storage", "Priority support"], cta: "Start Free Trial", href: "/auth/signup", popular: true },
 { name: "Business", price: "$29", period: "/month", features: ["Everything in Pro", "Multi-user access", "Custom integrations", "API access", "100GB storage", "Dedicated support"], cta: "Contact Sales", href: "/auth/signup" },
];

export function PricingSection() {
 return (
 <section id="pricing" className="py-20 bg-gray-50 dark:bg-gray-800/50">
 <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
 <div className="text-center mb-16">
 <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 sm:text-4xl">Simple, Transparent Pricing</h2>
 <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">Choose the plan that fits your business</p>
 </div>
 <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
 {plans.map((plan) => (
 <div key={plan.name} className={`relative rounded-xl border-2 p-8 ${plan.popular ? "border-primary-600 shadow-xl" : "border-gray-200 dark:border-gray-700"} bg-white dark:bg-gray-800`}>
 {plan.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary-600 px-3 py-1 text-xs font-semibold text-white">Most Popular</span>}
 <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{plan.name}</h3>
 <div className="mt-4">
 <span className="text-4xl font-bold text-gray-900 dark:text-gray-100">{plan.price}</span>
 <span className="text-gray-500 dark:text-gray-400">{plan.period}</span>
 </div>
 <ul className="mt-8 space-y-3">
 {plan.features.map((feature) => (
 <li key={feature} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
 <Check className="h-4 w-4 text-green-500" /> {feature}
 </li>
 ))}
 </ul>
 <Button className="mt-8 w-full" variant={plan.popular ? "default" : "outline"} asChild>
 <Link href={plan.href}>{plan.cta}</Link>
 </Button>
 </div>
 ))}
 </div>
 </div>
 </section>
 );
}
