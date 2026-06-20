import { Controller, Post, Param, Body } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { CreateBookingCommand } from './application/commands/create-booking.command';
import { PayBookingCommand } from './application/commands/pay-booking.command';
import { CreateBookingRequestDto } from './presentation/dtos/create-booking.request.dto';
import { PayBookingRequestDto } from './presentation/dtos/pay-booking.request.dto';

@Controller('bookings')
export class BookingController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  async createBooking(@Body() payload: CreateBookingRequestDto) {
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
  async payBooking(@Param('id') id: string, @Body() payload: PayBookingRequestDto) {
    return this.commandBus.execute(
      new PayBookingCommand(
        id,
        payload.amount,
        payload.currency,
      ),
    );
  }
}
