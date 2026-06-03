import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import {
  BookingDetails,
  IBookingValidationService,
} from '../../application/services/booking-validation.service.interface';

@Injectable()
export class BookingValidationService implements IBookingValidationService {
  constructor(private readonly prisma: PrismaService) {}

  async getBookingDetails(bookingId: string): Promise<BookingDetails> {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        event: true,
        tickets: true,
      },
    });

    if (!booking) {
      throw new Error(`Booking with ID ${bookingId} not found`);
    }

    const isPaid = booking.status === 'Paid';
    const isEventCancelled = booking.event.status === 'Cancelled';
    const hasCheckedInTickets = booking.tickets.some(
      (ticket) => ticket.status === 'CheckedIn',
    );
    const eventDate = booking.event.startDate;

    return {
      bookingId: booking.id,
      isPaid,
      isEventCancelled,
      hasCheckedInTickets,
      eventDate,
    };
  }
}
