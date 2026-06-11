import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuditController } from './audit.controller';
import { AuditService } from './audit.service';

import { AuditEntity } from './entities/audit.entity';
import { AuditPageEntity } from './entities/audit-page.entity';

import { CrawlerJob } from '../crawler/crawler.job';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AuditEntity,
      AuditPageEntity,
    ]),
  ],
  controllers: [AuditController],
  providers: [
    AuditService,
    CrawlerJob,
  ],
})
export class AuditModule {}