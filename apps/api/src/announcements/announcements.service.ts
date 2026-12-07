import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  AdminAnnouncementResponse,
  AnnouncementListResponse,
  AnnouncementResponse,
  OkResponse,
  UserSummaryResponse,
} from '@epoch-judge/shared';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateAnnouncementDto {
  title: string;
  content: string;
  isPinned?: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
}

export interface UpdateAnnouncementDto {
  title?: string;
  content?: string;
  isPinned?: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
}

@Injectable()
export class AnnouncementsService {
  constructor(private readonly prisma: PrismaService) {}

  async listAdmin(
    page: number = 1,
    limit: number = 20,
  ): Promise<AnnouncementListResponse> {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.client.announcement.findMany({
        skip,
        take: limit,
        orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
        include: {
          createdBy: {
            select: { id: true, username: true, displayName: true },
          },
        },
      }),
      this.prisma.client.announcement.count(),
    ]);

    return {
      items: items.map((item) => this.toAdminResponse(item)),
      total,
      page,
      limit,
    };
  }

  async createAdmin(
    dto: CreateAnnouncementDto,
    createdById: string,
  ): Promise<AdminAnnouncementResponse> {
    const announcement = await this.prisma.client.announcement.create({
      data: {
        title: dto.title,
        content: dto.content,
        isPinned: dto.isPinned ?? false,
        startsAt: dto.startsAt ? new Date(dto.startsAt) : null,
        endsAt: dto.endsAt ? new Date(dto.endsAt) : null,
        createdById,
      },
      include: {
        createdBy: {
          select: { id: true, username: true, displayName: true },
        },
      },
    });

    return this.toAdminResponse(announcement);
  }

  async updateAdmin(
    id: string,
    dto: UpdateAnnouncementDto,
  ): Promise<AdminAnnouncementResponse> {
    const existing = await this.prisma.client.announcement.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Announcement not found');

    const announcement = await this.prisma.client.announcement.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.content !== undefined ? { content: dto.content } : {}),
        ...(dto.isPinned !== undefined ? { isPinned: dto.isPinned } : {}),
        ...(dto.startsAt !== undefined
          ? { startsAt: dto.startsAt ? new Date(dto.startsAt) : null }
          : {}),
        ...(dto.endsAt !== undefined
          ? { endsAt: dto.endsAt ? new Date(dto.endsAt) : null }
          : {}),
      },
      include: {
        createdBy: {
          select: { id: true, username: true, displayName: true },
        },
      },
    });

    return this.toAdminResponse(announcement);
  }

  async deleteAdmin(id: string): Promise<OkResponse> {
    const existing = await this.prisma.client.announcement.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Announcement not found');

    await this.prisma.client.announcement.delete({ where: { id } });
    return { ok: true };
  }

  async getActive(): Promise<AnnouncementResponse[]> {
    const now = new Date();
    const announcements = await this.prisma.client.announcement.findMany({
      where: {
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
        ],
      },
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
      take: 10,
      select: {
        id: true,
        title: true,
        content: true,
        isPinned: true,
        startsAt: true,
        endsAt: true,
        createdAt: true,
      },
    });

    return announcements.map((a) => ({
      id: a.id,
      title: a.title,
      content: a.content,
      isPinned: a.isPinned,
      startsAt: a.startsAt?.toISOString() ?? null,
      endsAt: a.endsAt?.toISOString() ?? null,
      createdAt: a.createdAt.toISOString(),
    }));
  }

  private toAdminResponse(announcement: {
    id: string;
    title: string;
    content: string;
    isPinned: boolean;
    startsAt: Date | null;
    endsAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    createdBy: UserSummaryResponse | null;
  }): AdminAnnouncementResponse {
    return {
      id: announcement.id,
      title: announcement.title,
      content: announcement.content,
      isPinned: announcement.isPinned,
      startsAt: announcement.startsAt?.toISOString() ?? null,
      endsAt: announcement.endsAt?.toISOString() ?? null,
      createdAt: announcement.createdAt.toISOString(),
      updatedAt: announcement.updatedAt.toISOString(),
      createdBy: announcement.createdBy,
    };
  }
}
