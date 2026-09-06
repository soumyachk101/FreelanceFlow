import { Stripe } from "stripe";

export class StripeService {
 private stripe: Stripe;

 constructor() {
 this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
 apiVersion: "2024-12-18.acacia",
 });
 }

 async createPaymentIntent(params: {
 amount: number;
 currency: string;
 metadata?: Record<string, string>;
 }) {
 return this.stripe.paymentIntents.create({
 amount: params.amount,
 currency: params.currency,
 metadata: params.metadata || {},
 automatic_payment_methods: { enabled: true },
 });
 }

 async createCustomer(email: string, name?: string) {
 return this.stripe.customers.create({
 email,
 name: name || email.split("@")[0],
 });
 }

 async createSubscription(params: {
 customerId: string;
 priceId: string;
 }) {
 return this.stripe.subscriptions.create({
 customer: params.customerId,
 items: [{ price: params.priceId }],
 payment_behavior: "default_incomplete",
 payment_settings: { save_default_payment_method: "on_subscription" },
 expand: ["latest_invoice.payment_intent"],
 });
 }

 async cancelSubscription(subscriptionId: string, atPeriodEnd: boolean = true) {
 if (atPeriodEnd) {
 return this.stripe.subscriptions.update(subscriptionId, {
 cancel_at_period_end: true,
 });
 }
 return this.stripe.subscriptions.cancel(subscriptionId);
 }

 async getSubscription(subscriptionId: string) {
 return this.stripe.subscriptions.retrieve(subscriptionId);
 }

 constructWebhookEvent(payload: string | Buffer, signature: string) {
 const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
 if (!webhookSecret) {
 throw new Error("STRIPE_WEBHOOK_SECRET not configured");
 }
 return this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
 }
}