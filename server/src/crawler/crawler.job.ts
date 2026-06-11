import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { load } from 'cheerio';
import { AuditPageEntity } from 'src/audit/entities/audit-page.entity';
import { AuditEntity } from 'src/audit/entities/audit.entity';
import { Repository } from 'typeorm';
import { URL } from 'url';

interface AuditPageResult {
    url: string;
    issues: string[];
}

@Injectable()
export class CrawlerJob {
    constructor(
        @InjectRepository(AuditEntity)
        private readonly auditRepo: Repository<AuditEntity>,

        @InjectRepository(AuditPageEntity)
        private readonly pageRepo: Repository<AuditPageEntity>,
    ) {}

    async run(auditId: string, startUrl: string) {
        try {
            await this.auditRepo.update(auditId, {
                status: 'RUNNING',
            });

            const audit = await this.auditRepo.findOneByOrFail({
                id: auditId,
            });

            const visited = new Set<string>();
            const pages: AuditPageResult[] = [];

            await this.crawl(
                audit,
                startUrl,
                startUrl,
                0,
                visited,
                pages,
            );

            const summary: any = {
                missing_titles: pages.filter((p) =>
                    p.issues.includes('TITLE_MISSING'),
                ).length,

                multiple_h1: pages.filter((p) =>
                    p.issues.includes('MULTIPLE_H1'),
                ).length,

                noindex_pages: pages.filter((p) =>
                    p.issues.includes('NOINDEX'),
                ).length,

                non_200_pages: pages.filter((p) =>
                    p.issues.includes('NON_200_STATUS'),
                ).length,
            };

            await this.auditRepo.update(auditId, {
                status: 'COMPLETED',
                summary,
            });
        } catch (error) {
            console.error('Crawler failed:', error);

            await this.auditRepo.update(auditId, {
                status: 'FAILED',
            });
        }
    }

    private normalizeUrl(url: string): string {
        const parsed = new URL(url);

        parsed.hash = '';

        if (
            parsed.pathname.length > 1 &&
            parsed.pathname.endsWith('/')
        ) {
            parsed.pathname = parsed.pathname.slice(0, -1);
        }

        return parsed.toString();
    }

    private async crawl(
        audit: AuditEntity,
        rootUrl: string,
        currentUrl: string,
        depth: number,
        visited: Set<string>,
        pages: AuditPageResult[],
    ) {
        if (depth > 3) return;

        currentUrl = this.normalizeUrl(currentUrl);

        if (visited.has(currentUrl)) return;

        visited.add(currentUrl);

        let response: Response;

        try {
            response = await fetch(currentUrl, {
                redirect: 'follow',
            });
        } catch (error) {
            pages.push({
                url: currentUrl,
                issues: ['FETCH_FAILED'],
            });

            return;
        }

        const contentType =
            response.headers.get('content-type') || '';

        if (!contentType.includes('text/html')) {
            return;
        }

        const html = await response.text();

        const pageSizeKb =
            Buffer.byteLength(html, 'utf8') / 1024;

        const $ = load(html);

        const title = $('title').first().text().trim();

        const metaDescription =
            $('meta[name="description"]').attr('content') || '';

        const h1Count = $('h1').length;

        const canonical =
            $('link[rel="canonical"]').attr('href');

        const robots =
            $('meta[name="robots"]').attr('content') || '';

        const issues: string[] = [];

        if (!title)
            issues.push('TITLE_MISSING');

        if (title.length > 0 && title.length < 30)
            issues.push('TITLE_TOO_SHORT');

        if (title.length > 65)
            issues.push('TITLE_TOO_LONG');

        if (!metaDescription)
            issues.push('META_DESCRIPTION_MISSING');

        if (
            metaDescription &&
            metaDescription.length < 70
        ) {
            issues.push('META_DESCRIPTION_TOO_SHORT');
        }

        if (metaDescription.length > 160) {
            issues.push('META_DESCRIPTION_TOO_LONG');
        }

        if (h1Count === 0)
            issues.push('H1_MISSING');

        if (h1Count > 1)
            issues.push('MULTIPLE_H1');

        if (!canonical)
            issues.push('CANONICAL_MISSING');

        if (
            robots.toLowerCase().includes('noindex')
        ) {
            issues.push('NOINDEX');
        }

        if (response.status !== 200) {
            issues.push('NON_200_STATUS');
        }

        if (pageSizeKb > 2048) {
            issues.push('PAGE_SIZE_OVER_2MB');
        }

        const internalLinks = $('a')
            .map((_, el) => $(el).attr('href'))
            .get()
            .filter(Boolean);

        await this.pageRepo.save(
            this.pageRepo.create({
                audit,
                url: currentUrl,
                status_code: response.status,
                issues,
                title_length: title.length,
                meta_description_length:
                    metaDescription.length,
                h1_count: h1Count,
                page_size_kb: Math.round(pageSizeKb),
                internal_link_count:
                    internalLinks.length,
            }),
        );

        pages.push({
            url: currentUrl,
            issues,
        });

        const rootHost =
            new URL(rootUrl).hostname;

        await Promise.all(
            internalLinks.map(async (href) => {
                try {
                    const nextUrl = new URL(
                        href,
                        currentUrl,
                    ).toString();

                    const nextHost =
                        new URL(nextUrl).hostname;

                    if (nextHost !== rootHost) {
                        return;
                    }

                    await this.crawl(
                        audit,
                        rootUrl,
                        nextUrl,
                        depth + 1,
                        visited,
                        pages,
                    );
                } catch {
                    return;
                }
            }),
        );
    }
}