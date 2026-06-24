import { CommandHandler, ICommandHandler, EventPublisher } from '@nestjs/cqrs';
import { Inject, BadRequestException } from '@nestjs/common';
import { PayBookingCommand } from './pay-booking.command';
import { I_BOOKING_REPOSITORY } from '../interfaces/booking.repository.interface';
import type { IBookingRepository } from '../interfaces/booking.repository.interface';
import { Money } from '../../../event/domain/value-objects/money.value-object';
import { I_PAYMENT_GATEWAY } from '../interfaces/payment-gateway.interface';
import type { IPaymentGateway } from '../interfaces/payment-gateway.interface';

@CommandHandler(PayBookingCommand)
export class PayBookingCommandHandler implements ICommandHandler<PayBookingCommand, void> {
  constructor(
    @Inject(I_BOOKING_REPOSITORY)
    private readonly bookingRepository: IBookingRepository,
    @Inject(I_PAYMENT_GATEWAY)
    private readonly paymentGateway: IPaymentGateway,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: PayBookingCommand): Promise<void> {
    const booking = await this.bookingRepository.findById(command.bookingId);
    if (!booking) {
      throw new Error('Booking not found.');
    }

    const isPaymentValid = await this.paymentGateway.verifyPayment(command.amount, command.currency);
    if (!isPaymentValid) {
      throw new BadRequestException('Payment processing failed');
    }

    const bookingModel = this.publisher.mergeObjectContext(booking);

    const paymentAmount = Money.create(command.amount, command.currency);
    const currentTime = new Date();

    bookingModel.pay(paymentAmount, currentTime);

    await this.bookingRepository.save(bookingModel);
    bookingModel.commit();
  }
}
