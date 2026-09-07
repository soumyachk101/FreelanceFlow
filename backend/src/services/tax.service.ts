import { prisma } from '../lib/prisma';
import { invalidatePattern } from '../lib/redis';

const TAX_BRACKETS_2024: Record<string, Array<{ min: number; max: number; rate: number }>> = {
 single: [
 { min: 0, max: 11600, rate: 0.10 },
 { min: 11601, max: 47150, rate: 0.12 },
 { min: 47151, max: 100525, rate: 0.22 },
 { min: 100526, max: 191950, rate: 0.24 },
 { min: 191951, max: 243725, rate: 0.32 },
 { min: 243726, max: 609350, rate: 0.35 },
 { min: 609351, max: Infinity, rate: 0.37 },
 ],
 married_joint: [
 { min: 0, max: 23200, rate: 0.10 },
 { min: 23201, max: 94300, rate: 0.12 },
 { min: 94301, max: 201050, rate: 0.22 },
 { min: 201051, max: 383900, rate: 0.24 },
 { min: 383901, max: 487450, rate: 0.32 },
 { min: 487451, max: 731200, rate: 0.35 },
 { min: 731201, max: Infinity, rate: 0.37 },
 ],
 head_of_household: [
 { min: 0, max: 16550, rate: 0.10 },
 { min: 16551, max: 63100, rate: 0.12 },
 { min: 63101, max: 100500, rate: 0.22 },
 { min: 100501, max: 191950, rate: 0.24 },
 { min: 191951, max: 243700, rate: 0.32 },
 { min: 243701, max: 609350, rate: 0.35 },
 { min: 609351, max: Infinity, rate: 0.37 },
 ],
};

const STATE_TAX_RATES: Record<string, number> = {
 'AL': 0.05, 'AK': 0, 'AZ': 0.025, 'AR': 0.049, 'CA': 0.133,
 'CO': 0.0455, 'CT': 0.0699, 'DE': 0, 'FL': 0, 'GA': 0.0575,
 'HI': 0.11, 'ID': 0.058, 'IL': 0.0495, 'IN': 0.0323, 'IA': 0.0853,
 'KS': 0.057, 'KY': 0.05, 'LA': 0.06, 'ME': 0.0715, 'MD': 0.0575,
 'MA': 0.05, 'MI': 0.0425, 'MN': 0.0985, 'MS': 0.05, 'MO': 0.054,
 'MT': 0.069, 'NE': 0.0684, 'NV': 0, 'NH': 0, 'NJ': 0.1075,
 'NM': 0.049, 'NY': 0.109, 'NC': 0.0475, 'ND': 0.029, 'OH': 0.0399,
 'OK': 0.045, 'OR': 0.099, 'PA': 0.0307, 'RI': 0.0599, 'SC': 0.07,
 'SD': 0, 'TN': 0, 'TX': 0, 'UT': 0.0495, 'VT': 0.0875,
 'VA': 0.0575, 'WA': 0, 'WV': 0.065, 'WI': 0.0765, 'WY': 0,
 'DC': 0.1075,
};

const SELF_EMPLOYMENT_TAX_RATE = 0.153;
const DEDUCTION_RATE = 0.25; // 25% self-employment deduction

