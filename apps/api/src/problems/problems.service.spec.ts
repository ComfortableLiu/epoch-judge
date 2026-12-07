import { NotFoundException } from '@nestjs/common';
import { Role } from '@epoch-judge/db';
import { createTestModule } from '../test/helpers/test-module';
import { ProblemsService } from './problems.service';
import type { MockPrisma } from '../test/helpers/mock-prisma';
import { ProblemAccessService } from './problem-access.service';
import { StorageService } from '../storage/storage.service';
import { JudgeModeService } from '../judge/judge-mode.service';
import { ProblemTestcasesCacheService } from '../judge/problem-testcases-cache.service';

describe('ProblemsService', () => {
  let service: ProblemsService;
  let mockPrisma: MockPrisma;
  const isStaff = jest.fn();

  beforeEach(async () => {
    isStaff.mockReset().mockReturnValue(false);
    const { module, mockPrisma: mp } = await createTestModule({
      providers: [
        ProblemsService,
        {
          provide: ProblemAccessService,
          useValue: {
            canView: jest.fn().mockResolvedValue(true),
            assertCanView: jest.fn(),
            isStaff,
            getLockedProblemIds: jest.fn().mockResolvedValue(new Set()),
          },
        },
        {
          provide: StorageService,
          useValue: {
            getTestcaseData: jest.fn(),
            saveTestcaseData: jest.fn(),
            deleteTestcaseData: jest.fn(),
          },
        },
        {
          provide: JudgeModeService,
          useValue: {},
        },
        {
          provide: ProblemTestcasesCacheService,
          useValue: { invalidate: jest.fn() },
        },
      ],
    });
    service = module.get(ProblemsService);
    mockPrisma = mp;
  });

  afterEach(() => jest.clearAllMocks());

  describe('list', () => {
    it('should list public problems', async () => {
      const mockProblems = [
        {
          id: 'p1',
          number: 1,
          title: 'A+B',
          difficulty: 1000,
          visibility: 'PUBLIC',
          createdById: 'u1',
          timeLimitMs: 1000,
          memoryLimitKb: 262144,
          tags: [],
          createdAt: new Date('2026-01-01T00:00:00.000Z'),
          updatedAt: new Date('2026-01-02T00:00:00.000Z'),
        },
      ];
      mockPrisma.client.problem.findMany.mockResolvedValue(mockProblems);

      const result = await service.list(true);

      expect(result).toHaveLength(1);
      expect(result[0].number).toBe(1);
      expect(result[0].createdAt).toBe('2026-01-01T00:00:00.000Z');
    });
  });

  describe('create', () => {
    it('should create a problem', async () => {
      mockPrisma.client.problem.create.mockResolvedValue({
        id: 'p-new',
        number: 5,
        title: 'New Problem',
      });
      mockPrisma.client.problem.findMany.mockResolvedValue([]);
      mockPrisma.client.problem.findUnique.mockResolvedValue({
        id: 'p-new',
        number: 5,
        title: 'New Problem',
        statement: 'desc',
        visibility: 'PRIVATE',
        judgeMode: 'OI',
        createdById: 'u1',
        testcases: [],
        _count: { testcases: 0 },
      });

      const result = await service.create(
        { title: 'New Problem', statement: 'desc', visibility: 'PRIVATE' },
        'u1',
      );

      expect(result.number).toBe(5);
      expect(mockPrisma.client.problem.create).toHaveBeenCalled();
    });
  });

  describe('getByNumber', () => {
    it('should return a problem by number', async () => {
      mockPrisma.client.problem.findUnique.mockResolvedValue({
        id: 'p1',
        number: 1,
        title: 'A+B',
        statement: 'desc',
        difficulty: 1000,
        visibility: 'PUBLIC',
        timeLimitMs: 1000,
        memoryLimitKb: 262144,
        tags: [],
        createdById: 'u1',
        testcases: [],
      });

      const result = await service.getByNumber('1', undefined);
      expect(result.number).toBe(1);
    });

    it('uses the same public testcase shape for users and staff without storage keys', async () => {
      const testcases = [
        {
          id: 't1',
          problemId: 'p1',
          ordinal: 0,
          inputKey: 'secret-input-1',
          outputKey: 'secret-output-1',
          inputSize: 4,
          outputSize: 2,
          checksum: 'checksum',
          score: 50,
          isSample: true,
          createdAt: new Date('2026-01-01T00:00:00.000Z'),
        },
        {
          id: 't2',
          problemId: 'p1',
          ordinal: 1,
          inputKey: 'secret-input-2',
          outputKey: 'secret-output-2',
          inputSize: 4,
          outputSize: 2,
          checksum: 'checksum',
          score: 50,
          isSample: false,
          createdAt: new Date('2026-01-01T00:00:00.000Z'),
        },
      ];
      mockPrisma.client.problem.findUnique.mockResolvedValue({
        id: 'p1',
        number: 1,
        title: 'A+B',
        statement: 'desc',
        difficulty: 1000,
        visibility: 'PUBLIC',
        timeLimitMs: 1000,
        memoryLimitKb: 262144,
        tags: [],
        createdById: 'u1',
        testcases,
      });
      const user = { id: 'u1', role: Role.USER };

      isStaff.mockReturnValue(false);
      const userResult = await service.getByNumber('1', user);
      isStaff.mockReturnValue(true);
      const staffResult = await service.getByNumber('1', user);

      expect(userResult.testcases).toEqual([
        { id: 't1', ordinal: 0, isSample: true, score: 50 },
      ]);
      expect(staffResult.testcases).toEqual([
        { id: 't1', ordinal: 0, isSample: true, score: 50 },
        { id: 't2', ordinal: 1, isSample: false, score: 50 },
      ]);
      expect(JSON.stringify(staffResult)).not.toContain('inputKey');
      expect(JSON.stringify(staffResult)).not.toContain('outputKey');
    });

    it('should throw NotFoundException for non-existent number', async () => {
      mockPrisma.client.problem.findUnique.mockResolvedValue(null);

      await expect(service.getByNumber('999', undefined)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a problem', async () => {
      mockPrisma.client.problem.findUnique.mockResolvedValue({ id: 'p1' });
      mockPrisma.client.problem.update.mockResolvedValue({
        id: 'p1',
        number: 1,
        title: 'Updated',
        statement: 'Statement',
        difficulty: 1000,
        visibility: 'PRIVATE',
        timeLimitMs: 1000,
        memoryLimitKb: 262144,
        tags: [],
        createdById: 'u1',
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        updatedAt: new Date('2026-01-02T00:00:00.000Z'),
      });

      const result = await service.update('p1', { title: 'Updated' });
      expect(result.createdAt).toBe('2026-01-01T00:00:00.000Z');
      expect(mockPrisma.client.problem.update).toHaveBeenCalled();
    });
  });
});


describe('ProblemsService submit context wire contract', () => {
  it('uses null instead of omitting contest outside contest mode', async () => {
    const { module, mockPrisma } = await createTestModule({
      providers: [
        ProblemsService,
        {
          provide: ProblemAccessService,
          useValue: { assertCanView: jest.fn() },
        },
        { provide: StorageService, useValue: {} },
        {
          provide: JudgeModeService,
          useValue: {
            getSubmitOptions: jest.fn().mockResolvedValue({
              judgeMode: 'OI',
              judgeModeLocked: false,
              language: 'PYTHON',
              contest: undefined,
            }),
          },
        },
        { provide: ProblemTestcasesCacheService, useValue: {} },
      ],
    });
    mockPrisma.client.problem.findUnique.mockResolvedValue({
      id: 'p1',
      number: 1,
      title: 'A+B',
      visibility: 'PUBLIC',
      createdById: 'u1',
    });
    const service = module.get(ProblemsService);

    const result = await service.getSubmitContext('1', {
      id: 'u1',
      role: Role.USER,
    });

    expect(result).toEqual({
      problemId: 'p1',
      number: 1,
      title: 'A+B',
      judgeMode: 'OI',
      judgeModeLocked: false,
      language: 'PYTHON',
      contest: null,
    });
  });
});
