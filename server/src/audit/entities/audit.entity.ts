import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

import { AuditPageEntity } from './audit-page.entity';

@Entity('audits')
export class AuditEntity {
  @PrimaryColumn()
  id!: string;

  @Column({
    length: 2048,
  })
  url!: string;

  @Column()
  status!: string;

  @Column({
    type: 'json',
    nullable: true,
  })
  summary: any;

  @Column({
    nullable: true,
    type: 'text',
  })
  error_message!: string;

  @OneToMany(
    () => AuditPageEntity,
    (page) => page.audit,
  )
  pages!: AuditPageEntity[];
}