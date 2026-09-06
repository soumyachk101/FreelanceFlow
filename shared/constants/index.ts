export const SUPPORTED_CURRENCIES = [
 "USD",
 "EUR",
 "GBP",
 "INR",
 "AUD",
 "CAD",
 "SGD",
 "JPY",
 "CHF",
 "NZD",
 "ZAR",
 "BRL",
] as const;

export const DEFAULT_CURRENCY = "USD";

export const CURRENCY_SYMBOLS: Record<string, string> = {
 USD: "$",
 EUR: "€",
 GBP: "£",
 INR: "₹",
 AUD: "A$",
 CAD: "C$",
 SGD: "S$",
 JPY: "¥",
 CHF: "Fr",
 NZD: "NZ$",
 ZAR: "R",
 BRL: "R$",
};

export const CURRENCY_NAMES: Record<string, string> = {
 USD: "US Dollar",
 EUR: "Euro",
 GBP: "British Pound",
 INR: "Indian Rupee",
 AUD: "Australian Dollar",
 CAD: "Canadian Dollar",
 SGD: "Singapore Dollar",
 JPY: "Japanese Yen",
 CHF: "Swiss Franc",
 NZD: "New Zealand Dollar",
 ZAR: "South African Rand",
 BRL: "Brazilian Real",
};
