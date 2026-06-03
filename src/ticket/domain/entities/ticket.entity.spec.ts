import { TicketEntity } from './ticket.entity';
import { TicketCode } from '../value-objects/ticket-code.value-object';
import { TicketStatus, ValidStatuses } from '../value-objects/ticket-status.value-object';

describe('Ticket Aggregate Root (TicketEntity)', () => {
  const validEventId = 'event-123';
  const validBookingId = 'booking-123';
  
  const createValidTicket = () => {
    return TicketEntity.create({
      ticketCode: TicketCode.create('TKT12345'),
      eventId: validEventId,
      bookingId: validBookingId,
      status: TicketStatus.create(ValidStatuses.ACTIVE)
    });
  };

  it('should successfully create a new ticket entity', () => {
    const ticket = createValidTicket();
    
    expect(ticket.ticketCode).toBe('TKT12345');
    expect(ticket.eventId).toBe(validEventId);
    expect(ticket.bookingId).toBe(validBookingId);
    expect(ticket.status.is(ValidStatuses.ACTIVE)).toBe(true);
  });

  describe('checkIn', () => {
    it('should successfully check in a ticket and change status to CHECKED_IN', () => {
      const ticket = createValidTicket();
      
      ticket.checkIn(validEventId);
      
      expect(ticket.status.is(ValidStatuses.CHECKED_IN)).toBe(true);
    });

    it('should throw an error if the ticket is already checked in', () => {
      const ticket = createValidTicket();
      ticket.checkIn(validEventId); // First check-in
      
      expect(() => {
        ticket.checkIn(validEventId); // Second check-in
      }).toThrow('Ticket has already been used');
    });

    it('should throw an error if the ticket is cancelled', () => {
      const ticket = createValidTicket();
      ticket.cancel();
      
      expect(() => {
        ticket.checkIn(validEventId);
      }).toThrow('Event has been cancelled');
    });

    it('should throw an error if the ticket requires a refund', () => {
      const ticket = createValidTicket();
      ticket.requireRefund();
      
      expect(() => {
        ticket.checkIn(validEventId);
      }).toThrow('Ticket requires a refund and cannot be used');
    });

    it('should throw an error if checking into the wrong event', () => {
      const ticket = createValidTicket();
      
      expect(() => {
        ticket.checkIn('wrong-event-id');
      }).toThrow('Ticket does not match the event');
    });
  });

  describe('cancel', () => {
    it('should successfully cancel an active ticket', () => {
      const ticket = createValidTicket();
      
      ticket.cancel();
      
      expect(ticket.status.is(ValidStatuses.CANCELLED)).toBe(true);
    });

    it('should throw an error if trying to cancel a checked-in ticket', () => {
      const ticket = createValidTicket();
      ticket.checkIn(validEventId);
      
      expect(() => {
        ticket.cancel();
      }).toThrow('Cannot cancel a ticket that has already been checked in');
    });
  });

  describe('requireRefund', () => {
    it('should successfully flag an active ticket as requiring a refund', () => {
      const ticket = createValidTicket();
      
      ticket.requireRefund();
      
      expect(ticket.status.is(ValidStatuses.REFUND_REQUIRED)).toBe(true);
    });

    it('should throw an error if trying to flag a checked-in ticket for refund', () => {
      const ticket = createValidTicket();
      ticket.checkIn(validEventId);
      
      expect(() => {
        ticket.requireRefund();
      }).toThrow('Checked-in ticket cannot require refund');
    });
  });
});
