import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
 apiVersion: '2024-10-28.acacia',
});

export { stripe };

export async function createStripeCustomer(
 profileId: string,
 email: string,
 name?: string
): Promise<Stripe.Customer> {
 const customer = await stripe.customers.create({
 email,
 name: name || undefined,
 metadata: { profileId },
 });
 return customer;
}

export async function createSubscription(
 customerId: string,
 priceId: string
): Promise<Stripe.Subscription> {
 const subscription = await stripe.subscriptions.create({
 customer: customerId,
 items: [{ price: priceId }],
 payment_behavior: 'default_incomplete',
 payment_settings: { save_default_payment_method: 'on_subscription' },
 expand: ['latest_invoice.payment_intent'],
 });
 return subscription;
}

export async function cancelSubscription(
 subscriptionId: string,
 cancelAtPeriodEnd: boolean = true
): Promise<Stripe.Subscription> {
 const subscription = await stripe.subscriptions.update(subscriptionId, {
 cancel_at_period_end: cancelAtPeriodEnd,
 });
 return subscription;
}

export async function createCheckoutSession(
 customerId: string,
 priceId: string,
 successUrl: string,
 cancelUrl: string
): Promise<Stripe.Checkout.Session> {
 const session = await stripe.checkout.sessions.create({
 customer: customerId,
 mode: 'subscription',
 line_items: [{ price: priceId, quantity: 1 }],
 success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
 cancel_url: cancelUrl,
 });
 return session;
}

export async function createCustomerPortalSession(
 customerId: string,
 returnUrl: string
): Promise<Stripe.BillingPortal.Session> {
 const session = await stripe.billingPortal.sessions.create({
 customer: customerId,
 return_url: returnUrl,
 });
 return session;
}

export async function constructWebhookEvent(
 payload: string | Buffer,
 signature: string
): Promise<Stripe.Event> {
 const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
 return stripe.webhooks.constructEvent(payload, signature, webhookSecret);
}

export function getSubscriptionPlan(priceId: string): string {
 const planMap: Record<string, string> = {
 [process.env.STRIPE_PRO_PRICE_ID || '']: 'pro',
 [process.env.STRIPE_ENTERPRISE_PRICE_ID || '']: 'enterprise',
 };
 return planMap[priceId] || 'pro';
}

export const PRICING = {
 pro: {
 priceId: process.env.STRIPE_PRO_PRICE_ID,
 amount: 2900, // $29.00
 currency: 'usd',
 name: 'Pro',
 features: [
 'Unlimited projects',
 'Unlimited time entries',
 'Advanced reports',
 'Tax estimates',
 'Priority support',
 ],
 },
 enterprise: {
 priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID,
 amount: 9900, // $99.00
 currency: 'usd',
 name: 'Enterprise',
 features: [
 'Everything in Pro',
 'Multi-user access',
 'Custom integrations',
 'Dedicated support',
 'SLA guarantee',
 ],
 },
};
