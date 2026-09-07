"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { usePreferencesStore } from "@/store/preferences-store";
import { useAuthStore } from "@/store/auth-store";
import { formatCurrency } from "@/lib/utils";

export default function SettingsPage() {
 const { preferences, setCurrency, setLocale, setTheme, updateNotifications, resetPreferences } = usePreferencesStore();
 const { user } = useAuthStore();

 const [profile, setProfile] = useState({
 fullName: user?.fullName || "Soumya Chakraborty",
 email: user?.email || "soumya@example.com",
 businessName: "Soumya Design Studio",
 taxId: "",
 timezone: "America/New_York",
 });

 const [business, setBusiness] = useState({
 businessName: "Soumya Design Studio",
 businessEmail: "billing@soumyadesign.com",
 businessPhone: "+1 (555) 123-4567",
 address: "456 Freelancer Lane\nOakland, CA 94601",
 });

 return (
 <div>
 <PageHeader title="Settings" subtitle="Manage your account and preferences" />

 <Tabs defaultValue="profile" className="space-y-6">
 <TabsList className="w-full justify-start">
 <TabsTrigger value="profile">Profile</TabsTrigger>
 <TabsTrigger value="business">Business</TabsTrigger>
 <TabsTrigger value="notifications">Notifications</TabsTrigger>
 <TabsTrigger value="integrations">Integrations</TabsTrigger>
 <TabsTrigger value="billing">Billing</TabsTrigger>
 </TabsList>

 <TabsContent value="profile" className="space-y-6">
 <Card>
 <CardHeader><CardTitle>Profile Information</CardTitle></CardHeader>
 <CardContent className="space-y-4">
 <div className="space-y-2">
 <Label>Full Name</Label>
 <Input value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} />
 </div>
 <div className="space-y-2">
 <Label>Email</Label>
 <Input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
 </div>
 <div className="space-y-2">
 <Label>Timezone</Label>
 <Select value={profile.timezone} onValueChange={(v) => setProfile({ ...profile, timezone: v })}>
 <SelectTrigger><SelectValue /></SelectTrigger>
 <SelectContent>
 <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
 <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
 <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
 <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
 <SelectItem value="Europe/London">London (GMT)</SelectItem>
 </SelectContent>
 </Select>
 </div>
 </CardContent>
 </Card>

 <Card>
 <CardHeader><CardTitle>Preferences</CardTitle></CardHeader>
 <CardContent className="space-y-4">
 <div className="space-y-2">
 <Label>Currency</Label>
 <Select value={preferences.currency} onValueChange={setCurrency}>
 <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
 <SelectContent>
 <SelectItem value="USD">USD ($)</SelectItem>
 <SelectItem value="EUR">EUR (€)</SelectItem>
 <SelectItem value="GBP">GBP (£)</SelectItem>
 <SelectItem value="INR">INR (₹)</SelectItem>
 </SelectContent>
 </Select>
 </div>
 <div className="space-y-2">
 <Label>Language</Label>
 <Select value={preferences.locale} onValueChange={setLocale}>
 <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
 <SelectContent>
 <SelectItem value="en-US">English (US)</SelectItem>
 <SelectItem value="en-GB">English (UK)</SelectItem>
 <SelectItem value="es-ES">Spanish</SelectItem>
 <SelectItem value="fr-FR">French</SelectItem>
 </SelectContent>
 </Select>
 </div>
 <div className="space-y-2">
 <Label>Theme</Label>
 <Select value={preferences.theme} onValueChange={(v) => setTheme(v as "light" | "dark" | "system")}>
 <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
 <SelectContent>
 <SelectItem value="light">Light</SelectItem>
 <SelectItem value="dark">Dark</SelectItem>
 <SelectItem value="system">System</SelectItem>
 </SelectContent>
 </Select>
 </div>
 </CardContent>
 </Card>
 </TabsContent>

 <TabsContent value="business" className="space-y-6">
 <Card>
 <CardHeader><CardTitle>Business Details</CardTitle></CardHeader>
 <CardContent className="space-y-4">
 <div className="space-y-2">
 <Label>Business Name</Label>
 <Input value={business.businessName} onChange={(e) => setBusiness({ ...business, businessName: e.target.value })} />
 </div>
 <div className="space-y-2">
 <Label>Business Email</Label>
 <Input type="email" value={business.businessEmail} onChange={(e) => setBusiness({ ...business, businessEmail: e.target.value })} />
 </div>
 <div className="space-y-2">
 <Label>Phone</Label>
 <Input value={business.businessPhone} onChange={(e) => setBusiness({ ...business, businessPhone: e.target.value })} />
 </div>
 <div className="space-y-2">
 <Label>Address</Label>
 <Textarea value={business.address} onChange={(e) => setBusiness({ ...business, address: e.target.value })} rows={3} />
 </div>
 </CardContent>
 </Card>
 </TabsContent>

 <TabsContent value="notifications" className="space-y-6">
 <Card>
 <CardHeader><CardTitle>Notification Preferences</CardTitle></CardHeader>
 <CardContent className="space-y-6">
 {[
 { key: "email" as const, label: "Email Notifications", description: "Receive email updates about your account" },
 { key: "invoiceReminders" as const, label: "Invoice Reminders", description: "Get reminders before invoice due dates" },
 { key: "weeklyReports" as const, label: "Weekly Reports", description: "Receive a weekly summary of your activity" },
 ].map((item) => (
 <div key={item.key} className="flex items-center justify-between">
 <div>
 <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.label}</p>
 <p className="text-xs text-gray-500 dark:text-gray-400">{item.description}</p>
 </div>
 <Switch
 checked={preferences.notifications[item.key]}
 onCheckedChange={(checked) => updateNotifications({ [item.key]: checked })}
 />
 </div>
 ))}
 </CardContent>
 </Card>
 </TabsContent>

 <TabsContent value="integrations" className="space-y-6">
 <Card>
 <CardHeader><CardTitle>Connected Services</CardTitle></CardHeader>
 <CardContent>
 <p className="text-sm text-gray-500 dark:text-gray-400">Connect with your favorite tools to streamline your workflow.</p>
 <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
 {["Stripe", "PayPal", "QuickBooks", "Slack", "Google Drive", "Dropbox"].map((service) => (
 <div key={service} className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-700">
 <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{service}</span>
 <Button variant="outline" size="sm">Connect</Button>
 </div>
 ))}
 </div>
 </CardContent>
 </Card>
 </TabsContent>

 <TabsContent value="billing" className="space-y-6">
 <Card>
 <CardHeader><CardTitle>Billing & Subscription</CardTitle></CardHeader>
 <CardContent>
 <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50">
 <div className="flex items-center justify-between">
 <div>
 <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Pro Plan</p>
 <p className="text-xs text-gray-500 dark:text-gray-400">$12/month - Billed monthly</p>
 </div>
 <Badge variant="success">Active</Badge>
 </div>
 </div>
 <Separator className="my-4" />
 <div className="space-y-2">
 <div className="flex items-center justify-between text-sm">
 <span className="text-gray-500 dark:text-gray-400">Next billing date</span>
 <span className="text-gray-900 dark:text-gray-100">January 6, 2025</span>
 </div>
 <div className="flex items-center justify-between text-sm">
 <span className="text-gray-500 dark:text-gray-400">Payment method</span>
 <span className="text-gray-900 dark:text-gray-100">Visa ending in 4242</span>
 </div>
 </div>
 <Separator className="my-4" />
 <div className="flex items-center gap-3">
 <Button variant="outline">Update Payment Method</Button>
 <Button variant="ghost" className="text-red-600">Cancel Subscription</Button>
 </div>
 </CardContent>
 </Card>
 </TabsContent>
 </Tabs>
 </div>
 );
}
