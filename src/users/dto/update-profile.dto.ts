import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Abel Dan', description: 'User full name' })
  fullName?: string;

  @ApiPropertyOptional({ example: 'abeldan@gmail.com', description: 'User email address' })
  email?: string;

  @ApiPropertyOptional({ example: '+234 812 8075 982', description: 'User phone number' })
  phone?: string;

  @ApiPropertyOptional({ example: 'Male', description: 'Gender' })
  gender?: string;

  @ApiPropertyOptional({ example: 'LL.B. Candidate', description: 'Academic or professional level' })
  academicLevel?: string;

  @ApiPropertyOptional({ example: 'University of Ilesa', description: 'School or institution name' })
  school?: string;

  @ApiPropertyOptional({ example: 'Nigeria', description: 'Country of residence' })
  country?: string;

  @ApiPropertyOptional({ example: true, description: 'Whether the user is currently in law school' })
  isInLawSchool?: boolean;

  @ApiPropertyOptional({ example: 'https://example.com/avatar.jpg', description: 'Profile image URL' })
  avatarUrl?: string;
}
