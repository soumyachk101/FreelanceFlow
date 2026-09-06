import "dotenv/config";
import express from "express";
import { createClient } from "@supabase/supabase-js";
import { setupCors } from "./middleware/cors";
import { authMiddleware, AuthenticatedRequest } from "./middleware/auth";
import { errorHandler, notFoundHandler, createError } from "./middleware/error-handler";
import { apiLimiter, authLimiter, exportLimiter, stripeWebhookLimiter } from "./middleware/rate-limit";
import { CurrencyService } from "./utils/currency";
import { ProjectService } from "./services/project.service";
import { InvoiceService } from "./services/invoice.service";
import { ExpenseService } from "./services/expense.service";
import { IncomeService } from "./services/income.service";
import { TaxService } from "./services/tax.service";
import { AIInsightsService } from "./services/ai-insights.service";
import { StripeService } from "./services/stripe.service";
import { createAuthRoutes } from "./api/auth/route";
import { createProjectRoutes } from "./api/projects/route";
import { createProjectByIdRoutes } from "./api/projects/[id]/route";
import { createInvoiceRoutes } from "./api/invoices/route";
import { createInvoiceByIdRoutes } from "./api/invoices/[id]/route";
import { createInvoiceSendRoutes } from "./api/invoices/[id]/send/route";
import { createInvoicePdfRoutes } from "./api/invoices/[id]/pdf/route";
import { createExpenseRoutes } from "./api/expenses/route";
import { createExpenseByIdRoutes } from "./api/expenses/[id]/route";
import { createExpenseSummaryRoutes } from "./api/expenses/summary/route";
import { createIncomeRoutes } from "./api/income/route";
import { createIncomeByIdRoutes } from "./api/income/[id]/route";
import { createTimeEntryRoutes } from "./api/time-entries/route";
import { createTimeEntryByIdRoutes } from "./api/time-entries/[id]/route";
import { createTimeEntrySummaryRoutes } from "./api/time-entries/summary/route";
import { createTaxEstimateRoutes } from "./api/tax-estimates/route";
import { createTaxEstimateByIdRoutes } from "./api/tax-estimates/[id]/route";
import { createInsightsRoutes } from "./api/insights/route";
import { createSubscriptionRoutes } from "./api/subscriptions/route";
import { createWebhookRoutes } from "./api/subscriptions/webhook/route";
import { createExpensesCsvExportRoute } from "./api/export/expenses/csv/route";
import { createInvoicesCsvExportRoute } from "./api/export/invoices/csv/route";
import { createHealthRoute } from "./api/health/route";

const app = express();
const PORT = parseInt(process.env.PORT || "3000", 10);
const NODE_ENV = process.env.NODE_ENV || "development";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
 console.error("Missing Supabase configuration. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
 process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
 auth: {
 autoRefreshToken: false,
 persistSession: false,
 },
});

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:3001").split(",");
setupCors(app, allowedOrigins);

app.use((req, _res, next) => {
 console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
 next();
});

const stripeService = new StripeService();
const currencyService = new CurrencyService(process.env.DEFAULT_CURRENCY || "USD");

const invoiceService = new InvoiceService(supabase, stripeService);
const expenseService = new ExpenseService(supabase, currencyService);
const incomeService = new IncomeService(supabase, currencyService);
const taxService = new TaxService(supabase, incomeService, expenseService);
const projectService = new ProjectService(supabase);
const aiInsightsService = new AIInsightsService(supabase, expenseService, incomeService, invoiceService, taxService);

app.get("/", (_req, res) => {
 res.json({
 name: "FreelanceFlow API",
 version: "1.0.0",
 status: "running",
 });
});

app.use("/health", createHealthRoute(supabase));

app.use("/api/auth", authLimiter, createAuthRoutes(supabase));

app.use("/api/subscriptions/webhook", stripeWebhookLimiter, createWebhookRoutes(stripeService, supabase));

const authMW = authMiddleware(supabase);

app.use("/api/projects", authMW, apiLimiter, createProjectRoutes(projectService));
app.use("/api/projects/:id", authMW, apiLimiter, createProjectByIdRoutes(projectService));

app.use("/api/invoices", authMW, apiLimiter, createInvoiceRoutes(invoiceService));
app.use("/api/invoices/:id", authMW, apiLimiter, createInvoiceByIdRoutes(invoiceService));
app.use("/api/invoices/:id/send", authMW, apiLimiter, createInvoiceSendRoutes(invoiceService));
app.use("/api/invoices/:id/pdf", authMW, apiLimiter, createInvoicePdfRoutes(invoiceService));

app.use("/api/expenses", authMW, apiLimiter, createExpenseRoutes(expenseService));
app.use("/api/expenses/:id", authMW, apiLimiter, createExpenseByIdRoutes(expenseService));
app.use("/api/expenses/summary", authMW, apiLimiter, createExpenseSummaryRoutes(expenseService));

app.use("/api/income", authMW, apiLimiter, createIncomeRoutes(incomeService));
app.use("/api/income/:id", authMW, apiLimiter, createIncomeByIdRoutes(incomeService));

app.use("/api/time-entries", authMW, apiLimiter, createTimeEntryRoutes(supabase));
app.use("/api/time-entries/:id", authMW, apiLimiter, createTimeEntryByIdRoutes(supabase));
app.use("/api/time-entries/summary", authMW, apiLimiter, createTimeEntrySummaryRoutes(supabase));

app.use("/api/tax-estimates", authMW, apiLimiter, createTaxEstimateRoutes(taxService));
app.use("/api/tax-estimates/:id", authMW, apiLimiter, createTaxEstimateByIdRoutes(taxService));

app.use("/api/insights", authMW, apiLimiter, createInsightsRoutes(aiInsightsService));

app.use("/api/subscriptions", authMW, apiLimiter, createSubscriptionRoutes(stripeService, supabase));

app.use("/api/export/expenses/csv", authMW, exportLimiter, createExpensesCsvExportRoute(expenseService));
app.use("/api/export/invoices/csv", authMW, exportLimiter, createInvoicesCsvExportRoute(invoiceService));

app.use(notFoundHandler);
app.use(errorHandler);

const server = app.listen(PORT, () => {
 console.log(`FreelanceFlow API server running on port ${PORT}`);
 console.log(`Environment: ${NODE_ENV}`);
 console.log(`Allowed origins: ${allowedOrigins.join(", ")}`);
});

const shutdown = (signal: string) => {
 console.log(`\n${signal} received, shutting down gracefully...`);
 server.close(() => {
 console.log("Server closed");
 process.exit(0);
 });

 setTimeout(() => {
 console.error("Forced shutdown after timeout");
 process.exit(1);
 }, 10000);
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

process.on("unhandledRejection", (reason, promise) => {
 console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

process.on("uncaughtException", (err) => {
 console.error("Uncaught Exception:", err);
 shutdown("UNCAUGHT_EXCEPTION");
});

export default app;