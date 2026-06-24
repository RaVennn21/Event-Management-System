import { Controller, Post, Param, Body, UseGuards, Req } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { CreateBookingCommand } from './application/commands/create-booking.command';
import { PayBookingCommand } from './application/commands/pay-booking.command';
import { CreateBookingRequestDto } from './presentation/dtos/create-booking.request.dto';
import { PayBookingRequestDto } from './presentation/dtos/pay-booking.request.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('bookings')
export class BookingController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Customer')
  async createBooking(@Body() dto: CreateBookingRequestDto, @Req() req: any) {
    return this.commandBus.execute(
      new CreateBookingCommand(
        dto.eventId,
        dto.ticketCategoryId,
        dto.quantity,
        req.user.id,
      ),
    );
  }

  @Post(':id/pay')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Customer')
  async payBooking(@Param('id') id: string, @Body() dto: PayBookingRequestDto) {
    return this.commandBus.execute(
      new PayBookingCommand(id, dto.amount, dto.currency),
    );
  }
}
