import { Module } from '@nestjs/common';
import { SupabaseProvider, SUPABASE_CLIENT } from './supabase.provider';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';

@Module({
    providers: [SupabaseProvider, SupabaseAuthGuard],
    exports: [SUPABASE_CLIENT, SupabaseAuthGuard]
})

export class SupabaseModule {}
