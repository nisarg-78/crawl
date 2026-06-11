import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CrawlerJob } from '../crawler/crawler.job';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditPageEntity } from './entities/audit-page.entity';
import { AuditEntity } from './entities/audit.entity';

@Injectable()
export class AuditService {
    constructor(
        @InjectRepository(AuditEntity)
        private readonly auditRepo: Repository<AuditEntity>,

        @InjectRepository(AuditPageEntity)
        private readonly pageRepo: Repository<AuditPageEntity>,

        private readonly crawler: CrawlerJob,
    ) { }

    async create(url: string) {
        const audit = this.auditRepo.create({
            id: randomUUID(),
            url,
            status: 'PENDING',
        });
        await this.auditRepo.save(audit);
        void this.crawler.run(audit.id, url);
        return audit
    }

    async findOne(id: string) {
        const audit = await this.auditRepo.findOne({
            where: { id },
            relations: { pages: true },
        });

        if (!audit) {
            return null;
        }

        if (
            audit.status === 'RUNNING' ||
            audit.status === 'PENDING'
        ) {
            return {
                audit_id: audit.id,
                status: audit.status.toLowerCase(),
            };
        }

        const pageRows = await this.pageRepo.find({
            where: { audit: { id } },
        })

        return {
            audit_id: audit.id,
            status: audit.status.toLowerCase(),
            url: audit.url,
            summary: audit.summary,
            pages: pageRows.map((page: any) => ({
                url: page.url,
                status_code: page.status_code,
                issues: page.issues,

                metrics: {
                    title_length: page.title_length,
                    meta_description_length:
                        page.meta_description_length,
                    h1_count: page.h1_count,
                    page_size_kb: page.page_size_kb,
                    internal_link_count:
                        page.internal_link_count,
                },
            })),
        };
    }

    async list(page = 1, limit = 20) {
        const [items, total] =
            await this.auditRepo.findAndCount({
                skip: (page - 1) * limit,
                take: limit,
                order: {
                    id: 'DESC',
                },
            });

        return items;
    }
}