import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';
import { RouteEntity } from '../../routes/entities/route.entity';

@Entity('drivers')
@Index('idx_driver_user_id', ['userId'])
export class DriverEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  @Index()
  userId: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Column({ type: 'varchar', unique: true })
  driverId: string;

  @Column({ type: 'varchar' })
  fullName: string;

  @Column({ type: 'varchar' })
  phoneNumber: string;

  @Column({ type: 'varchar', unique: true })
  licenseNumber: string;

  @Column({ type: 'varchar', unique: true })
  tricycleRegNumber: string;

  @Column({ type: 'varchar' })
  vehicleMake: string;

  @Column({ type: 'varchar' })
  vehicleModel: string;

  @Column({ type: 'varchar', nullable: true })
  vehicleImageUrl: string | null;

  @Column({ type: 'varchar', nullable: true })
  profileImageUrl: string | null;

  @Column({ type: 'uuid' })
  @Index()
  operationalAxisId: string;

  @ManyToOne(() => RouteEntity, { lazy: true })
  @JoinColumn({ name: 'operationalAxisId' })
  operationalAxis: Promise<RouteEntity>;

  @Column({ type: 'boolean', default: false })
  isApproved: boolean;

  @Column({ type: 'date', nullable: true })
  validUntil: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
