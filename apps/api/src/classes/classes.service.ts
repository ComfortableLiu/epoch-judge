import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '@epoch-judge/db';
import type {
  ClassMemberResponse,
  ClassResponse,
  ClassSummaryResponse,
  JoinClassResponse,
  OkResponse,
} from '@epoch-judge/shared';
import { PrismaService } from '../prisma/prisma.service';
import { CreateClassDto } from './classes.dto';
import * as crypto from 'crypto';

function generateInvitationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return code;
}

@Injectable()
export class ClassesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    dto: CreateClassDto,
    teacherId: string,
  ): Promise<ClassResponse> {
    const invitationCode = generateInvitationCode();
    const cls = await this.prisma.client.class.create({
      data: {
        name: dto.name,
        description: dto.description ?? '',
        teacherId,
        invitationCode,
      },
    });
    return {
      id: cls.id,
      name: cls.name,
      description: cls.description,
      teacherId: cls.teacherId,
      invitationCode: cls.invitationCode,
      createdAt: cls.createdAt.toISOString(),
      updatedAt: cls.updatedAt.toISOString(),
    };
  }

  async joinByCode(
    invitationCode: string,
    userId: string,
  ): Promise<JoinClassResponse> {
    const cls = await this.prisma.client.class.findUnique({
      where: { invitationCode },
    });
    if (!cls) {
      throw new NotFoundException('邀请码无效');
    }

    const existing = await this.prisma.client.classMember.findUnique({
      where: {
        classId_userId: { classId: cls.id, userId },
      },
    });
    if (existing) {
      throw new BadRequestException('你已经是该班级成员');
    }

    await this.prisma.client.classMember.create({
      data: { classId: cls.id, userId },
    });

    return { classId: cls.id, name: cls.name };
  }

  async getMembers(classId: string): Promise<ClassMemberResponse[]> {
    const cls = await this.prisma.client.class.findUnique({
      where: { id: classId },
    });
    if (!cls) throw new NotFoundException('班级不存在');

    const members = await this.prisma.client.classMember.findMany({
      where: { classId },
      include: {
        user: {
          select: { id: true, username: true, displayName: true },
        },
      },
      orderBy: { joinedAt: 'asc' },
    });

    return members.map((m) => ({
      userId: m.user.id,
      username: m.user.username,
      displayName: m.user.displayName,
      joinedAt: m.joinedAt.toISOString(),
    }));
  }

  async removeMember(
    classId: string,
    userId: string,
    operatorId: string,
    operatorRole: Role,
  ): Promise<OkResponse> {
    const cls = await this.prisma.client.class.findUnique({
      where: { id: classId },
    });
    if (!cls) throw new NotFoundException('班级不存在');

    if (cls.teacherId !== operatorId && operatorRole !== Role.ADMIN) {
      throw new ForbiddenException('只有班级教师或管理员可以移除成员');
    }

    const member = await this.prisma.client.classMember.findUnique({
      where: { classId_userId: { classId, userId } },
    });
    if (!member) throw new NotFoundException('该用户不是班级成员');

    await this.prisma.client.classMember.delete({
      where: { classId_userId: { classId, userId } },
    });

    return { ok: true };
  }

  async listByTeacher(teacherId: string): Promise<ClassSummaryResponse[]> {
    const classes = await this.prisma.client.class.findMany({
      where: { teacherId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { members: true, homeworks: true } },
      },
    });
    return classes.map((cls) => this.toClassSummary(cls));
  }

  async listByStudent(userId: string): Promise<ClassSummaryResponse[]> {
    const memberships = await this.prisma.client.classMember.findMany({
      where: { userId },
      include: {
        class: {
          include: {
            _count: { select: { members: true, homeworks: true } },
          },
        },
      },
      orderBy: { joinedAt: 'desc' },
    });
    return memberships.map((m) => this.toClassSummary(m.class));
  }

  private toClassSummary(cls: {
    id: string;
    name: string;
    description: string;
    teacherId: string;
    invitationCode: string;
    createdAt: Date;
    updatedAt: Date;
    _count: { members: number; homeworks: number };
  }): ClassSummaryResponse {
    return {
      id: cls.id,
      name: cls.name,
      description: cls.description,
      teacherId: cls.teacherId,
      invitationCode: cls.invitationCode,
      createdAt: cls.createdAt.toISOString(),
      updatedAt: cls.updatedAt.toISOString(),
      memberCount: cls._count.members,
      homeworkCount: cls._count.homeworks,
    };
  }
}
