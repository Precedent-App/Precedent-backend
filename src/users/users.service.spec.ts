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
