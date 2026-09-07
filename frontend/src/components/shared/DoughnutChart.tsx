"use client";

import { Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { formatCurrency } from "@/lib/utils";

interface DoughnutData {
 name: string;
 value: number;
 color?: string;
}

interface DoughnutChartProps {
 data: DoughnutData[];
 height?: number;
}

export function DoughnutChart({ data, height = 300 }: DoughnutChartProps) {
 const total = data.reduce((sum, d) => sum + d.value, 0);

 return (
 <ResponsiveContainer width="100%" height={height}>
 <PieChart>
 <Pie
 data={data}
 cx="50%"
 cy="50%"
 innerRadius={60}
 outerRadius={100}
 paddingAngle={2}
 dataKey="value"
 label={({ name, percent }) => percent > 0.05 ? `${name} ${(percent * 100).toFixed(0)}%` : ""}
 labelLine={{ stroke: "#9CA3AF", strokeWidth: 1 }}
 >
 {data.map((entry, index) => (
 <Cell key={entry.name} fill={entry.color || `hsl(${index * 60 + 220}, 70%, 60%)`} stroke="none" />
 ))}
 </Pie>
 <Tooltip formatter={(value: number) => [formatCurrency(value), ""]} />
 </PieChart>
 </ResponsiveContainer>
 );
}
