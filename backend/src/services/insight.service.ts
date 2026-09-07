import { prisma } from '../lib/prisma';
import { invalidatePattern } from '../lib/redis';

interface TimeAnalysis {
 totalHours: number;
 billableHours: number;
 billablePercentage: number;
 avgDailyHours: number;
 topProjects: Array<{ projectId: string; projectName: string; hours: number }>;
}

interface FinancialAnalysis {
 totalRevenue: number;
 totalExpenses: number;
 netIncome: number;
 expenseBreakdown: Array<{ category: string; amount: number; percentage: number }>;
 revenueByMonth: Array<{ month: string; amount: number }>;
 expenseByMonth: Array<{ month: string; amount: number }>;
}

interface ProjectAnalysis {
 activeProjects: number;
 completedProjects: number;
 totalRevenue: number;
 totalBudget: number;
 budgetUtilization: number;
 profitableProjects: number;
 lossMakingProjects: number;
}

export async function generateInsights(profileId: string): Promise<void> {
 try {
 const [timeAnalysis, financialAnalysis, projectAnalysis] = await Promise.all([
 analyzeTime(profileId),
 analyzeFinances(profileId),
 analyzeProjects(profileId),
 ]);

 await createInsight(profileId, 'revenue', 'Revenue Summary', {
 message: getRevenueMessage(financialAnalysis),
 ...financialAnalysis,
 }, financialAnalysis.netIncome < 0 ? 'error' : 'success');

 if (timeAnalysis.billablePercentage < 70) {
 await createInsight(
 profileId,
 'expense',
 'Billable Hours Low',
 {
 message: `Only ${timeAnalysis.billablePercentage.toFixed(1)}% of your hours are billable. Consider reviewing non-billable tasks.`,
 percentage: timeAnalysis.billablePercentage,
 },
 'warning'
 );
 }

 if (financialAnalysis.totalExpenses > financialAnalysis.totalRevenue * 0.7) {
 await createInsight(
 profileId,
 'expense',
 'High Expense Ratio',
 {
 message: `Your expenses are ${((financialAnalysis.totalExpenses / financialAnalysis.totalRevenue) * 100).toFixed(1)}% of revenue. Consider reviewing recurring costs.`,
 ratio: financialAnalysis.totalExpenses / financialAnalysis.totalRevenue,
 },
 'warning'
 );
 }

 if (projectAnalysis.lossMakingProjects > 0) {
 await createInsight(
 profileId,
 'project',
 'Projects Over Budget',
 {
 message: `${projectAnalysis.lossMakingProjects} project(s) are running at a loss. Review scope and pricing.`,
 count: projectAnalysis.lossMakingProjects,
 },
 'warning'
 );
 }

 const topProject = timeAnalysis.topProjects[0];
 if (topProject && topProject.hours > timeAnalysis.totalHours * 0.4) {
 await createInsight(
 profileId,
 'time',
 'Project Concentration Risk',
 {
 message: `${topProject.projectName} accounts for ${((topProject.hours / timeAnalysis.totalHours) * 100).toFixed(1)}% of your time. Consider diversifying.`,
 projectName: topProject.projectName,
 percentage: (topProject.hours / timeAnalysis.totalHours) * 100,
 },
 'info'
 );
 }

 await invalidatePattern(`insights:${profileId}:*`);
 } catch (error) {
 console.error('Error generating insights:', error);
 }
}

async function analyzeTime(profileId: string): Promise<TimeAnalysis> {
 const thirtyDaysAgo = new Date();
 thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

 const entries = await prisma.timeEntry.findMany({
 where: {
 profileId,
 startTime: { gte: thirtyDaysAgo },
 },
 include: { project: { select: { name: true } } },
 });

 const totalMinutes = entries.reduce((sum, entry) => {
 if (entry.duration) return sum + entry.duration;
 if (entry.endTime) {
 return sum + (new Date(entry.endTime).getTime() - new Date(entry.startTime).getTime()) / (1000 * 60);
 }
 return sum;
 }, 0);

 const billableMinutes = entries
 .filter((e) => e.billable)
 .reduce((sum, entry) => {
 if (entry.duration) return sum + entry.duration;
 if (entry.endTime) {
 return sum + (new Date(entry.endTime).getTime() - new Date(entry.startTime).getTime()) / (1000 * 60);
 }
 return sum;
 }, 0);

 const totalHours = totalMinutes / 60;
 const billableHours = billableMinutes / 60;

 const projectHours = new Map<string, { name: string; hours: number }>();
 for (const entry of entries) {
 const duration = entry.duration
 ? entry.duration / 60
 : entry.endTime
 ? (new Date(entry.endTime).getTime() - new Date(entry.startTime).getTime()) / (1000 * 60 * 60)
 : 0;
 const existing = projectHours.get(entry.projectId) || { name: entry.project.name, hours: 0 };
 existing.hours += duration;
 projectHours.set(entry.projectId, existing);
 }

 const topProjects = Array.from(projectHours.entries())
 .map(([projectId, data]) => ({ projectId, projectName: data.name, hours: data.hours }))
 .sort((a, b) => b.hours - a.hours)
 .slice(0, 5);

 return {
 totalHours,
 billableHours,
 billablePercentage: totalHours > 0 ? (billableHours / totalHours) * 100 : 0,
 avgDailyHours: totalHours / 30,
 topProjects,
 };
}

