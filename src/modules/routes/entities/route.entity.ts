import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

@Entity('routes')
export class RouteEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar' })
  from: string;

  @Column({ type: 'varchar' })
  to: string;

  @Column({ type: 'integer' })
  etaMinutes: number;

  @Column({ type: 'boolean', default: true })
  isPrimary: boolean;

  @Column({ type: 'uuid', nullable: true })
  alternativeRouteId: string | null;

  @ManyToOne(() => RouteEntity, { nullable: true, lazy: true })
  @JoinColumn({ name: 'alternativeRouteId' })
  alternativeRoute: Promise<RouteEntity> | null;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
