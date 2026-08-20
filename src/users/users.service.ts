import { Injectable } from '@nestjs/common';

/**
 * UsersService
 * 
 * Future responsibilities:
 * - Retrieve user profile details by ID, email, or external identifier.
 * - Create and provision new user profiles upon external sign-up/registration.
 * - Manage user settings, preferences, and custom layout states.
 * - Synchronize metadata with Supabase authentication database.
 * - Handle user roles (e.g. Attorney, Paralegal, Administrator) and custom permissions.
 */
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
}

@Injectable()
export class UsersService {
  private profiles = new Map<string, UserProfile>();

  private getOrCreateProfile(userId: string): UserProfile {
    if (!this.profiles.has(userId)) {
      this.profiles.set(userId, {
        id: userId,
        fullName: 'Abel Dan',
        email: 'abeldan@gmail.com',
        phone: '+234 812 8075 982',
        gender: 'Male',
        academicLevel: 'LL.B. Candidate',
        school: 'University of Ilesa',
        country: 'Nigeria',
        isInLawSchool: true,
        avatarUrl: 'https://example.com/avatar.jpg',
      });
    }
    return this.profiles.get(userId)!;
  }

  /**
   * Get user profile by authenticated user ID.
   */
  async getProfile(userId: string): Promise<UserProfile> {
    return this.getOrCreateProfile(userId);
  }

  /**
   * Update user profile by authenticated user ID.
   */
  async updateProfile(userId: string, updateDto: Partial<UserProfile>): Promise<UserProfile> {
    const profile = this.getOrCreateProfile(userId);
    const updated = { ...profile, ...updateDto };
    this.profiles.set(userId, updated);
    return updated;
  }

  /**
   * Placeholder to retrieve user profile by ID.
   */
  async findOne(id: string): Promise<string> {
    return `UsersService.findOne placeholder for user: ${id}`;
  }

  /**
   * Placeholder to update user profile.
   */
  async update(id: string): Promise<string> {
    return `UsersService.update placeholder for user: ${id}`;
  }
}
