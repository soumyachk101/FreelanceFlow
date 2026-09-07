"use client";

import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface PeriodSelectorProps {
 period: "month" | "quarter" | "year";
 onPeriodChange: (period: "month" | "quarter" | "year") => void;
 dateFrom?: string;
 dateTo?: string;
 onDateFromChange?: (date: string) => void;
 onDateToChange?: (date: string) => void;
}

export function PeriodSelector({ period, onPeriodChange, dateFrom, dateTo, onDateFromChange, onDateToChange }: PeriodSelectorProps) {
 return (
 <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
 <Tabs value={period} onValueChange={(v) => onPeriodChange(v as "month" | "quarter" | "year")}>
 <TabsList>
 <TabsTrigger value="month">Month</TabsTrigger>
 <TabsTrigger value="quarter">Quarter</TabsTrigger>
 <TabsTrigger value="year">Year</TabsTrigger>
 </TabsList>
 </Tabs>
 <div className="flex items-center gap-2">
 <div className="relative">
 <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
 <input type="date" value={dateFrom || ""} onChange={(e) => onDateFromChange?.(e.target.value)} className="h-9 rounded-lg border border-gray-300 bg-white pl-10 pr-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100" />
 </div>
 <span className="text-gray-400">to</span>
 <input type="date" value={dateTo || ""} onChange={(e) => onDateToChange?.(e.target.value)} className="h-9 rounded-lg border border-gray-300 bg-white px-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100" />
 </div>
 </div>
 );
}