export async function generateTaxEstimate(params: {
 profileId: string;
 year: number;
 quarter?: number;
 filingStatus?: string;
 state?: string;
 deductions?: number;
}): Promise<{ estimatedTax: number; taxableIncome: number; effectiveRate: number }> {
 const { profileId, year, quarter = 0, filingStatus = 'single', state = 'CA', deductions = 0 } = params;

 const startDate = quarter > 0 ? new Date(year, (quarter - 1) * 3, 1) : new Date(year, 0, 1);
 const endDate = quarter > 0 ? new Date(year, quarter * 3, 0) : new Date(year, 11, 31);

 const [incomeData, expenseData] = await Promise.all([
 prisma.income.findMany({
 where: {
 profileId,
 date: { gte: startDate, lte: endDate },
 },
 include: { category: { select: { name: true } } },
 }),
 prisma.expense.findMany({
 where: {
 profileId,
 date: { gte: startDate, lte: endDate },
 },
 }),
 ]);

 const totalIncome = incomeData.reduce((sum, inc) => sum + inc.amount, 0);
 const totalExpenses = expenseData.reduce((sum, exp) => sum + exp.amount, 0);

 const businessExpenses = totalExpenses;
 const seDeduction = totalIncome * DEDUCTION_RATE;
 const netEarnings = totalIncome - seDeduction;
 const taxableIncome = Math.max(0, netEarnings - deductions - businessExpenses);

 const brackets = TAX_BRACKETS_2024[filingStatus] || TAX_BRACKETS_2024.single;
 let federalTax = 0;

 for (const bracket of brackets) {
 if (taxableIncome > bracket.min) {
 const amountInBracket = Math.min(taxableIncome, bracket.max) - bracket.min;
 federalTax += amountInBracket * bracket.rate;
 }
 }

 const selfEmploymentTax = netEarnings * SELF_EMPLOYMENT_TAX_RATE;
 const stateTax = taxableIncome * (STATE_TAX_RATES[state] || 0.05);

 const estimatedTax = federalTax + selfEmploymentTax + stateTax;
 const effectiveRate = taxableIncome > 0 ? (estimatedTax / taxableIncome) * 100 : 0;

 const existing = await prisma.taxEstimate.findFirst({
 where: { profileId, year, quarter },
 });

 if (existing) {
 await prisma.taxEstimate.update({
 where: { id: existing.id },
 data: {
 estimatedTax,
 taxableIncome,
 deductions,
 taxRate: effectiveRate,
 filingStatus,
 state,
 },
 });
 } else {
 await prisma.taxEstimate.create({
 data: {
 profileId,
 year,
 quarter,
 estimatedTax,
 taxableIncome,
 deductions,
 taxRate: effectiveRate,
 filingStatus,
 state,
 },
 });
 }

 await invalidatePattern(`tax:${profileId}:*`);

 return { estimatedTax, taxableIncome, effectiveRate };
}

export async function getTaxEstimates(
 profileId: string,
 year?: number
): Promise<unknown[]> {
 const where: Record<string, unknown> = { profileId };
 if (year) {
 (where as Record<string, unknown>).year = year;
 }

 return prisma.taxEstimate.findMany({
 where,
 orderBy: [{ year: 'desc' }, { quarter: 'desc' }],
 });
}

export async function updateTaxEstimate(
 estimateId: string,
 profileId: string,
 data: {
 notes?: string;
 isReviewed?: boolean;
 estimatedTax?: number;
 taxableIncome?: number;
 deductions?: number;
 taxRate?: number;
 filingStatus?: string;
 state?: string;
}
): Promise<unknown> {
 const estimate = await prisma.taxEstimate.update({
 where: { id: estimateId, profileId },
 data,
 });

 await invalidatePattern(`tax:${profileId}:*`);
 return estimate;
}

export async function calculateQuarterlyComparison(profileId: string, year: number) {
 const estimates = await prisma.taxEstimate.findMany({
 where: { profileId, year },
 orderBy: { quarter: 'asc' },
 });

 const annualEstimate = estimates.find((e) => e.quarter === 0);

 return {
 quarters: estimates.filter((e) => e.quarter > 0),
 annual: annualEstimate || null,
 totalEstimated: estimates.reduce((sum, e) => sum + e.estimatedTax, 0),
 };
}

export function calculateSelfEmploymentTax(netEarnings: number): {
 seTax: number;
 medicare: number;
 socialSecurity: number;
 incomeTax: number;
 total: number;
} {
 const ssWageBase = 168600; // 2024 limit
 const seDeduction = netEarnings * DEDUCTION_RATE;
 const taxableEarnings = netEarnings - seDeduction;

 const socialSecurity = Math.min(taxableEarnings, ssWageBase) * 0.124;
 const medicare = taxableEarnings * 0.029;
 const seTax = socialSecurity + medicare;

 const brackets = TAX_BRACKETS_2024.single;
 let incomeTax = 0;
 for (const bracket of brackets) {
 if (taxableEarnings > bracket.min) {
 const amountInBracket = Math.min(taxableEarnings, bracket.max) - bracket.min;
 incomeTax += amountInBracket * bracket.rate;
 }
 }

 return {
 seTax,
 medicare,
 socialSecurity,
 incomeTax,
 total: seTax + incomeTax,
 };
}

export function calculateTaxSavings(
 expenses: Array<{ amount: number; isBusinessExpense: boolean }>
): { totalDeductible: number; taxSavings: number } {
 const totalDeductible = expenses
 .filter((e) => e.isBusinessExpense)
 .reduce((sum, e) => sum + e.amount, 0);

 const estimatedMarginalRate = 0.22; // Simplified
 const taxSavings = totalDeductible * estimatedMarginalRate;

 return { totalDeductible, taxSavings };
}
