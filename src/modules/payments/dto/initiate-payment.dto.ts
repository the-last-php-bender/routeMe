import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNumber, IsEnum, IsString, IsNotEmpty, Min } from 'class-validator';

export class InitiatePaymentDto {
  @ApiProperty({ description: 'Driver UUID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  driverId: string;

  @ApiProperty({ description: 'Payment amount', example: 500 })
  @IsNumber()
  @Min(500)
  amount: number;

  @ApiProperty({ description: 'Payment method', example: 'bank_transfer', enum: ['bank_transfer', 'debit_card', 'wallet'] })
  @IsEnum(['bank_transfer', 'debit_card', 'wallet'])
  paymentMethod: 'bank_transfer' | 'debit_card' | 'wallet';

  @ApiProperty({ description: 'Period paid for', example: 'Monday - Thursday' })
  @IsString()
  @IsNotEmpty()
  paidFor: string;
}
