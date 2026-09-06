import { z } from "zod";

export const validateParams = <T extends z.ZodSchema>(
 schema: T,
 field: "params" | "query" | "body"
) => {
 return (req: unknown, res: { status: (code: number) => { json: (body: unknown) => void } }, next: () => void) => {
 const data = req[field];
 const result = schema.safeParse(data);

 if (!result.success) {
 const errors = result.error.errors.map((err) => ({
 field: err.path.join("."),
 message: err.message,
 }));
 res.status(400).json({ success: false, error: "Validation failed", errors });
 return;
 }

 req[field] = result.data;
 next();
 };
};

export const validateBody = <T extends z.ZodSchema>(schema: T) => validateParams<T>(schema, "body");

export const validateQuery = <T extends z.ZodSchema>(schema: T) => validateParams<T>(schema, "query");

export const validateParamsSchema = <T extends z.ZodSchema>(schema: T) => validateParams<T>(schema, "params");

export const commonQuerySchema = z.object({
 page: z.coerce.number().int().positive().optional(),
 limit: z.coerce.number().int().positive().max(100).optional(),
 sort_by: z.string().optional(),
 sort_order: z.enum(["asc", "desc"]).optional(),
 start_date: z.string().datetime().optional(),
 end_date: z.string().datetime().optional(),
});

export const IdParamSchema = z.object({
 id: z.string().uuid(),
});

export const ProjectIdParamSchema = z.object({
 id: z.string().uuid(),
});