async function analyzeFinances(profileId: string): Promise<FinancialAnalysis> {
 const ninetyDaysAgo = new Date();
 ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

 const [invoices, expenses, monthlyInvoices, monthlyExpenses] = await Promise.all([
 prisma.invoice.findMany({
 where: { profileId, status: 'paid', paidAt: { gte: ninetyDaysAgo } },
 include: { lineItems: true },
 }),
 prisma.expense.findMany({
 where: { profileId, date: { gte: ninetyDaysAgo } },
 include: { category: true },
 }),
 prisma.$queryRaw<{ month: string; amount: number }[]>`
 SELECT TO_CHAR(i.paid_at, 'YYYY-MM') as month, SUM(i.total) as amount
 FROM invoices i
 WHERE i.profile_id = ${profileId}
 AND i.status = 'paid'
 AND i.paid_at >= ${ninetyDaysAgo}
 GROUP BY TO_CHAR(i.paid_at, 'YYYY-MM')
 ORDER BY month ASC
 `,
 prisma.$queryRaw<{ month: string; amount: number }[]>`
 SELECT TO_CHAR(e.date, 'YYYY-MM') as month, SUM(e.amount) as amount
 FROM expenses e
 WHERE e.profile_id = ${profileId}
 AND e.date >= ${ninetyDaysAgo}
 GROUP BY TO_CHAR(e.date, 'YYYY-MM')
 ORDER BY month ASC
 `,
 ]);

 const totalRevenue = invoices.reduce((sum, inv) => sum + inv.total, 0);
 const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

 const expenseByCategory = new Map<string, number>();
 for (const expense of expenses) {
 const categoryName = expense.category?.name || 'Uncategorized';
 expenseByCategory.set(categoryName, (expenseByCategory.get(categoryName) || 0) + expense.amount);
 }

 const expenseBreakdown = Array.from(expenseByCategory.entries())
 .map(([category, amount]) => ({
 category,
 amount,
 percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
 }))
 .sort((a, b) => b.amount - a.amount);

 return {
 totalRevenue,
 totalExpenses,
 netIncome: totalRevenue - totalExpenses,
 expenseBreakdown,
 revenueByMonth: monthlyInvoices,
 expenseByMonth: monthlyExpenses,
 };
}

async function analyzeProjects(profileId: string): Promise<ProjectAnalysis> {
 const projects = await prisma.project.findMany({
 where: { profileId },
 include: {
 invoices: { where: { status: 'paid' } },
 timeEntries: { include: { hourlyRate: true } },
 },
 });

 const activeProjects = projects.filter((p) => p.status === 'active').length;
 const completedProjects = projects.filter((p) => p.status === 'completed').length;

 const totalRevenue = projects.reduce((sum, p) => {
 return sum + p.invoices.reduce((s, inv) => s + inv.total, 0);
 }, 0);

 const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);
 const profitableProjects = projects.filter((p) => {
 const revenue = p.invoices.reduce((s, inv) => s + inv.total, 0);
 const cost = p.timeEntries.reduce((s, te) => {
 const hours = te.duration ? te.duration / 60 : 0;
 return s + hours * (te.hourlyRate || p.hourlyRate || 0);
 }, 0);
 return revenue > cost;
 }).length;

 return {
 activeProjects,
 completedProjects,
 totalRevenue,
 totalBudget,
 budgetUtilization: totalBudget > 0 ? (totalRevenue / totalBudget) * 100 : 0,
 profitableProjects,
 lossMakingProjects: projects.length - profitableProjects,
 };
}

async function createInsight(
 profileId: string,
 type: string,
 title: string,
 data: Record<string, unknown>,
 priority: string = 'info'
): Promise<void> {
 await prisma.insight.create({
 data: {
 profileId,
 type,
 title,
 description: (data.message as string) || null,
 data,
 priority,
 actionRequired: priority === 'warning' || priority === 'error',
 },
 });
}

function getRevenueMessage(financial: FinancialAnalysis): string {
 if (financial.netIncome < 0) {
 return `You're operating at a loss of $${Math.abs(financial.netIncome).toFixed(2)}. Review your pricing and expenses.`;
 }
 if (financial.netIncome < financial.totalRevenue * 0.2) {
 return `Your profit margin is ${((financial.netIncome / financial.totalRevenue) * 100).toFixed(1)}%. Consider optimizing costs.`;
 }
 return `You're profitable with $${financial.netIncome.toFixed(2)} net income. Great work!`;
}

export async function regenerateInsights(profileId: string): Promise<{ generated: number }> {
 await prisma.insight.updateMany({
 where: { profileId, isDismissed: false },
 data: { isDismissed: true },
 });

 await generateInsights(profileId);

 const count = await prisma.insight.count({
 where: { profileId, isDismissed: false },
 });

 return { generated: count };
}

export async function dismissInsight(insightId: string, profileId: string): Promise<void> {
 await prisma.insight.update({
 where: { id: insightId, profileId },
 data: { isDismissed: true },
 });
 await invalidatePattern(`insights:${profileId}:*`);
}
