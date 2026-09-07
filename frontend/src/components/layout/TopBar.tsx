"use client";

import Link from "next/link";
import { Bell, Search, ChevronDown, HelpCircle } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuLabel,
 DropdownMenuSeparator,
 DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function TopBar() {
 const { user, logout } = useAuthStore();

 return (
 <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6 dark:border-gray-700 dark:bg-gray-900">
 {/* Search */}
 <div className="flex flex-1 items-center gap-4">
 <div className="relative max-w-md flex-1">
 <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
 <input
 type="text"
 placeholder="Search projects, invoices, clients..."
 className="h-10 w-full rounded-lg border border-gray-300 bg-gray-50 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-400 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500"
 />
 </div>
 </div>

 {/* Right Section */}
 <div className="flex items-center gap-2">
 <Button variant="ghost" size="icon" className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
 <HelpCircle className="h-5 w-5" />
 </Button>

 <Button variant="ghost" size="icon" className="relative text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
 <Bell className="h-5 w-5" />
 <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white">3</span>
 </Button>

 <Separator orientation="vertical" className="h-8 mx-2" />

 <DropdownMenu>
 <DropdownMenuTrigger asChild>
 <Button variant="ghost" className="flex items-center gap-2 pl-1 pr-2">
 <Avatar src={user?.avatarUrl} alt={user?.fullName || "User"} fallback={user?.fullName?.charAt(0)} size="sm" />
 {user && <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{user.fullName}</span>}
 <ChevronDown className="h-4 w-4 text-gray-400" />
 </Button>
 </DropdownMenuTrigger>
 <DropdownMenuContent align="end" className="w-56">
 <DropdownMenuLabel>My Account</DropdownMenuLabel>
 <DropdownMenuSeparator />
 <DropdownMenuItem asChild>
 <Link href="/app/settings">Profile</Link>
 </DropdownMenuItem>
 <DropdownMenuItem asChild>
 <Link href="/app/settings">Settings</Link>
 </DropdownMenuItem>
 <DropdownMenuItem asChild>
 <Link href="/app/settings">Billing</Link>
 </DropdownMenuItem>
 <DropdownMenuSeparator />
 <DropdownMenuItem onClick={logout} className="text-red-600">
 Sign Out
 </DropdownMenuItem>
 </DropdownMenuContent>
 </DropdownMenu>
 </div>
 </header>
 );
}
