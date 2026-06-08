import { ApiProperty } from '@nestjs/swagger';

class ReceiptDriverDto {
  @ApiProperty({ description: 'Driver full name', example: 'John Driver' })
  fullName: string;

  @ApiProperty({ description: 'Driver ID', example: 'RCT-01' })
  driverId: string;

  @ApiProperty({ description: 'Assigned axis', example: 'Main Gate to Old Arena' })
  assignedAxis: string;
}

export class ReceiptResponseDto {
  @ApiProperty({ description: 'Transaction reference', example: 'RCT-TXN-1700000000000-1234' })
  transactionRef: string;

  @ApiProperty({ description: 'Driver details' })
  driver: ReceiptDriverDto;

  @ApiProperty({ description: 'Payment amount', example: 500 })
  amount: number;

  @ApiProperty({ description: 'Payment method', example: 'bank_transfer' })
  paymentMethod: string;

  @ApiProperty({ description: 'Period paid for', example: 'Monday - Thursday' })
  paidFor: string;

  @ApiProperty({ description: 'Payment date' })
  date: Date;

  @ApiProperty({ description: 'Payment status', example: 'successful' })
  status: string;
}
