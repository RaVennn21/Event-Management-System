import { Controller, Post, Param, Body } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { CreateBookingCommand } from './application/commands/create-booking.command';
import { PayBookingCommand } from './application/commands/pay-booking.command';

@Controller('bookings')
export class BookingController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  async createBooking(@Body() payload: any) {
    return this.commandBus.execute(
      new CreateBookingCommand(
        payload.eventId,
        payload.ticketCategoryId,
        payload.customerId,
        payload.quantity,
      ),
    );
  }

  @Post(':id/pay')
  async payBooking(@Param('id') id: string, @Body() payload: any) {
    return this.commandBus.execute(
      new PayBookingCommand(
        id,
        payload.amount,
        payload.currency,
      ),
    );
  }
}
