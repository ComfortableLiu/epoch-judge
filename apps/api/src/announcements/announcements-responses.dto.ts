import { ApiProperty } from '@nestjs/swagger';
import type {
  AdminAnnouncementResponse,
  AnnouncementListResponse,
  AnnouncementResponse,
} from '@epoch-judge/shared';
import { UserSummaryResponseDto } from '../common/api-responses.dto';

export class AnnouncementResponseDto implements AnnouncementResponse {
  @ApiProperty({ type: String })
  id!: string;

  @ApiProperty({ type: String })
  title!: string;

  @ApiProperty({ type: String })
  content!: string;

  @ApiProperty({ type: Boolean })
  isPinned!: boolean;

  @ApiProperty({ type: String, nullable: true })
  startsAt!: string | null;

  @ApiProperty({ type: String, nullable: true })
  endsAt!: string | null;

  @ApiProperty({ type: String })
  createdAt!: string;
}

export class AdminAnnouncementResponseDto
  extends AnnouncementResponseDto
  implements AdminAnnouncementResponse
{
  @ApiProperty({ type: String })
  updatedAt!: string;

  @ApiProperty({ type: UserSummaryResponseDto, nullable: true })
  createdBy!: UserSummaryResponseDto | null;
}

export class AnnouncementListResponseDto implements AnnouncementListResponse {
  @ApiProperty({ type: [AdminAnnouncementResponseDto] })
  items!: AdminAnnouncementResponseDto[];

  @ApiProperty({ type: Number })
  total!: number;

  @ApiProperty({ type: Number })
  page!: number;

  @ApiProperty({ type: Number })
  limit!: number;
}
