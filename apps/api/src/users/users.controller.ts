import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '@epoch-judge/db';
import type {
  AdminUserResponse,
  OkResponse,
  ResetPasswordResponse,
  SolvedProblemsPageResponse,
  UserImportResponse,
  UserProfileResponse,
  UserStatsResponse,
} from '@epoch-judge/shared';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import { OkResponseDto } from '../common/api-responses.dto';
import {
  AdminCreateUserDto,
  AdminUpdateUserDto,
  ChangePasswordDto,
  UpdateProfileDto,
} from './users.dto';
import {
  SolvedProblemsPageDto,
  SolvedProblemsQueryDto,
  UserStatsResponseDto,
} from './users-stats.dto';
import {
  AdminUserResponseDto,
  ResetPasswordResponseDto,
  UserImportResponseDto,
  UserProfileResponseDto,
} from './users-responses.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiOkResponse({ type: UserProfileResponseDto })
  me(@Req() req: { user: { id: string } }): Promise<UserProfileResponse> {
    return this.users.getProfile(req.user.id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('me')
  @ApiOkResponse({ type: UserProfileResponseDto })
  updateMe(
    @Req() req: { user: { id: string } },
    @Body() dto: UpdateProfileDto,
  ): Promise<UserProfileResponse> {
    return this.users.updateProfile(req.user.id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('me/password')
  @ApiOkResponse({ type: OkResponseDto })
  changePassword(
    @Req() req: { user: { id: string } },
    @Body() dto: ChangePasswordDto,
  ): Promise<OkResponse> {
    return this.users.changePassword(req.user.id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('me/stats')
  @ApiOkResponse({ type: UserStatsResponseDto })
  myStats(@Req() req: { user: { id: string } }): Promise<UserStatsResponse> {
    return this.users.getMyStats(req.user.id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('me/stats/solved-problems')
  @ApiOkResponse({ type: SolvedProblemsPageDto })
  mySolvedProblems(
    @Req() req: { user: { id: string } },
    @Query() query: SolvedProblemsQueryDto,
  ): Promise<SolvedProblemsPageResponse> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    return this.users.listMySolvedProblems(req.user.id, page, pageSize);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get()
  @ApiOkResponse({ type: [AdminUserResponseDto] })
  list(): Promise<AdminUserResponse[]> {
    return this.users.listUsers();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  @ApiCreatedResponse({ type: AdminUserResponseDto })
  create(@Body() dto: AdminCreateUserDto): Promise<AdminUserResponse> {
    return this.users.createUser(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id')
  @ApiOkResponse({ type: AdminUserResponseDto })
  update(
    @Param('id') id: string,
    @Body() dto: AdminUpdateUserDto,
  ): Promise<AdminUserResponse> {
    return this.users.updateUser(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post(':id/reset-password')
  @ApiCreatedResponse({ type: ResetPasswordResponseDto })
  resetPassword(
    @Req() req: { user: { id: string } },
    @Param('id') id: string,
  ): Promise<ResetPasswordResponse> {
    return this.users.resetPasswordByAdmin(id, req.user.id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  @ApiOkResponse({ type: OkResponseDto })
  remove(
    @Req() req: { user: { id: string } },
    @Param('id') id: string,
  ): Promise<OkResponse> {
    return this.users.deleteUser(id, req.user.id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  @ApiCreatedResponse({ type: UserImportResponseDto })
  async importCsv(
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<UserImportResponse> {
    const text = file?.buffer?.toString('utf-8') ?? '';
    const lines = text.split(/\r?\n/).filter(Boolean);
    const header = lines.shift()?.split(',').map((h) => h.trim()) ?? [];
    const idx = {
      username: header.indexOf('username'),
      email: header.indexOf('email'),
      password: header.indexOf('password'),
    };
    const rows = lines.map((line) => {
      const cols = line.split(',');
      return {
        username: cols[idx.username]?.trim(),
        email: idx.email >= 0 ? cols[idx.email]?.trim() : undefined,
        password: cols[idx.password]?.trim(),
      };
    }).filter((r) => r.username && r.password);
    return this.users.batchImport(rows);
  }
}
