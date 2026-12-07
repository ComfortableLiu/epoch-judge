import { createTestModule } from '../test/helpers/test-module';
import { UsersService } from './users.service';

jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hash'),
  compare: jest.fn(),
}));

describe('UsersService response contracts', () => {
  it('returns a stable error field for every imported row', async () => {
    const { module, mockPrisma } = await createTestModule({
      providers: [UsersService],
    });
    mockPrisma.client.user.upsert.mockResolvedValue({});
    const service = module.get(UsersService);

    const result = await service.batchImport([
      { username: 'user1', password: 'password' },
    ]);

    expect(result).toEqual({
      total: 1,
      success: 1,
      failed: 0,
      rows: [{ username: 'user1', ok: true, error: null }],
    });
  });
});
