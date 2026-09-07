"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
 LayoutDashboard,
 FolderOpen,
 FileText,
 Receipt,
 BarChart3,
 Settings,
 ChevronLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/ui-store";

const navItems = [
 { href: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
 { href: "/app/projects", label: "Projects", icon: FolderOpen },
 { href: "/app/invoices", label: "Invoices", icon: FileText },
 { href: "/app/expenses", label: "Expenses", icon: Receipt },
 { href: "/app/reports", label: "Reports", icon: BarChart3 },
 { href: "/app/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
 const pathname = usePathname();
 const { sidebarCollapsed, toggleSidebar } = useUIStore();

 return (
 <aside
 className={cn(
 "fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-gray-200 bg-[#1E1E2E] transition-all duration-300",
 sidebarCollapsed ? "w-[72px]" : "w-[260px]"
 )}
 >
 {/* Logo */}
 <div className="flex h-16 items-center justify-between px-4 border-b border-gray-700/50">
 {!sidebarCollapsed && (
 <Link href="/app/dashboard" className="flex items-center gap-2">
 <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
 <span className="text-sm font-bold text-white">FF</span>
 </div>
 <span className="text-lg font-bold text-white">FreelanceFlow</span>
 </Link>
 )}
 {sidebarCollapsed && (
 <Link href="/app/dashboard" className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
 <span className="text-sm font-bold text-white">FF</span>
 </Link>
 )}
 <button onClick={toggleSidebar} className="hidden text-gray-400 hover:text-white lg:block">
 <ChevronLeft className={cn("h-5 w-5 transition-transform", sidebarCollapsed && "rotate-180")} />
 </button>
 </div>

 {/* Navigation */}
 <nav className="flex-1 overflow-y-auto py-4 px-3">
 <ul className="space-y-1">
 {navItems.map((item) => {
 const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
 return (
 <li key={item.href}>
 <Link
 href={item.href}
 className={cn(
 "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
 "hover:bg-white/10",
 isActive ? "bg-white/10 text-white" : "text-gray-400 hover:text-white",
 sidebarCollapsed && "justify-center px-2"
 )}
 >
 <item.icon className={cn("h-5 w-5 shrink-0", isActive ? "text-primary-400" : "")} />
 {!sidebarCollapsed && <span>{item.label}</span>}
 </Link>
 </li>
 );
 })}
 </ul>
 </nav>

 {/* User Section */}
 <div className="border-t border-gray-700/50 p-3">
 <div className={cn("flex items-center gap-3 rounded-lg px-3 py-2", sidebarCollapsed && "justify-center px-2")}>
 <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-sm font-medium text-white">
 SC
 </div>
 {!sidebarCollapsed && (
 <div className="flex-1 min-w-0">
 <p className="truncate text-sm font-medium text-white">Soumya Chakraborty</p>
 <p className="truncate text-xs text-gray-400">Freelancer</p>
 </div>
 )}
 </div>
 </div>
 </aside>
 );
}
