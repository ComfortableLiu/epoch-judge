import { ConfigService } from '@nestjs/config';
import { createTestModule } from '../test/helpers/test-module';
import { JudgeTaskService } from '../judge/judge-task.service';
import { RejudgeService } from './rejudge.service';

describe('RejudgeService response contracts', () => {
  it('serializes candidate creation dates', async () => {
    const { module, mockPrisma } = await createTestModule({
      providers: [
        RejudgeService,
        { provide: JudgeTaskService, useValue: {} },
        { provide: ConfigService, useValue: { get: jest.fn().mockReturnValue(500) } },
      ],
    });
    mockPrisma.client.submission.findMany.mockResolvedValue([
      {
        id: 's1',
        number: 1,
        status: 'ACCEPTED',
        language: 'PYTHON',
        score: 100,
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        problemId: 'p1',
        contestId: null,
        problem: { number: 1, title: 'A+B' },
        user: { username: 'user', displayName: null },
      },
    ]);
    const service = module.get(RejudgeService);

    const result = await service.listCandidates('submission', ['s1']);

    expect(result[0].createdAt).toBe('2026-01-01T00:00:00.000Z');
  });
});
