import { Booking } from './booking.aggregate-root';
import { BookingStatusEnum } from '../value-objects/booking-status.value-object';
import { TicketReserved } from '../events/ticket-reserved.domain-event';
import { BookingPaid } from '../events/booking-paid.domain-event';
import { BookingExpired } from '../events/booking-expired.domain-event';
import { Money } from '../../../event/domain/value-objects/money.value-object';

describe('Booking Aggregate Root', () => {
  const validEventId = 'event-123';
  const validCategoryId = 'category-123';
  const validCustomerId = 'customer-123';
  const validQuantity = 2;
  const unitPrice = Money.create(100, 'USD');
  const serviceFee = Money.create(10, 'USD');

  // Creating a deadline 15 minutes from now for initial creation
  const getValidDeadline = () => new Date(Date.now() + 15 * 60000); 

  it('should successfully create a new pending Booking and emit TicketReserved', () => {
    const deadline = getValidDeadline();
    const booking = Booking.create(
      validEventId,
      validCategoryId,
      validCustomerId,
      validQuantity,
      deadline,
      unitPrice,
      serviceFee
    );

    expect(booking.id).toBeDefined();
    expect(booking.status.value).toBe(BookingStatusEnum.PENDING_PAYMENT);
    expect(booking.quantity).toBe(validQuantity);
    expect(booking.totalPrice.amount).toBe(210); // (100 * 2) + 10
    expect(booking.totalPrice.currency).toBe('USD');

    const domainEvents = booking.domainEvents;
    expect(domainEvents.length).toBe(1);
    expect(domainEvents[0]).toBeInstanceOf(TicketReserved);
  });

  it('should successfully pay a pending booking and emit BookingPaid', () => {
    const deadline = getValidDeadline();
    const booking = Booking.create(
      validEventId,
      validCategoryId,
      validCustomerId,
      validQuantity,
      deadline,
      unitPrice,
      serviceFee
    );
    booking.clearDomainEvents();

    const paymentAmount = Money.create(210, 'USD');
    const currentTime = new Date();

    booking.pay(paymentAmount, currentTime);

    expect(booking.status.value).toBe(BookingStatusEnum.PAID);
    expect(booking.tickets.length).toBe(validQuantity); // Tickets should be generated
    expect(booking.tickets[0].id).toBeDefined();
    expect(booking.tickets[0].code).toBeDefined();

    const domainEvents = booking.domainEvents;
    expect(domainEvents.length).toBe(1);
    expect(domainEvents[0]).toBeInstanceOf(BookingPaid);
  });

  it('should throw an error if payment amount is incorrect', () => {
    const deadline = getValidDeadline();
    const booking = Booking.create(
      validEventId,
      validCategoryId,
      validCustomerId,
      validQuantity,
      deadline,
      unitPrice,
      serviceFee
    );

    const incorrectPaymentAmount = Money.create(200, 'USD'); // Expected 210
    const currentTime = new Date();

    expect(() => {
      booking.pay(incorrectPaymentAmount, currentTime);
    }).toThrow('The payment amount must be equal to the total booking price.');
  });

  it('should throw an error if paying an expired booking', () => {
    const deadline = new Date(Date.now() - 1000); // Deadline was 1 second ago
    const booking = Booking.create(
      validEventId,
      validCategoryId,
      validCustomerId,
      validQuantity,
      deadline,
      unitPrice,
      serviceFee
    );

    const paymentAmount = Money.create(210, 'USD');
    const currentTime = new Date();

    expect(() => {
      booking.pay(paymentAmount, currentTime);
    }).toThrow('A booking cannot be paid if the payment deadline has passed.');
  });

  it('should successfully expire a booking if past deadline and emit BookingExpired', () => {
    const deadline = new Date(Date.now() - 1000); // Past deadline
    const booking = Booking.create(
      validEventId,
      validCategoryId,
      validCustomerId,
      validQuantity,
      deadline,
      unitPrice,
      serviceFee
    );
    booking.clearDomainEvents();

    const currentTime = new Date();
    booking.expire(currentTime);

    expect(booking.status.value).toBe(BookingStatusEnum.EXPIRED);
    
    const domainEvents = booking.domainEvents;
    expect(domainEvents.length).toBe(1);
    expect(domainEvents[0]).toBeInstanceOf(BookingExpired);
  });
});
