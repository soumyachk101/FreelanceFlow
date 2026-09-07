"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function DashboardSkeleton() {
 return (
 <div className="space-y-6">
 <div className="flex items-center justify-between">
 <Skeleton className="h-8 w-48" />
 <Skeleton className="h-10 w-32" />
 </div>
 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
 {[1, 2, 3, 4].map((i) => (
 <div key={i} className="space-y-3">
 <Skeleton className="h-4 w-24" />
 <Skeleton className="h-8 w-32" />
 <Skeleton className="h-3 w-20" />
 </div>
 ))}
 </div>
 <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
 <div className="lg:col-span-2">
 <Skeleton className="h-96 w-full rounded-xl" />
 </div>
 <div>
 <Skeleton className="h-64 w-full rounded-xl" />
 </div>
 </div>
 <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
 <div className="lg:col-span-2">
 <Skeleton className="h-80 w-full rounded-xl" />
 </div>
 <div>
 <Skeleton className="h-80 w-full rounded-xl" />
 </div>
 </div>
 </div>
 );
}
