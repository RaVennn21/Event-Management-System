import { Injectable, Inject, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CommandBus } from '@nestjs/cqrs';
import { I_BOOKING_REPOSITORY } from '../interfaces/booking.repository.interface';
import type { IBookingRepository } from '../interfaces/booking.repository.interface';
import { ExpireBookingCommand } from '../commands/expire-booking.command';

@Injectable()
export class BookingExpiryCron {
  private readonly logger = new Logger(BookingExpiryCron.name);

  constructor(
    @Inject(I_BOOKING_REPOSITORY)
    private readonly bookingRepository: IBookingRepository,
    private readonly commandBus: CommandBus,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleBookingExpiry() {
    this.logger.debug('Running booking expiry cron job...');
    const currentTime = new Date();
    
    try {
      const expiredBookings = await this.bookingRepository.findExpiredPendingBookings(currentTime);
      
      if (expiredBookings.length > 0) {
        this.logger.log(`Found ${expiredBookings.length} expired bookings to process.`);
        
        for (const booking of expiredBookings) {
          try {
            await this.commandBus.execute(new ExpireBookingCommand(booking.id));
            this.logger.log(`Successfully expired booking ${booking.id}`);
          } catch (error) {
            this.logger.error(`Failed to expire booking ${booking.id}`, error.stack);
          }
        }
      }
    } catch (error) {
      this.logger.error('Error fetching expired bookings', error.stack);
    }
  }
}
