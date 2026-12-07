import { createTestModule } from '../test/helpers/test-module';
import { AnnouncementsService } from './announcements.service';

describe('AnnouncementsService response contracts', () => {
  it('returns a fixed admin announcement DTO without relation foreign keys', async () => {
    const { module, mockPrisma } = await createTestModule({
      providers: [AnnouncementsService],
    });
    mockPrisma.client.announcement.findMany.mockResolvedValue([
      {
        id: 'a1',
        title: 'Title',
        content: 'Content',
        isPinned: false,
        startsAt: null,
        endsAt: null,
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        updatedAt: new Date('2026-01-02T00:00:00.000Z'),
        createdById: 'u1',
        createdBy: { id: 'u1', username: 'admin', displayName: null },
      },
    ]);
    mockPrisma.client.announcement.count.mockResolvedValue(1);
    const service = module.get(AnnouncementsService);

    const result = await service.listAdmin(1, 20);

    expect(result.items).toEqual([
      {
        id: 'a1',
        title: 'Title',
        content: 'Content',
        isPinned: false,
        startsAt: null,
        endsAt: null,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
        createdBy: { id: 'u1', username: 'admin', displayName: null },
      },
    ]);
  });
});


describe('AnnouncementsService mutation wire contract', () => {
  it('uses the same fixed DTO when creating an announcement', async () => {
    const { module, mockPrisma } = await createTestModule({
      providers: [AnnouncementsService],
    });
    mockPrisma.client.announcement.create.mockResolvedValue({
      id: 'a1',
      title: 'Title',
      content: 'Content',
      isPinned: false,
      startsAt: null,
      endsAt: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-02T00:00:00.000Z'),
      createdById: 'u1',
      createdBy: { id: 'u1', username: 'admin', displayName: null },
    });
    const service = module.get(AnnouncementsService);

    const result = await service.createAdmin(
      { title: 'Title', content: 'Content' },
      'u1',
    );

    expect(result).toEqual({
      id: 'a1',
      title: 'Title',
      content: 'Content',
      isPinned: false,
      startsAt: null,
      endsAt: null,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-02T00:00:00.000Z',
      createdBy: { id: 'u1', username: 'admin', displayName: null },
    });
  });
});
