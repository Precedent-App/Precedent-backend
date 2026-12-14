import { Provider } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

export const SUPABASE_CLIENT = 'SUPABASE_CLIENT';

export const SupabaseProvider: Provider = {
    provide: SUPABASE_CLIENT,
    inject: [ConfigService],
    useFactory: (configService: ConfigService): SupabaseClient => {
        const url = configService.get<string>('supabase.url');
        const key = configService.get<string>('supabase.serviceRoleKey');

        if (!url || !key) {
            throw new Error('Missing Supabase credentials');
        }
        return createClient(url, key, {
            auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        });
    }
};
