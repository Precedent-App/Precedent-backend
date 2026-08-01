import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  const mockUsersService = {
    findOne: jest.fn().mockResolvedValue('User details'),
    update: jest.fn().mockResolvedValue('User updated'),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findOne', () => {
    it('should delegate findOne call to usersService', async () => {
      const result = await controller.findOne('user-99');

      expect(service.findOne).toHaveBeenCalledWith('user-99');
      expect(result).toBe('User details');
    });
  });

  describe('update', () => {
    it('should delegate update call to usersService', async () => {
      const result = await controller.update('user-99');

      expect(service.update).toHaveBeenCalledWith('user-99');
      expect(result).toBe('User updated');
    });
  });
});
