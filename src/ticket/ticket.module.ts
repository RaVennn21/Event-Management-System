import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TicketController } from './ticket.controller';
import { TicketService } from './ticket.service';
import { CheckInTicketHandler } from './application/commands/check-in-ticket.handler';
import { ViewPurchasedTicketsHandler } from './application/queries/view-purchased-tickets.handler';
import { PrismaTicketRepository } from './infrastructure/repositories/prisma-ticket.repository';
import { EventModule } from '../event/event.module';

@Module({
  imports: [CqrsModule, EventModule],
  controllers: [TicketController],
  providers: [
    TicketService,
    CheckInTicketHandler,
    ViewPurchasedTicketsHandler,
    {
      provide: 'ITicketRepository',
      useClass: PrismaTicketRepository,
    },
  ],
})
export class TicketModule {}
