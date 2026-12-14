import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Inject } from '@nestjs/common';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../supabase/supabase.provider';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authorization = request.headers.authorization;
    const match = typeof authorization === 'string'
      ? /^Bearer\s+(.+)$/i.exec(authorization)
      : null;

    if (!match) {
      throw new UnauthorizedException('A valid Bearer access token is required.');
    }

    const { data, error } = await this.supabase.auth.getUser(match[1]);
    if (error || !data.user) {
      throw new UnauthorizedException('The access token is invalid or expired.');
    }

    request.user = {
      id: data.user.id,
      email: data.user.email,
      role: data.user.app_metadata?.role,
    };
    return true;
  }
}
