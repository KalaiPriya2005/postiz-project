import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { GetUserFromRequest } from '@gitroom/nestjs-libraries/user/user.from.request';
import { User } from '@prisma/client';
import { PrismaRepository } from '@gitroom/nestjs-libraries/database/prisma/prisma.service';
import { AuthService } from '@gitroom/helpers/auth/auth.service';
import { makeId } from '@gitroom/nestjs-libraries/services/make.is';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// ─── Controller ───────────────────────────────────────────────────────────────

@ApiTags('Clients')
@Controller('/clients')
export class ClientsController {
  constructor(
    private readonly _organization: PrismaRepository<'organization'>,
    private readonly _userOrg: PrismaRepository<'userOrganization'>,
    private readonly _user: PrismaRepository<'user'>
  ) {}

  // ── Guard: only isSuperAdmin users may manage clients ─────────────────────

  private assertSuperAdmin(user: User) {
    if (!(user as any).isSuperAdmin) {
      throw new UnauthorizedException(
        'Only super-admins can manage client environments.'
      );
    }
  }

  // ── GET /clients ─────────────────────────────────────────────────────────

  @Get()
  @ApiOperation({ summary: 'List all client organizations' })
  async listClients(@GetUserFromRequest() user: User) {
    this.assertSuperAdmin(user);

    const orgs = await this._organization.model.organization.findMany({
      where: { clientSlug: { not: null } },
      select: {
        id: true,
        name: true,
        clientSlug: true,
        clientColor: true,
        createdAt: true,
        users: { select: { id: true, role: true } },
        Integration: {
          where: { deletedAt: null },
          select: { id: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return orgs.map((o) => ({
      id: o.id,
      name: o.name,
      slug: o.clientSlug,
      color: o.clientColor,
      createdAt: o.createdAt,
      userCount: o.users.length,
      channelCount: o.Integration.length,
    }));
  }

  // ── POST /clients ─────────────────────────────────────────────────────────

  @Post()
  @ApiOperation({ summary: 'Create a new client organization' })
  async createClient(
    @GetUserFromRequest() user: User,
    @Body() body: { name: string; slug?: string; adminEmail: string; adminPassword: string; color?: string }
  ) {
    this.assertSuperAdmin(user);

    const slug = slugify(body.slug || body.name);

    if (!slug) {
      throw new BadRequestException('Invalid client slug.');
    }

    // Check uniqueness
    const existing = await this._organization.model.organization.findFirst({
      where: { clientSlug: slug },
    });
    if (existing) {
      throw new BadRequestException(
        `A client with slug "${slug}" already exists.`
      );
    }

    // Create org + initial SUPERADMIN user
    const org = await this._organization.model.organization.create({
      data: {
        name: body.name,
        clientSlug: slug,
        clientColor: body.color || null,
        apiKey: AuthService.fixedEncryption(makeId(20)),
        allowTrial: false,
        isTrailing: false,
        users: {
          create: {
            role: 'SUPERADMIN',
            user: {
              create: {
                email: body.adminEmail,
                password: AuthService.hashPassword(body.adminPassword),
                providerName: 'LOCAL',
                activated: true,
                timezone: 0,
              },
            },
          },
        },
      },
      select: {
        id: true,
        name: true,
        clientSlug: true,
        clientColor: true,
        createdAt: true,
        users: {
          select: {
            id: true,
            role: true,
            user: { select: { id: true, email: true } },
          },
        },
      },
    });

    return {
      id: org.id,
      name: org.name,
      slug: org.clientSlug,
      color: org.clientColor,
      createdAt: org.createdAt,
      adminEmail: body.adminEmail,
    };
  }

  // ── GET /clients/:slug ────────────────────────────────────────────────────

  @Get(':slug')
  @ApiOperation({ summary: 'Get a single client by slug' })
  async getClient(
    @GetUserFromRequest() user: User,
    @Param('slug') slug: string
  ) {
    this.assertSuperAdmin(user);

    const org = await this._organization.model.organization.findFirst({
      where: { clientSlug: slug },
      select: {
        id: true,
        name: true,
        clientSlug: true,
        clientColor: true,
        createdAt: true,
        apiKey: true,
        users: {
          select: {
            id: true,
            role: true,
            user: { select: { id: true, email: true, name: true } },
          },
        },
        Integration: {
          where: { deletedAt: null },
          select: { id: true, name: true, providerIdentifier: true },
        },
      },
    });

    if (!org) {
      throw new NotFoundException(`Client "${slug}" not found.`);
    }

    return org;
  }

  // ── PUT /clients/:slug ────────────────────────────────────────────────────

  @Put(':slug')
  @ApiOperation({ summary: 'Update a client name or brand color' })
  async updateClient(
    @GetUserFromRequest() user: User,
    @Param('slug') slug: string,
    @Body() body: { name?: string; color?: string }
  ) {
    this.assertSuperAdmin(user);

    const org = await this._organization.model.organization.findFirst({
      where: { clientSlug: slug },
    });
    if (!org) {
      throw new NotFoundException(`Client "${slug}" not found.`);
    }

    const updated = await this._organization.model.organization.update({
      where: { id: org.id },
      data: {
        ...(body.name ? { name: body.name } : {}),
        ...(body.color !== undefined ? { clientColor: body.color } : {}),
      },
      select: { id: true, name: true, clientSlug: true, clientColor: true },
    });

    return updated;
  }

  // ── DELETE /clients/:slug ─────────────────────────────────────────────────

  @Delete(':slug')
  @ApiOperation({ summary: 'Remove client slug tag from org' })
  async deleteClient(
    @GetUserFromRequest() user: User,
    @Param('slug') slug: string
  ) {
    this.assertSuperAdmin(user);

    const org = await this._organization.model.organization.findFirst({
      where: { clientSlug: slug },
    });
    if (!org) {
      throw new NotFoundException(`Client "${slug}" not found.`);
    }

    await this._organization.model.organization.update({
      where: { id: org.id },
      data: { clientSlug: null },
    });

    return { success: true, message: `Client "${slug}" has been removed.` };
  }

  // ── POST /clients/:slug/users ─────────────────────────────────────────────

  @Post(':slug/users')
  @ApiOperation({ summary: 'Add a user to a client organization' })
  async addUserToClient(
    @GetUserFromRequest() user: User,
    @Param('slug') slug: string,
    @Body() body: { email: string; password: string; role: 'ADMIN' | 'USER' }
  ) {
    this.assertSuperAdmin(user);

    const org = await this._organization.model.organization.findFirst({
      where: { clientSlug: slug },
    });
    if (!org) {
      throw new NotFoundException(`Client "${slug}" not found.`);
    }

    // Check if user with this email already exists
    const existingUser = await this._user.model.user.findFirst({
      where: { email: body.email, providerName: 'LOCAL' },
    });

    if (existingUser) {
      const alreadyMember = await this._userOrg.model.userOrganization.findFirst({
        where: { userId: existingUser.id, organizationId: org.id },
      });
      if (alreadyMember) {
        throw new BadRequestException('This user is already a member of this client.');
      }
      await this._userOrg.model.userOrganization.create({
        data: {
          userId: existingUser.id,
          organizationId: org.id,
          role: body.role,
        },
      });
      return { success: true, userId: existingUser.id };
    }

    // Create brand-new user and add to org
    const newUserOrg = await this._userOrg.model.userOrganization.create({
      data: {
        role: body.role,
        organization: {
          connect: {
            id: org.id,
          },
        },
        user: {
          create: {
            email: body.email,
            password: AuthService.hashPassword(body.password),
            providerName: 'LOCAL',
            activated: true,
            timezone: 0,
          },
        },
      },
      include: {
        user: true,
      },
    });

    return { success: true, userId: (newUserOrg as any).user.id };
  }
}
