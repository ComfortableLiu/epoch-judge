import { AdminContestsController } from './admin-contests.controller';
import { ContestsService } from '../contests/contests.service';

describe('AdminContestsController', () => {
  it('returns the registration DTO for an empty update', async () => {
    const registration = {
      id: 'r1',
      contestId: 'c1',
      userId: 'u1',
      passwordVerified: true,
      displayNameSnapshot: 'User',
      isStarTeam: false,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    };
    const contests = {
      updateRegistrationAdmin: jest.fn().mockResolvedValue(registration),
    };
    const controller = new AdminContestsController(
      contests as unknown as ContestsService,
    );

    const result = await controller.updateRegistration('c1', 'u1', {});

    expect(result).toEqual(registration);
    expect(contests.updateRegistrationAdmin).toHaveBeenCalledWith(
      'c1',
      'u1',
      undefined,
    );
  });
});
