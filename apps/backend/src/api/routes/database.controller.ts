import { Controller, Get, Param, Query, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from '@gitroom/nestjs-libraries/database/prisma/prisma.service';

@ApiTags('Database Explorer')
@Controller('/database')
export class DatabaseController {
  constructor(private prisma: PrismaService) {}

  @Get('/tables')
  @ApiOperation({ summary: 'Get list of all tables' })
  async getTables() {
    const result: any[] = await this.prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `;
    return { tables: result.map(r => r.table_name) };
  }

  @Get('/tables/:paramTableName/schema')
  @ApiOperation({ summary: 'Get schema of a specific table' })
  async getTableSchema(@Param('paramTableName') tableName: string) {
    if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
      throw new BadRequestException('Invalid table name');
    }

    const columns: any[] = await this.prisma.$queryRawUnsafe(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = '${tableName}'
      ORDER BY ordinal_position;
    `);
    return { columns };
  }

  @Get('/tables/:paramTableName/data')
  @ApiOperation({ summary: 'Get data of a specific table with pagination' })
  async getTableData(
    @Param('paramTableName') tableName: string,
    @Query('page') pageRaw: string = '1',
    @Query('limit') limitRaw: string = '50',
  ) {
    if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
      throw new BadRequestException('Invalid table name');
    }

    const page = Math.max(1, parseInt(pageRaw) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(limitRaw) || 50));
    const offset = (page - 1) * limit;

    const query = `SELECT * FROM "${tableName}" LIMIT ${limit} OFFSET ${offset}`;
    let data: any[] = [];
    try {
      data = await this.prisma.$queryRawUnsafe(query);
    } catch (e) {
      throw new BadRequestException('Could not fetch data for this table');
    }

    const countQuery = `SELECT COUNT(*) as count FROM "${tableName}"`;
    let countResult: any[] = [];
    try {
      countResult = await this.prisma.$queryRawUnsafe(countQuery);
    } catch (e) {
      // ignore
    }

    let totalCount = countResult[0]?.count || 0;
    if (typeof totalCount === 'bigint') {
      totalCount = Number(totalCount);
    } else {
      totalCount = Number(totalCount);
    }

    // Safely serialize BigInts
    const serializedData = data.map(row => {
      const newRow: any = {};
      for (const key in row) {
        if (typeof row[key] === 'bigint') {
          newRow[key] = row[key].toString();
        } else {
          newRow[key] = row[key];
        }
      }
      return newRow;
    });

    return {
      data: serializedData,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit)
      }
    };
  }
}
