import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';

import { AuditService } from './audit.service';

@Controller()
export class AuditController {
  constructor(
    private readonly auditService: AuditService,
  ) {}

  @Post('audit')
  create(
    @Body() body: { url: string },
  ) {
    return this.auditService.create(
      body.url,
    );
  }

  @Get('audit/:id')
  findOne(
    @Param('id') id: string,
  ) {
    return this.auditService.findOne(id);
  }

  @Get('audits')
  list(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.auditService.list(
      Number(page),
      Number(limit),
    );
  }
}