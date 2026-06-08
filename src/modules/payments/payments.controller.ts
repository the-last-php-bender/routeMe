import { Controller, Get, Post, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/constants/roles.enum';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { PaymentResponseDto } from './dto/payment-response.dto';
import { ReceiptResponseDto } from './dto/receipt-response.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PaginatedResponseDto } from '../../common/dto/paginated-response.dto';

@ApiTags('payments')
@ApiBearerAuth()
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('initiate')
  @Roles(Role.DRIVER)
  @ApiOperation({ summary: 'Initiate a payment' })
  @ApiResponse({ status: 201, type: PaymentResponseDto, description: 'Payment initiated' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Not Found - driver not found' })
  initiatePayment(
    @Body() dto: InitiatePaymentDto,
  ): Promise<PaymentResponseDto> {
    return this.paymentsService.initiatePayment(dto);
  }

  @Get('history/:driverId')
  @Roles(Role.DRIVER, Role.ADMIN)
  @ApiOperation({ summary: 'Get payment history for a driver' })
  @ApiResponse({ status: 200, description: 'Paginated payment history' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getPaymentHistory(
    @Param('driverId') driverId: string,
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResponseDto<PaymentResponseDto>> {
    return this.paymentsService.getPaymentHistory(driverId, pagination);
  }

  @Get('receipt/:paymentId')
  @Roles(Role.DRIVER, Role.ADMIN)
  @ApiOperation({ summary: 'Get payment receipt' })
  @ApiResponse({ status: 200, type: ReceiptResponseDto, description: 'Receipt details' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Not Found' })
  getReceipt(
    @Param('paymentId') paymentId: string,
  ): Promise<ReceiptResponseDto> {
    return this.paymentsService.getReceipt(paymentId);
  }

  @Get('summary/:driverId')
  @Roles(Role.DRIVER, Role.ADMIN)
  @ApiOperation({ summary: 'Get payment summary for a driver' })
  @ApiResponse({ status: 200, description: 'Payment summary' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getPaymentSummary(
    @Param('driverId') driverId: string,
  ): Promise<{
    weeklyCharge: number;
    dailyCharge: number;
    totalPaid: number;
    totalTransactions: number;
  }> {
    return this.paymentsService.getPaymentSummary(driverId);
  }
}
