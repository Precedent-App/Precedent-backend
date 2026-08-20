import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getProfile', () => {
    it('should return user profile object for user', async () => {
      const profile = await service.getProfile('user-1');
      expect(profile).toHaveProperty('id', 'user-1');
      expect(profile).toHaveProperty('fullName', 'Abel Dan');
      expect(profile).toHaveProperty('isInLawSchool', true);
    });
  });

  describe('updateProfile', () => {
    it('should update user profile object for user', async () => {
      const updated = await service.updateProfile('user-1', { fullName: 'Updated Dan' });
      expect(updated.fullName).toBe('Updated Dan');
    });
  });

  describe('findOne', () => {
    it('should return user profile placeholder by ID', async () => {
      const result = await service.findOne('user-99');

      expect(result).toContain('user-99');
    });
  });

  describe('update', () => {
    it('should return update user profile placeholder by ID', async () => {
      const result = await service.update('user-99');

      expect(result).toContain('user-99');
    });
  });
});
