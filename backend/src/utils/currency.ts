import { ExchangeRateApi } from "exchangerate-api";

const exchangeRateApi = new ExchangeRateApi(process.env.EXCHANGE_RATE_API_KEY!);

const CACHE_DURATION = 3600000;
const rateCache = new Map<string, { rate: number; timestamp: number }>();

export async function getExchangeRate(
 fromCurrency: string,
 toCurrency: string
): Promise<number> {
 if (fromCurrency === toCurrency) return 1;

 const cacheKey = `${fromCurrency}_${toCurrency}`;
 const cached = rateCache.get(cacheKey);

 if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
 return cached.rate;
 }

 try {
 const result = await exchangeRateApi.convert(fromCurrency, toCurrency);
 const rate = result.result;

 rateCache.set(cacheKey, { rate, timestamp: Date.now() });

 return rate;
 } catch {
 const reverseCacheKey = `${toCurrency}_${fromCurrency}`;
 const reverseCached = rateCache.get(reverseCacheKey);

 if (reverseCached && Date.now() - reverseCached.timestamp < CACHE_DURATION) {
 return 1 / reverseCached.rate;
 }

 return 1;
 }
}

export async function convertAmount(
 amount: number,
 fromCurrency: string,
 toCurrency: string
): Promise<number> {
 if (fromCurrency === toCurrency) return amount;

 const rate = await getExchangeRate(fromCurrency, toCurrency);
 return amount * rate;
}

export async function convertExpensesToBaseCurrency(
 expenses: Array<{ amount: number; currency: string }>,
 baseCurrency: string
): Promise<{ total: number; breakdown: Array<{ amount: number; currency: string; converted: number }> }> {
 let total = 0;
 const breakdown: Array<{ amount: number; currency: string; converted: number }> = [];

 for (const expense of expenses) {
 const converted = await convertAmount(expense.amount, expense.currency, baseCurrency);
 total += converted;
 breakdown.push({
 amount: expense.amount,
 currency: expense.currency,
 converted,
 });
 }

 return { total, breakdown };
}

export async function convertIncomesToBaseCurrency(
 incomes: Array<{ amount: number; currency: string }>,
 baseCurrency: string
): Promise<{ total: number; breakdown: Array<{ amount: number; currency: string; converted: number }> }> {
 let total = 0;
 const breakdown: Array<{ amount: number; currency: string; converted: number }> = [];

 for (const income of incomes) {
 const converted = await convertAmount(income.amount, income.currency, baseCurrency);
 total += converted;
 breakdown.push({
 amount: income.amount,
 currency: income.currency,
 converted,
 });
 }

 return { total, breakdown };
}

export function getSupportedCurrencies(): string[] {
 return [
 "USD",
 "EUR",
 "GBP",
 "CAD",
 "AUD",
 "JPY",
 "CHF",
 "CNY",
 "INR",
 "MXN",
 "BRL",
 "SGD",
 "HKD",
 "NZD",
 "SEK",
 "NOK",
 "DKK",
 "ZAR",
 "AED",
 "SAR",
 ];
}

export function formatCurrencyCode(code: string): string {
 return code.toUpperCase();
}
