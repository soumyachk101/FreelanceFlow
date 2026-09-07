"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { loginSchema, type LoginInput } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function LoginPage() {
 const router = useRouter();
 const { login, isLoading } = useAuthStore();
 const [showPassword, setShowPassword] = useState(false);
 const [error, setError] = useState("");
 const [formData, setFormData] = useState({ email: "", password: "" });
 const [formErrors, setFormErrors] = useState<Record<string, string>>({});

 const handleSubmit = async (e: React.FormEvent) => {
 e.preventDefault();
 setError("");
 setFormErrors({});

 const result = loginSchema.safeParse(formData);
 if (!result.success) {
 const errors: Record<string, string> = {};
 result.error.errors.forEach((err) => {
 errors[err.path[0] as string] = err.message;
 });
 setFormErrors(errors);
 return;
 }

 try {
 await login(result.data.email, result.data.password);
 router.push("/app/dashboard");
 } catch (err) {
 setError(err instanceof Error ? err.message : "Login failed. Please try again.");
 }
 };

 return (
 <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-900">
 <Card className="w-full max-w-md">
 <CardHeader className="text-center">
 <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600">
 <span className="text-lg font-bold text-white">FF</span>
 </div>
 <CardTitle className="text-2xl">Welcome back</CardTitle>
 <CardDescription>Sign in to your FreelanceFlow account</CardDescription>
 </CardHeader>
 <CardContent>
 <form onSubmit={handleSubmit} className="space-y-4">
 {error && (
 <Alert variant="destructive">
 <AlertDescription>{error}</AlertDescription>
 </Alert>
 )}
 <div className="space-y-2">
 <Label htmlFor="email">Email</Label>
 <Input id="email" type="email" placeholder="you@example.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} error={formErrors.email} />
 </div>
 <div className="space-y-2">
 <Label htmlFor="password">Password</Label>
 <div className="relative">
 <Input id="password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} error={formErrors.password} />
 <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
 {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
 </button>
 </div>
 </div>
 <Button type="submit" className="w-full" loading={isLoading}>
 Sign In
 </Button>
 </form>
 </CardContent>
 <CardFooter className="flex flex-col gap-2">
 <p className="text-center text-sm text-gray-600 dark:text-gray-400">
 Do not have an account?{" "}
 <Link href="/auth/signup" className="font-medium text-primary-600 hover:text-primary-700">
 Sign up
 </Link>
 </p>
 <Link href="/auth/forgot-password" className="text-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300">
 Forgot password?
 </Link>
 </CardFooter>
 </Card>
 </div>
 );
}
