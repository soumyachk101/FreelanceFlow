import { Router, Request, Response } from "express";
import { StripeService } from "../../services/stripe.service";
import { SupabaseClient } from "@supabase/supabase-js";
import { createError } from "../../middleware/error-handler";
import { Stripe } from "stripe";

export function createWebhookRoutes(
 stripeService: StripeService,
 supabase: SupabaseClient
): Router {
 const router = Router();

 router.post(
 "/stripe",
 express.raw({ type: "application/json" }),
 async (req: Request, res: Response) => {
 try {
 const signature = req.headers["stripe-signature"] as string;
 const payload = req.body as string | Buffer;

 if (!signature || !payload) {
 return res.status(400).json({ error: "Missing signature or payload" });
 }

 let event: Stripe.Event;
 try {
 event = stripeService.constructWebhookEvent(payload, signature);
 } catch (err) {
 console.error("Webhook signature verification failed:", err);
 return res.status(400).json({ error: "Invalid signature" });
 }

 await handleStripeEvent(event, supabase);

 res.json({ received: true });
 } catch (err) {
 console.error("Webhook handler error:", err);
 res.status(500).json({ error: "Webhook handler failed" });
 }
 });

 return router;
}

async function handleStripeEvent(event: Stripe.Event, supabase: SupabaseClient) {
 switch (event.type) {
 case "invoice.payment_succeeded": {
 const invoice = event.data.object as Stripe.Invoice;
 const subscriptionId = (invoice as Record<string, string>).subscription;
 const customerId = (invoice as Record<string, string>).customer;

 await supabase
 .from("subscriptions")
 .update({ status: "active", updated_at: new Date().toISOString() })
 .eq("stripe_subscription_id", subscriptionId);

 console.log(`Payment succeeded for subscription: ${subscriptionId}`);
 break;
 }

 case "invoice.payment_failed": {
 const invoice = event.data.object as Stripe.Invoice;
 const subscriptionId = (invoice as Record<string, string>).subscription;

 await supabase
 .from("subscriptions")
 .update({ status: "past_due", updated_at: new Date().toISOString() })
 .eq("stripe_subscription_id", subscriptionId);

 console.log(`Payment failed for subscription: ${subscriptionId}`);
 break;
 }

 case "customer.subscription.deleted": {
 const subscription = event.data.object as Stripe.Subscription;
 await supabase
 .from("subscriptions")
 .update({ status: "canceled", updated_at: new Date().toISOString() })
 .eq("stripe_subscription_id", (subscription as Record<string, string>).id);

 console.log(`Subscription canceled: ${(subscription as Record<string, string>).id}`);
 break;
 }

 case "customer.subscription.updated": {
 const subscription = event.data.object as Stripe.Subscription;
 await supabase
 .from("subscriptions")
 .update({
 status: (subscription as Record<string, string>).status,
 current_period_start: new Date((subscription as Record<string, number>).current_period_start * 1000).toISOString(),
 current_period_end: new Date((subscription as Record<string, number>).current_period_end * 1000).toISOString(),
 cancel_at_period_end: (subscription as Record<string, boolean>).cancel_at_period_end,
 updated_at: new Date().toISOString(),
 })
 .eq("stripe_subscription_id", (subscription as Record<string, string>).id);

 break;
 }

 default:
 console.log(`Unhandled event type: ${event.type}`);
 }
}