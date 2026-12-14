import { Injectable, InternalServerErrorException, Inject } from '@nestjs/common';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { UpdateProfileDto } from './dto/update-profile.dto';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  gender: string;
  academicLevel: string;
  school: string;
  country: string;
  isInLawSchool: boolean;
  avatarUrl: string;
  isPremium: boolean;
}

@Injectable()
export class UsersService {
  constructor(@Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient) {}

  private mapProfile(row: any): UserProfile {
    return {
      id: row.id,
      fullName: row.full_name ?? '',
      email: row.email ?? '',
      phone: row.phone ?? '',
      gender: row.gender ?? '',
      academicLevel: row.academic_level ?? '',
      school: row.school ?? '',
      country: row.country ?? '',
      isInLawSchool: row.is_in_law_school ?? false,
      avatarUrl: row.avatar_url ?? '',
      isPremium: row.is_premium ?? false,
    };
  }

  async getProfile(userId: string, email = ''): Promise<UserProfile> {
    const { data, error } = await this.supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error) throw new InternalServerErrorException(`Could not load profile: ${error.message}`);
    if (data) return this.mapProfile(data);

    const { data: created, error: insertError } = await this.supabase
      .from('profiles')
      .upsert({ id: userId, email }, { onConflict: 'id' })
      .select('*')
      .single();
    if (insertError) throw new InternalServerErrorException(`Could not create profile: ${insertError.message}`);
    return this.mapProfile(created);
  }

  async updateProfile(userId: string, updateDto: Partial<UpdateProfileDto>, email = ''): Promise<UserProfile> {
    const patch: Record<string, unknown> = {};
    const fields: Record<string, string> = {
      fullName: 'full_name', phone: 'phone', gender: 'gender',
      academicLevel: 'academic_level', school: 'school', country: 'country',
      isInLawSchool: 'is_in_law_school', avatarUrl: 'avatar_url',
    };
    for (const [key, column] of Object.entries(fields)) {
      if (updateDto[key] !== undefined) patch[column] = updateDto[key];
    }
    const { data, error } = await this.supabase
      .from('profiles')
      .upsert({ id: userId, email, ...patch }, { onConflict: 'id' })
      .select('*')
      .single();
    if (error) throw new InternalServerErrorException(`Could not update profile: ${error.message}`);
    return this.mapProfile(data);
  }

  async findOne(id: string, email = ''): Promise<UserProfile> {
    return this.getProfile(id, email);
  }

  async update(id: string, dto: UpdateProfileDto): Promise<UserProfile> {
    return this.updateProfile(id, dto);
  }
}
