"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { signupSchema, type SignupInput } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function SignupPage() {
 const router = useRouter();
 const { signup, isLoading } = useAuthStore();
 const [showPassword, setShowPassword] = useState(false);
 const [error, setError] = useState("");
 const [formData, setFormData] = useState({ email: "", password: "", fullName: "", businessName: "" });
 const [formErrors, setFormErrors] = useState<Record<string, string>>({});

 const handleSubmit = async (e: React.FormEvent) => {
 e.preventDefault();
 setError("");
 setFormErrors({});

 const result = signupSchema.safeParse(formData);
 if (!result.success) {
 const errors: Record<string, string> = {};
 result.error.errors.forEach((err) => {
 errors[err.path[0] as string] = err.message;
 });
 setFormErrors(errors);
 return;
 }

 try {
 await signup(result.data.email, result.data.password, result.data.fullName);
 router.push("/app/dashboard");
 } catch (err) {
 setError(err instanceof Error ? err.message : "Signup failed. Please try again.");
 }
 };

 return (
 <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-900">
 <Card className="w-full max-w-md">
 <CardHeader className="text-center">
 <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600">
 <span className="text-lg font-bold text-white">FF</span>
 </div>
 <CardTitle className="text-2xl">Create Account</CardTitle>
 <CardDescription>Start your free trial today</CardDescription>
 </CardHeader>
 <CardContent>
 <form onSubmit={handleSubmit} className="space-y-4">
 {error && (
 <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20">
 {error}
 </div>
 )}
 <div className="space-y-2">
 <Label htmlFor="fullName">Full Name</Label>
 <Input id="fullName" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} error={formErrors.fullName} />
 </div>
 <div className="space-y-2">
 <Label htmlFor="email">Email</Label>
 <Input id="email" type="email" placeholder="you@example.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} error={formErrors.email} />
 </div>
 <div className="space-y-2">
 <Label htmlFor="password">Password</Label>
 <div className="relative">
 <Input id="password" type={showPassword ? "text" : "password"} placeholder="At least 8 characters" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} error={formErrors.password} />
 <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
 {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
 </button>
 </div>
 </div>
 <div className="space-y-2">
 <Label htmlFor="businessName">Business Name (Optional)</Label>
 <Input id="businessName" value={formData.businessName} onChange={(e) => setFormData({ ...formData, businessName: e.target.value })} />
 </div>
 <Button type="submit" className="w-full" loading={isLoading}>
 Create Account
 </Button>
 </form>
 </CardContent>
 <CardFooter>
 <p className="text-center text-sm text-gray-600 dark:text-gray-400 w-full">
 Already have an account?{" "}
 <Link href="/auth/login" className="font-medium text-primary-600 hover:text-primary-700">
 Sign in
 </Link>
 </p>
 </CardFooter>
 </Card>
 </div>
 );
}
