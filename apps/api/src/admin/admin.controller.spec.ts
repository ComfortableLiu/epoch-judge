import { AdminController } from './admin.controller';
import { PrismaService } from '../prisma/prisma.service';

describe('AdminController response contracts', () => {
  it('serializes judge node heartbeat and config timestamps', async () => {
    const prisma = {
      client: {
        judgeNode: {
          findMany: jest.fn().mockResolvedValue([
            {
              id: 'n1',
              name: 'node',
              host: null,
              lastHeartbeat: new Date('2026-01-01T00:00:00.000Z'),
              concurrency: 2,
              isOnline: true,
            },
          ]),
        },
        systemConfig: {
          findMany: jest.fn().mockResolvedValue([
            {
              key: 'key',
              value: 'value',
              updatedAt: new Date('2026-01-02T00:00:00.000Z'),
            },
          ]),
        },
      },
    };
    const controller = new AdminController(prisma as unknown as PrismaService);

    await expect(controller.judgeNodes()).resolves.toEqual([
      {
        id: 'n1',
        name: 'node',
        host: null,
        lastHeartbeat: '2026-01-01T00:00:00.000Z',
        concurrency: 2,
        isOnline: true,
      },
    ]);
    await expect(controller.getConfig()).resolves.toEqual([
      { key: 'key', value: 'value', updatedAt: '2026-01-02T00:00:00.000Z' },
    ]);
  });
});
