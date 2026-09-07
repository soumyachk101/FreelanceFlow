import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const fromEmail = process.env.FROM_EMAIL || 'noreply@freelanceflow.app';

export async function sendInvoiceEmail({
 to,
 subject,
 html,
 invoicePdf,
}: {
 to: string;
 subject: string;
 html: string;
 invoicePdf?: Buffer;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
 try {
 const attachments = invoicePdf
 ? [{ filename: 'invoice.pdf', content: invoicePdf.toString('base64') }]
 : undefined;

 const { data, error } = await resend.emails.send({
 from: `FreelanceFlow <${fromEmail}>`,
 to,
 subject,
 html,
 attachments,
 });

 if (error) {
 console.error('Resend error:', error);
 return { success: false, error: error.message };
 }

 return { success: true, messageId: data.id };
 } catch (error) {
 console.error('Email send error:', error);
 return {
 success: false,
 error: error instanceof Error ? error.message : 'Unknown error',
 };
 }
}

export async function sendWelcomeEmail(to: string, firstName: string): Promise<{ success: boolean; error?: string }> {
 try {
 const html = `
 <!DOCTYPE html>
 <html>
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Welcome to FreelanceFlow</title>
 </head>
 <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
 <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
 <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to FreelanceFlow!</h1>
 </div>
 <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
 <p style="font-size: 18px; color: #333;">Hi ${firstName || 'there'},</p>
 <p style="color: #666; font-size: 16px;">Welcome to FreelanceFlow! We're excited to help you streamline your freelance business with powerful tools for time tracking, invoicing, expense management, and financial insights.</p>
 <h2 style="color: #333;">Get Started</h2>
 <ul style="color: #666;">
 <li>Set up your profile</li>
 <li>Create your first project</li>
 <li>Start tracking time</li>
 <li>Send your first invoice</li>
 </ul>
 <p style="color: #666; font-size: 16px;">If you have any questions, feel free to reach out to our support team.</p>
 <p style="color: #666; font-size: 16px;">Best regards,<br>The FreelanceFlow Team</p>
 </div>
 </body>
 </html>
 `;

 const { error } = await resend.emails.send({
 from: `FreelanceFlow <${fromEmail}>`,
 to,
 subject: 'Welcome to FreelanceFlow!',
 html,
 });

 if (error) {
 console.error('Welcome email error:', error);
 return { success: false, error: error.message };
 }

 return { success: true };
 } catch (error) {
 console.error('Welcome email error:', error);
 return {
 success: false,
 error: error instanceof Error ? error.message : 'Unknown error',
 };
 }
}

export async function sendPaymentConfirmationEmail(
 to: string,
 invoiceNumber: string,
 amount: number,
 currency: string
): Promise<{ success: boolean; error?: string }> {
 try {
 const html = `
 <!DOCTYPE html>
 <html>
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Payment Confirmation</title>
 </head>
 <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
 <div style="background: #10b981; padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
 <h1 style="color: white; margin: 0; font-size: 28px;">Payment Received!</h1>
 </div>
 <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
 <p style="font-size: 18px; color: #333;">Great news!</p>
 <p style="color: #666; font-size: 16px;">We have received your payment of <strong>${currency} ${amount.toFixed(2)}</strong> for invoice <strong>${invoiceNumber}</strong>.</p>
 <p style="color: #666; font-size: 16px;">Thank you for your business!</p>
 <p style="color: #666; font-size: 16px;">Best regards,<br>The FreelanceFlow Team</p>
 </div>
 </body>
 </html>
 `;

 const { error } = await resend.emails.send({
 from: `FreelanceFlow <${fromEmail}>`,
 to,
 subject: `Payment Confirmation - Invoice ${invoiceNumber}`,
 html,
 });

 if (error) {
 console.error('Payment confirmation error:', error);
 return { success: false, error: error.message };
 }

 return { success: true };
 } catch (error) {
 console.error('Payment confirmation error:', error);
 return {
 success: false,
 error: error instanceof Error ? error.message : 'Unknown error',
 };
 }
}
