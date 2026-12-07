import type { VoteResponse } from '@epoch-judge/shared';
import { createTestModule } from '../test/helpers/test-module';
import type { MockPrisma } from '../test/helpers/mock-prisma';
import { DiscussionsService } from './discussions.service';

describe('DiscussionsService', () => {
  let service: DiscussionsService;
  let mockPrisma: MockPrisma;

  beforeEach(async () => {
    const testModule = await createTestModule({ providers: [DiscussionsService] });
    service = testModule.module.get(DiscussionsService);
    mockPrisma = testModule.mockPrisma;
  });

  it('returns only a VoteResponse when voting a discussion', async () => {
    mockPrisma.client.discussionVote.findUnique.mockResolvedValue(null);
    mockPrisma.client.discussionVote.create.mockResolvedValue({});

    const result: VoteResponse = await service.vote('d1', null, 'u1');

    expect(result).toEqual({ voted: true });
  });
});
