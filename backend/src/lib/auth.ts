import { createClient } from '@supabase/supabase-js';
import type { SupabaseUser } from '../types';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!;
const jwtSecret = process.env.SUPABASE_JWT_SECRET!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export function verifySupabaseToken(token: string): SupabaseUser | null {
 try {
 const { data: { user }, error } = supabase.auth.getUser(token);
 if (error || !user) return null;

 return {
 id: user.id,
 email: user.email!,
 emailConfirmed: !!user.email_confirmed_at,
 userMetadata: (user.user_metadata as Record<string, unknown>) || {},
 appMetadata: (user.app_metadata as Record<string, unknown>) || {},
 };
 } catch {
 return null;
 }
}

export async function getProfileByUserId(userId: string) {
 const { data, error } = await supabase
 .from('profiles')
 .select('*')
 .eq('user_id', userId)
 .single();

 if (error || !data) return null;
 return data;
}

export function generateInvoiceNumber(): string {
 const date = new Date();
 const year = date.getFullYear();
 const month = String(date.getMonth() + 1).padStart(2, '0');
 const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
 return `INV-${year}${month}-${random}`;
}

export function calculateTimeEntries(entries: Array<{
 startTime: string;
 endTime: string | null;
 duration: number | null;
 billable: boolean;
}>): Array<{
 startTime: Date;
 endTime: Date | null;
 duration: number | null;
 billable: boolean;
}> {
 return entries.map((entry) => ({
 ...entry,
 startTime: new Date(entry.startTime),
 endTime: entry.endTime ? new Date(entry.endTime) : null,
 }));
}
}
