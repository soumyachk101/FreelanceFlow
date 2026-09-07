"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LandingNavbar() {
 const [mobileOpen, setMobileOpen] = useState(false);

 return (
 <nav className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50 dark:border-gray-800 dark:bg-gray-900/80">
 <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
 <div className="flex h-16 items-center justify-between">
 <div className="flex items-center gap-8">
 <Link href="/" className="flex items-center gap-2">
 <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
 <span className="text-sm font-bold text-white">FF</span>
 </div>
 <span className="text-xl font-bold text-gray-900 dark:text-gray-100">FreelanceFlow</span>
 </Link>
 <div className="hidden md:flex items-center gap-6">
 <Link href="#features" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">Features</Link>
 <Link href="#pricing" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">Pricing</Link>
 <Link href="#about" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">About</Link>
 </div>
 </div>
 <div className="hidden md:flex items-center gap-3">
 <Button variant="ghost" asChild><Link href="/auth/login">Sign In</Link></Button>
 <Button asChild><Link href="/auth/signup">Get Started</Link></Button>
 </div>
 <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
 {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
 </button>
 </div>
 </div>
 {mobileOpen && (
 <div className="md:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
 <div className="px-4 py-4 space-y-3">
 <Link href="#features" className="block text-sm text-gray-600 dark:text-gray-400">Features</Link>
 <Link href="#pricing" className="block text-sm text-gray-600 dark:text-gray-400">Pricing</Link>
 <Link href="#about" className="block text-sm text-gray-600 dark:text-gray-400">About</Link>
 <div className="pt-3 border-t border-gray-200 dark:border-gray-800 space-y-2">
 <Button variant="ghost" className="w-full" asChild><Link href="/auth/login">Sign In</Link></Button>
 <Button className="w-full" asChild><Link href="/auth/signup">Get Started</Link></Button>
 </div>
 </div>
 </div>
 )}
 </nav>
 );
}
