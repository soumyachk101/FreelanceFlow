import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { StripeService } from "../../services/stripe.service";
import { SupabaseClient } from "@supabase/supabase-js";
import { successResponse, errorResponse } from "../../utils/response";
import { createError } from "../../middleware/error-handler";
import { v4 as uuidv4 } from "uuid";

export function createSubscriptionRoutes(
 stripeService: StripeService,
 supabase: SupabaseClient
): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const { data, error } = await supabase
 .from("subscriptions")
 .select("*")
 .eq("user_id", req.user.id)
 .single();

 if (error && error.code !== "PGRST116") {
 throw createError(error.message, 400);
 }

 return successResponse(res, data || { tier: "free", status: "active" });
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to fetch subscription", 500);
 }
 });

 router.post("/checkout", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const { tier } = req.body;
 const allowedTiers = ["pro", "enterprise"];
 if (!allowedTiers.includes(tier)) {
 return errorResponse(res, "Invalid tier", 400);
 }

 const customer = await stripeService.createCustomer(req.user.email, req.user.id);
 const priceId = process.env[`STRIPE_PRICE_ID_${tier.toUpperCase()}`];

 if (!priceId) {
 return errorResponse(res, "Price not configured for this tier", 500);
 }

 const subscription = await stripeService.createSubscription({
 customerId: customer.id,
 priceId,
 });

 const subscriptionData = {
 user_id: req.user.id,
 stripe_customer_id: customer.id,
 stripe_subscription_id: subscription.id,
 tier,
 status: subscription.status,
 current_period_start: new Date((subscription as Record<string, number>).current_period_start * 1000).toISOString(),
 current_period_end: new Date((subscription as Record<string, number>).current_period_end * 1000).toISOString(),
 cancel_at_period_end: (subscription as Record<string, boolean>).cancel_at_period_end,
 };

 const { data, error } = await supabase
 .from("subscriptions")
 .upsert(subscriptionData, { onConflict: "user_id" })
 .select()
 .single();

 if (error) throw createError(error.message, 400);

 return successResponse(res, {
 subscription: data,
 client_secret: (subscription as Record<string, { client_secret?: string }>).latest_invoice?.payment_intent?.client_secret,
 });
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to create subscription", 500);
 }
 });

 router.post("/cancel", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const { data, error } = await supabase
 .from("subscriptions")
 .select("stripe_subscription_id")
 .eq("user_id", req.user.id)
 .single();

 if (error) return errorResponse(res, "No active subscription", 404);

 const updated = await stripeService.cancelSubscription(data.stripe_subscription_id, true);

 await supabase
 .from("subscriptions")
 .update({ cancel_at_period_end: true, updated_at: new Date().toISOString() })
 .eq("user_id", req.user.id);

 return successResponse(res, {
 message: "Subscription will cancel at period end",
 cancel_at: new Date((updated as Record<string, number>).current_period_end * 1000).toISOString(),
 });
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to cancel subscription", 500);
 }
 });

 return router;
}