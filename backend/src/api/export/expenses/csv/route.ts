import { Router, Response } from "express";
import { AuthenticatedRequest } from "../../../../middleware/auth";
import { ExpenseService } from "../../../../services/expense.service";

export function createExpensesCsvExportRoute(expenseService: ExpenseService): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res: Response) => {
 try {
 if (!req.user) {
 return res.status(401).json({ error: "Unauthorized" });
 }

 const { start_date, end_date } = req.query;

 const { data: expenses } = await expenseService.list(req.user.id, 1, 10000, {
 start_date: start_date as string | undefined,
 end_date: end_date as string | undefined,
 });

 const headers = [
 "Date",
 "Category",
 "Description",
 "Vendor",
 "Amount",
 "Currency",
 "Tax Deductible",
 "Project ID",
];

 const rows = expenses.map(expense => [
 expense.expense_date,
 expense.category,
 `"${(expense.description || "").replace(/"/g, '""')}"`,
 expense.vendor || "",
 expense.amount.toString(),
 expense.currency,
 expense.tax_deductible ? "Yes" : "No",
 expense.project_id || "",
]);

 const csv = [
 headers.join(","),
 ...rows.map(row => row.join(",")),
].join("\n");

 const filename = `expenses_${new Date().toISOString().split("T")[0]}.csv`;

 res.setHeader("Content-Type", "text/csv");
 res.setHeader("Content-Disposition", `attachment; filename=${filename}`);
 res.send(csv);
 } catch (err) {
 console.error("Export error:", err);
 res.status(500).json({ error: "Failed to export expenses" });
 }
 });

 return router;
}