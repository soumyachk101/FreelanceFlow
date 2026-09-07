import Link from "next/link";
import { Button } from "@/components/ui/button";

export function CTASection() {
 return (
 <section className="py-20 bg-primary-600 dark:bg-primary-800">
 <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
 <h2 className="text-3xl font-bold text-white sm:text-4xl">Ready to Take Control of Your Finances?</h2>
 <p className="mt-4 text-lg text-primary-100">Join thousands of freelancers who trust FreelanceFlow.</p>
 <div className="mt-8 flex items-center justify-center gap-4">
 <Button size="lg" variant="secondary" asChild>
 <Link href="/auth/signup">Get Started Free</Link>
 </Button>
 <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10" asChild>
 <Link href="/auth/login">Sign In</Link>
 </Button>
 </div>
 </div>
 </section>
 );
}
