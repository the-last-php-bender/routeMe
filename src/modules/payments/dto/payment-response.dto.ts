import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PaymentResponseDto {
  @ApiProperty({ description: 'Payment UUID', example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ description: 'Driver UUID', example: '123e4567-e89b-12d3-a456-426614174000' })
  driverId: string;

  @ApiProperty({ description: 'Payment amount', example: 500 })
  amount: number;

  @ApiProperty({ description: 'Payment method', example: 'bank_transfer' })
  paymentMethod: string;

  @ApiProperty({ description: 'Payment status', example: 'successful' })
  status: string;

  @ApiProperty({ description: 'Period paid for', example: 'Monday - Thursday' })
  paidFor: string;

  @ApiProperty({ description: 'Transaction reference', example: 'RCT-TXN-1700000000000-1234' })
  transactionRef: string;

  @ApiPropertyOptional({ description: 'Payment date', nullable: true })
  paidAt: Date | null;

  @ApiProperty({ description: 'Creation date' })
  createdAt: Date;
}
