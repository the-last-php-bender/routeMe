import {
  Injectable,
  Inject,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DRIVERS_SERVICE_TOKEN } from '../../common/constants/injection-tokens';
import { IDriversService } from '../../common/interfaces/drivers-service.interface';
import { PaymentEntity } from './entities/payment.entity';
import { PaymentsRepository } from './payments.repository';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { PaymentResponseDto } from './dto/payment-response.dto';
import { ReceiptResponseDto } from './dto/receipt-response.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PaginatedResponseDto } from '../../common/dto/paginated-response.dto';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    @Inject(DRIVERS_SERVICE_TOKEN) private readonly driversService: IDriversService,
    private readonly paymentsRepository: PaymentsRepository,
    private readonly dataSource: DataSource,
  ) {}

  async initiatePayment(
    dto: InitiatePaymentDto,
  ): Promise<PaymentResponseDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const driver = await this.driversService.findByDriverId(dto.driverId);

      if (!driver) {
        throw new NotFoundException('Driver not found');
      }

      const transactionRef = `RCT-TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

      const payment = queryRunner.manager.create(PaymentEntity, {
        driverId: dto.driverId,
        amount: dto.amount,
        paymentMethod: dto.paymentMethod,
        paidFor: dto.paidFor,
        transactionRef,
        status: 'pending',
      });

      const savedPayment = await queryRunner.manager.save(
        PaymentEntity,
        payment,
      );

      savedPayment.status = 'successful';
      savedPayment.paidAt = new Date();
      await queryRunner.manager.save(PaymentEntity, savedPayment);

      await queryRunner.commitTransaction();

      return this.toPaymentResponseDto(savedPayment);
    } catch (error) {
      await queryRunner.rollbackTransaction();

      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('Error initiating payment', (error as Error).stack);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getPaymentHistory(
    driverId: string,
    pagination: PaginationDto,
  ): Promise<PaginatedResponseDto<PaymentResponseDto>> {
    try {
      const [payments, total] = await this.paymentsRepository.findByDriverId(
        driverId,
        pagination.page,
        pagination.limit,
      );

      const data = payments.map((payment) => this.toPaymentResponseDto(payment));

      return new PaginatedResponseDto<PaymentResponseDto>(
        data,
        total,
        pagination.page,
        pagination.limit,
      );
    } catch (error) {
      this.logger.error(
        `Error getting payment history for driver ${driverId}`,
        (error as Error).stack,
      );
      throw error;
    }
  }

  async getReceipt(paymentId: string): Promise<ReceiptResponseDto> {
    try {
      const payment = await this.paymentsRepository.findById(paymentId);

      if (!payment) {
        throw new NotFoundException('Payment not found');
      }

      const driver = await this.driversService.findByDriverId(payment.driverId);

      return {
        transactionRef: payment.transactionRef,
        driver: {
          fullName: driver.fullName,
          driverId: driver.driverId,
          assignedAxis: driver.operationalAxis
            ? `${driver.operationalAxis.from} to ${driver.operationalAxis.to}`
            : 'N/A',
        },
        amount: payment.amount,
        paymentMethod: payment.paymentMethod,
        paidFor: payment.paidFor,
        date: payment.paidAt ?? payment.createdAt,
        status: payment.status,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Error getting receipt for payment ${paymentId}`,
        (error as Error).stack,
      );
      throw error;
    }
  }

  async getPaymentSummary(
    driverId: string,
  ): Promise<{
    weeklyCharge: number;
    dailyCharge: number;
    totalPaid: number;
    totalTransactions: number;
  }> {
    try {
      const summary = await this.paymentsRepository.getPaymentSummary(driverId);

      return {
        weeklyCharge: 3000,
        dailyCharge: 500,
        totalPaid: summary.totalPaid,
        totalTransactions: summary.totalTransactions,
      };
    } catch (error) {
      this.logger.error(
        `Error getting payment summary for driver ${driverId}`,
        (error as Error).stack,
      );
      throw error;
    }
  }

  private toPaymentResponseDto(payment: PaymentEntity): PaymentResponseDto {
    return {
      id: payment.id,
      driverId: payment.driverId,
      amount: payment.amount,
      paymentMethod: payment.paymentMethod,
      status: payment.status,
      paidFor: payment.paidFor,
      transactionRef: payment.transactionRef,
      paidAt: payment.paidAt,
      createdAt: payment.createdAt,
    };
  }
}
