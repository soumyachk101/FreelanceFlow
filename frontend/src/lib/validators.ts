import { z } from "zod";

export const loginSchema = z.object({
 email: z.string().email("Invalid email address"),
 password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z.object({
 email: z.string().email("Invalid email address"),
 password: z.string().min(8, "Password must be at least 8 characters"),
 fullName: z.string().min(2, "Full name is required"),
 businessName: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
 email: z.string().email("Invalid email address"),
});

export const projectSchema = z.object({
 name: z.string().min(1, "Project name is required"),
 clientId: z.string().min(1, "Client is required"),
 budget: z.number().min(0, "Budget must be positive").optional(),
 hourlyRate: z.number().min(0, "Hourly rate must be positive").optional(),
 currency: z.string().default("USD"),
 description: z.string().optional(),
 startDate: z.string().optional(),
 endDate: z.string().optional(),
 status: z.enum(["active", "completed", "on_hold", "cancelled"]).default("active"),
});

export const invoiceLineItemSchema = z.object({
 description: z.string().min(1, "Description is required"),
 quantity: z.number().min(0.01, "Quantity must be positive"),
 unitPrice: z.number().min(0, "Unit price must be positive"),
});

export const invoiceSchema = z.object({
 clientId: z.string().min(1, "Client is required"),
 projectId: z.string().optional().nullable(),
 issueDate: z.string().min(1, "Issue date is required"),
 dueDate: z.string().min(1, "Due date is required"),
 notes: z.string().optional(),
 lineItems: z
 .array(invoiceLineItemSchema)
 .min(1, "At least one line item is required"),
 taxRate: z.number().min(0).max(100).default(0),
});

export const expenseSchema = z.object({
 category: z.string().min(1, "Category is required"),
 amount: z.number().min(0.01, "Amount must be positive"),
 currency: z.string().default("USD"),
 date: z.string().min(1, "Date is required"),
 description: z.string().optional(),
 projectId: z.string().optional().nullable(),
 receiptUrl: z.string().optional().nullable(),
});

export const timeEntrySchema = z.object({
 projectId: z.string().min(1, "Project is required"),
 description: z.string().optional(),
 startTime: z.string().min(1, "Start time is required"),
 endTime: z.string().optional().nullable(),
 duration: z.number().optional().nullable(),
 billable: z.boolean().default(true),
});

export const settingsSchema = z.object({
 currency: z.string().default("USD"),
 locale: z.string().default("en-US"),
 timezone: z.string().default("UTC"),
 taxRate: z.number().min(0).max(100).default(0),
 taxId: z.string().optional(),
 businessName: z.string().optional(),
 businessAddress: z.string().optional(),
 emailNotifications: z.boolean().default(true),
 invoiceReminders: z.boolean().default(true),
 weeklyReports: z.boolean().default(false),
});

export const clientSchema = z.object({
 name: z.string().min(1, "Client name is required"),
 email: z.string().email("Invalid email address").optional().or(z.literal("")),
 phone: z.string().optional(),
 company: z.string().optional(),
 address: z.string().optional(),
 notes: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type InvoiceInput = z.infer<typeof invoiceSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
export type TimeEntryInput = z.infer<typeof timeEntrySchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
export type ClientInput = z.infer<typeof clientSchema>;
