"use client";

import { useState } from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function ForgotPasswordPage() {
 const [email, setEmail] = useState("");
 const [error, setError] = useState("");
 const [sent, setSent] = useState(false);

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 setError("");
 const result = forgotPasswordSchema.safeParse({ email });
 if (!result.success) {
 setError(result.error.errors[0]?.message || "Invalid email address");
 return;
 }
 setSent(true);
 };

 return (
 <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-900">
 <Card className="w-full max-w-md">
 <CardHeader className="text-center">
 <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600">
 <span className="text-lg font-bold text-white">FF</span>
 </div>
 <CardTitle className="text-2xl">Reset Password</CardTitle>
 <CardDescription>Enter your email and we will send you a reset link</CardDescription>
 </CardHeader>
 <CardContent>
 {sent ? (
 <div className="text-center py-4">
 <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
 <Send className="h-6 w-6" />
 </div>
 <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Check your email</h3>
 <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">We sent a password reset link to {email}</p>
 </div>
 ) : (
 <form onSubmit={handleSubmit} className="space-y-4">
 {error && (
 <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20">
 {error}
 </div>
 )}
 <div className="space-y-2">
 <Label htmlFor="email">Email</Label>
 <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
 </div>
 <Button type="submit" className="w-full">
 Send Reset Link
 </Button>
 </form>
 )}
 </CardContent>
 <CardFooter>
 <p className="text-center text-sm text-gray-600 dark:text-gray-400 w-full">
 Remember your password?{" "}
 <Link href="/auth/login" className="font-medium text-primary-600 hover:text-primary-700">
 Sign in
 </Link>
 </p>
 </CardFooter>
 </Card>
 </div>
 );
}
