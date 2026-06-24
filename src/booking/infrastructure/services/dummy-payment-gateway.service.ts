import { Injectable, Logger } from '@nestjs/common';
import { IPaymentGateway } from '../../application/interfaces/payment-gateway.interface';

@Injectable()
export class DummyPaymentGateway implements IPaymentGateway {
  private readonly logger = new Logger(DummyPaymentGateway.name);

  async verifyPayment(amount: number, currency: string): Promise<boolean> {
    this.logger.log(`Verifying payment of ${amount} ${currency}...`);
    // Dummy implementation: always return true
    return true;
  }
}
