import { createTestModule } from '../test/helpers/test-module';
import type { MockPrisma } from '../test/helpers/mock-prisma';
import { ClassesService } from './classes.service';

const classRow = {
  id: 'c1',
  name: 'Class 1',
  description: 'Description',
  teacherId: 'teacher',
  invitationCode: 'ABC123',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-02T00:00:00.000Z'),
  _count: { members: 3, homeworks: 2 },
};

const expectedClass = {
  id: 'c1',
  name: 'Class 1',
  description: 'Description',
  teacherId: 'teacher',
  invitationCode: 'ABC123',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
  memberCount: 3,
  homeworkCount: 2,
};

describe('ClassesService', () => {
  let service: ClassesService;
  let mockPrisma: MockPrisma;

  beforeEach(async () => {
    const testModule = await createTestModule({ providers: [ClassesService] });
    service = testModule.module.get(ClassesService);
    mockPrisma = testModule.mockPrisma;
  });

  it('maps taught classes to the same summary shape as joined classes', async () => {
    mockPrisma.client.class.findMany.mockResolvedValue([classRow]);

    const result = await service.listByTeacher('teacher');

    expect(result).toEqual([expectedClass]);
    expect(result[0]).not.toHaveProperty('_count');
  });

  it('does not leak the Prisma count wrapper for joined classes', async () => {
    mockPrisma.client.classMember.findMany.mockResolvedValue([{ class: classRow }]);

    const result = await service.listByStudent('student');

    expect(result).toEqual([expectedClass]);
    expect(result[0]).not.toHaveProperty('_count');
  });
});


describe('ClassesService creation wire contract', () => {
  it('serializes timestamps when creating a class', async () => {
    const { module, mockPrisma } = await createTestModule({
      providers: [ClassesService],
    });
    mockPrisma.client.class.create.mockResolvedValue(classRow);
    const service = module.get(ClassesService);

    const result = await service.create(
      { name: 'Class 1', description: 'Description' },
      'teacher',
    );

    expect(result).toEqual({
      id: 'c1',
      name: 'Class 1',
      description: 'Description',
      teacherId: 'teacher',
      invitationCode: 'ABC123',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-02T00:00:00.000Z',
    });
  });
});


describe('ClassesService member wire contract', () => {
  it('serializes member join dates', async () => {
    const { module, mockPrisma } = await createTestModule({
      providers: [ClassesService],
    });
    mockPrisma.client.class.findUnique.mockResolvedValue({ id: 'c1' });
    mockPrisma.client.classMember.findMany.mockResolvedValue([
      {
        joinedAt: new Date('2026-01-01T00:00:00.000Z'),
        user: { id: 'u1', username: 'user', displayName: null },
      },
    ]);
    const service = module.get(ClassesService);

    const result = await service.getMembers('c1');

    expect(result).toEqual([
      {
        userId: 'u1',
        username: 'user',
        displayName: null,
        joinedAt: '2026-01-01T00:00:00.000Z',
      },
    ]);
  });
});
