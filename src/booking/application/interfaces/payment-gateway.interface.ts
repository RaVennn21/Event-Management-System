export const I_PAYMENT_GATEWAY = 'IPaymentGateway';

export interface IPaymentGateway {
  verifyPayment(amount: number, currency: string): Promise<boolean>;
}
