import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { RefundService } from './refund.service';
import { RefundController } from './refund.controller';

import { RequestRefundHandler } from './application/commands/request-refund.handler';
import { ApproveRefundHandler } from './application/commands/approve-refund.handler';
import { RejectRefundHandler } from './application/commands/reject-refund.handler';
import { MarkRefundPaidOutHandler } from './application/commands/mark-refund-paid-out.handler';

import { PrismaRefundRepository } from './infrastructure/repositories/prisma-refund.repository';
import { BookingValidationService } from './infrastructure/services/booking-validation.service';
import { MockBankTransferService } from './infrastructure/services/mock-bank-transfer.service';

const CommandHandlers = [
  RequestRefundHandler,
  ApproveRefundHandler,
  RejectRefundHandler,
  MarkRefundPaidOutHandler,
];

@Module({
  imports: [CqrsModule],
  controllers: [RefundController],
  providers: [
    RefundService,
    ...CommandHandlers,
    {
      provide: 'IRefundRepository',
      useClass: PrismaRefundRepository,
    },
    {
      provide: 'IBookingValidationService',
      useClass: BookingValidationService,
    },
    {
      provide: 'IRefundPaymentService',
      useClass: MockBankTransferService,
    },
  ],
})
export class RefundModule {}
