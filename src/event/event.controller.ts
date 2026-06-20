import { Controller, Post, Get, Param, Body, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateEventCommand } from './application/commands/create-event.command';
import { PublishEventCommand } from './application/commands/publish-event.command';
import { CancelEventCommand } from './application/commands/cancel-event.command';
import { GetAvailableEventsQuery } from './application/queries/get-available-events.query';
import { GetEventDetailsQuery } from './application/queries/get-event-details.query';

@Controller('events')
export class EventController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  async createEvent(@Body() payload: any) {
    return this.commandBus.execute(new CreateEventCommand(payload));
  }

  @Post(':id/publish')
  async publishEvent(@Param('id') id: string) {
    return this.commandBus.execute(new PublishEventCommand(id));
  }

  @Post(':id/cancel')
  async cancelEvent(@Param('id') id: string) {
    return this.commandBus.execute(new CancelEventCommand(id));
  }

  @Get()
  async getAvailableEvents(
    @Query('date') date?: string,
    @Query('location') location?: string,
  ) {
    const parsedDate = date ? new Date(date) : undefined;
    return this.queryBus.execute(new GetAvailableEventsQuery(parsedDate, location));
  }

  @Get(':id')
  async getEventDetails(@Param('id') id: string) {
    return this.queryBus.execute(new GetEventDetailsQuery(id));
  }
}
