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
import { DriverEntity } from '../../drivers/entities/driver.entity';

@Entity('payments')
export class PaymentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  @Index()
  driverId: string;

  @ManyToOne(() => DriverEntity)
  @JoinColumn({ name: 'driverId' })
  driver: DriverEntity;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'enum', enum: ['bank_transfer', 'debit_card', 'wallet'] })
  paymentMethod: 'bank_transfer' | 'debit_card' | 'wallet';

  @Column({ type: 'enum', enum: ['pending', 'successful', 'failed'], default: 'pending' })
  status: 'pending' | 'successful' | 'failed';

  @Column({ type: 'varchar' })
  paidFor: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 3000 })
  weeklyCharge: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 500 })
  dailyCharge: number;

  @Column({ type: 'varchar', unique: true })
  transactionRef: string;

  @Column({ type: 'timestamp', nullable: true })
  paidAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
