import { CurrencyService } from "../../utils/currency";

let service: CurrencyService | null = null;

function getService(): CurrencyService {
 if (!service) {
 service = new CurrencyService(process.env.DEFAULT_CURRENCY ?? "USD");
 }
 return service;
}

export interface ConvertOptions {
 amount: number;
 from: string;
 to: string;
}

export async function convertCurrency(options: ConvertOptions): Promise<{
 from: string;
 to: string;
 amount: number;
 rate: number;
 converted_amount: number;
 fetched_at: string;
}> {
 const svc = getService();
 const rate = await svc.getRate(options.from, options.to);
 const converted = await svc.convert(options.amount, options.from, options.to);
 return {
 from: options.from,
 to: options.to,
 amount: options.amount,
 rate,
 converted_amount: converted,
 fetched_at: new Date().toISOString(),
 };
}

export async function batchConvert(
 entries: ConvertOptions[]
): Promise<Awaited<ReturnType<typeof convertCurrency>>[]> {
 return Promise.all(entries.map(convertCurrency));
}

export function formatCurrency(amount: number, currency: string): string {
 return getService().format(amount, currency);
}

export async function refreshExchangeRates(): Promise<void> {
 await getService().refreshRates();
}
