import { createTestModule } from '../test/helpers/test-module';
import { DiscussionsController } from './discussions.controller';
import { DiscussionsService } from './discussions.service';

describe('DiscussionsController', () => {
  it('votes only the reply when the body contains replyId', async () => {
    const { module, mockPrisma } = await createTestModule({
      providers: [DiscussionsController, DiscussionsService],
    });
    mockPrisma.client.discussionVote.findUnique.mockResolvedValue(null);
    mockPrisma.client.discussionVote.create.mockResolvedValue({});
    const controller = module.get(DiscussionsController);

    const result = await controller.vote(
      'd1',
      { replyId: 'r1' },
      { user: { id: 'u1' } },
    );

    expect(result).toEqual({ voted: true });
    expect(mockPrisma.client.discussionVote.create).toHaveBeenCalledWith({
      data: { userId: 'u1', replyId: 'r1' },
    });
  });
});
