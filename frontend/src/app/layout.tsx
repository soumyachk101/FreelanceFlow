import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
 title: "FreelanceFlow - Finance Dashboard for Freelancers",
 description: "Track income, expenses, projects, and taxes. AI-powered insights for freelancers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
 return (
 <html lang="en">
 <body className={inter.className}>{children}</body>
 </html>
 );
}
