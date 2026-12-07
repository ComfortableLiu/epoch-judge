import { Role, SubmissionStatus } from '@epoch-judge/db';
import { createTestModule } from '../test/helpers/test-module';
import type { MockPrisma } from '../test/helpers/mock-prisma';
import { HomeworkService } from './homework.service';

const deadline = new Date('2026-12-01T00:00:00.000Z');
const createdAt = new Date('2026-11-01T00:00:00.000Z');

function homeworkFixture(): {
  id: string;
  title: string;
  description: string;
  deadline: Date;
  createdAt: Date;
  class: { id: string; name: string };
  problems: { problemId: string; problem: { id: string; number: number; title: string } }[];
  _count: { problems: number };
} {
  return {
    id: 'h1',
    title: 'Homework',
    description: 'Description',
    deadline,
    createdAt,
    class: { id: 'c1', name: 'Class 1' },
    problems: [
      {
        problemId: 'p1',
        problem: { id: 'p1', number: 1, title: 'A+B' },
      },
    ],
    _count: { problems: 1 },
  };
}

describe('HomeworkService', () => {
  let service: HomeworkService;
  let mockPrisma: MockPrisma;

  beforeEach(async () => {
    const testModule = await createTestModule({ providers: [HomeworkService] });
    service = testModule.module.get(HomeworkService);
    mockPrisma = testModule.mockPrisma;
  });

  it('returns the complete stable item shape for a teacher viewing one class', async () => {
    mockPrisma.client.class.findUnique.mockResolvedValue({
      id: 'c1',
      teacherId: 'teacher',
    });
    mockPrisma.client.homework.findMany.mockResolvedValue([homeworkFixture()]);

    const result = await service.list('teacher', Role.PROBLEM_EDITOR, 'c1');

    expect(result).toEqual([
      {
        id: 'h1',
        title: 'Homework',
        description: 'Description',
        deadline: deadline.toISOString(),
        createdAt: createdAt.toISOString(),
        className: 'Class 1',
        classId: 'c1',
        problemCount: 1,
        completedProblems: null,
        problems: [
          { id: 'p1', number: 1, title: 'A+B', completed: null },
        ],
      },
    ]);
  });

  it('includes problem summaries for a teacher viewing all classes', async () => {
    mockPrisma.client.class.findMany.mockResolvedValue([{ id: 'c1' }]);
    mockPrisma.client.homework.findMany.mockResolvedValue([homeworkFixture()]);

    const result = await service.list('teacher', Role.PROBLEM_EDITOR);

    expect(result[0].problems).toEqual([
      { id: 'p1', number: 1, title: 'A+B', completed: null },
    ]);
    expect(result[0].completedProblems).toBeNull();
  });

  it('uses the same counts and problem shape for a student', async () => {
    mockPrisma.client.classMember.findMany.mockResolvedValue([{ classId: 'c1' }]);
    mockPrisma.client.homework.findMany.mockResolvedValue([homeworkFixture()]);
    mockPrisma.client.submission.findMany.mockResolvedValue([
      { problemId: 'p1', status: SubmissionStatus.ACCEPTED },
    ]);

    const result = await service.list('student', Role.USER);

    expect(result).toEqual([
      {
        id: 'h1',
        title: 'Homework',
        description: 'Description',
        deadline: deadline.toISOString(),
        createdAt: createdAt.toISOString(),
        className: 'Class 1',
        classId: 'c1',
        problemCount: 1,
        completedProblems: 1,
        problems: [
          { id: 'p1', number: 1, title: 'A+B', completed: true },
        ],
      },
    ]);
  });
});


describe('HomeworkService creation wire contract', () => {
  it('serializes timestamps when creating homework', async () => {
    const { module, mockPrisma } = await createTestModule({
      providers: [HomeworkService],
    });
    mockPrisma.client.class.findUnique.mockResolvedValue({
      id: 'c1',
      teacherId: 'teacher',
    });
    mockPrisma.client.homework.create.mockResolvedValue({
      id: 'h1',
      classId: 'c1',
      title: 'Homework',
      description: 'Description',
      deadline,
      createdAt,
      updatedAt: createdAt,
      problems: [
        { id: 'hp1', homeworkId: 'h1', problemId: 'p1', ordinal: 0 },
      ],
    });
    const service = module.get(HomeworkService);

    const result = await service.create(
      {
        classId: 'c1',
        title: 'Homework',
        description: 'Description',
        deadline: deadline.toISOString(),
        problemIds: ['p1'],
      },
      'teacher',
      Role.PROBLEM_EDITOR,
    );

    expect(result.deadline).toBe(deadline.toISOString());
    expect(result.createdAt).toBe(createdAt.toISOString());
    expect(result.updatedAt).toBe(createdAt.toISOString());
  });
});


describe('HomeworkService stats wire contract', () => {
  it('serializes the deadline', async () => {
    const { module, mockPrisma } = await createTestModule({
      providers: [HomeworkService],
    });
    mockPrisma.client.homework.findUnique.mockResolvedValue({
      id: 'h1',
      title: 'Homework',
      deadline,
      class: {
        name: 'Class 1',
        teacherId: 'teacher',
        members: [],
      },
      problems: [],
    });
    const service = module.get(HomeworkService);

    const result = await service.getStats('h1', 'teacher', Role.PROBLEM_EDITOR);

    expect(result.deadline).toBe(deadline.toISOString());
  });
});
