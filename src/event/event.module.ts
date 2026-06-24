import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { EventController } from './event.controller';
import { EventService } from './event.service';
import { I_EVENT_REPOSITORY } from './domain/repositories/event.repository.interface';
import { EVENT_QUERY_REPOSITORY } from './application/interfaces/event-query.repository.interface';
import { PrismaEventRepository } from './infrastructure/repositories/prisma-event.repository';
import { PrismaEventQueryRepository } from './infrastructure/repositories/prisma-event-query.repository';
import { GetAvailableEventsHandler } from './application/queries/get-available-events.handler';
import { GetEventDetailsHandler } from './application/queries/get-event-details.handler';

import { CreateEventCommandHandler } from './application/commands/create-event.handler';
import { PublishEventCommandHandler } from './application/commands/publish-event.handler';
import { CancelEventCommandHandler } from './application/commands/cancel-event.handler';

const QueryHandlers = [GetAvailableEventsHandler, GetEventDetailsHandler];
const CommandHandlers = [CreateEventCommandHandler, PublishEventCommandHandler, CancelEventCommandHandler];

@Module({
  imports: [CqrsModule],
  controllers: [EventController],
  providers: [
    EventService,
    ...QueryHandlers,
    ...CommandHandlers,
    {
      provide: I_EVENT_REPOSITORY,
      useClass: PrismaEventRepository,
    },
    {
      provide: EVENT_QUERY_REPOSITORY,
      useClass: PrismaEventQueryRepository,
    },
  ],
  exports: [I_EVENT_REPOSITORY],
})
export class EventModule {}
