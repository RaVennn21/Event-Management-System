import { Injectable, Logger } from '@nestjs/common';
import { IRefundPaymentService } from '../../application/services/refund-payment.service.interface';

@Injectable()
export class MockBankTransferService implements IRefundPaymentService {
  private readonly logger = new Logger(MockBankTransferService.name);

  async processPayout(
    refundId: string,
    amount: number,
    bankDetails: any,
  ): Promise<string> {
    this.logger.log(
      `[MOCK] Processing payout for refund ${refundId}, amount: ${amount}`,
    );

    // Simulate a short processing delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Generate a mock payment reference
    const paymentReference = `MOCK-TXN-${Date.now()}-${refundId.substring(0, 8)}`;

    this.logger.log(
      `[MOCK] Payout successful. Reference: ${paymentReference}`,
    );

    return paymentReference;
  }
}
