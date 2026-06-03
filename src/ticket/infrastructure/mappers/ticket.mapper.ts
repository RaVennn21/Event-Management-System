import { Ticket as PrismaTicket, Booking as PrismaBooking } from '../../../../generated/prisma/client';
import { TicketEntity } from '../../domain/entities/ticket.entity';
import { TicketCode } from '../../domain/value-objects/ticket-code.value-object';
import { TicketStatus } from '../../domain/value-objects/ticket-status.value-object';

type PrismaTicketWithBooking = PrismaTicket & {
  booking: PrismaBooking;
};

export class TicketMapper {
  public static toDomain(prismaTicket: PrismaTicketWithBooking): TicketEntity {
    return TicketEntity.reconstitute({
      ticketCode: TicketCode.create(prismaTicket.ticketCode),
      eventId: prismaTicket.booking.eventId,
      bookingId: prismaTicket.bookingId,
      status: TicketStatus.reconstitute(prismaTicket.status),
    });
  }

  public static toPersistence(ticket: TicketEntity) {
    return {
      ticketCode: ticket.ticketCode,
      bookingId: ticket.bookingId,
      status: ticket.status.value,
    };
  }
}
