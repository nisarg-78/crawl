import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { AuditEntity } from './audit.entity';

@Entity('audit_pages')
export class AuditPageEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(
    () => AuditEntity,
    (audit) => audit.pages,
  )
  @JoinColumn({
    name: 'audit_id',
  })
  audit!: AuditEntity;

  @Column({
    length: 2048,
  })
  url!: string;

  @Column()
  status_code!: number;

  @Column({
    type: 'json',
  })
  issues!: string[];

  @Column()
  title_length!: number;

  @Column()
  meta_description_length!: number;

  @Column()
  h1_count!: number;

  @Column()
  page_size_kb!: number;

  @Column()
  internal_link_count!: number;
}