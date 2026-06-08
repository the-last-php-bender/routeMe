import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentEntity } from './entities/payment.entity';

@Injectable()
export class PaymentsRepository {
  constructor(
    @InjectRepository(PaymentEntity)
    private readonly repo: Repository<PaymentEntity>,
  ) {}

  async findById(id: string): Promise<PaymentEntity | null> {
    return this.repo.findOne({
      where: { id },
      relations: { driver: true },
    });
  }

  async findByDriverId(
    driverId: string,
    page: number,
    limit: number,
  ): Promise<[PaymentEntity[], number]> {
    return this.repo.findAndCount({
      where: { driverId },
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
  }

  async createPayment(data: Partial<PaymentEntity>): Promise<PaymentEntity> {
    const payment = this.repo.create(data);
    return this.repo.save(payment);
  }

  async updatePayment(
    id: string,
    data: Partial<PaymentEntity>,
  ): Promise<PaymentEntity> {
    await this.repo.update(id, data);
    return this.repo.findOneOrFail({ where: { id } });
  }

  async getPaymentSummary(
    driverId: string,
  ): Promise<{ totalPaid: number; totalTransactions: number }> {
    const result = await this.repo
      .createQueryBuilder('payment')
      .select('COALESCE(SUM(payment.amount), 0)', 'totalPaid')
      .addSelect('COUNT(payment.id)', 'totalTransactions')
      .where('payment.driverId = :driverId', { driverId })
      .andWhere('payment.status = :status', { status: 'successful' })
      .getRawOne();

    return {
      totalPaid: parseFloat(result.totalPaid) || 0,
      totalTransactions: parseInt(result.totalTransactions, 10) || 0,
    };
  }
}
