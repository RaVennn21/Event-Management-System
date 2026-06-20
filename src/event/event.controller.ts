import { Controller, Post, Get, Param, Body, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateEventCommand } from './application/commands/create-event.command';
import { PublishEventCommand } from './application/commands/publish-event.command';
import { CancelEventCommand } from './application/commands/cancel-event.command';
import { GetAvailableEventsQuery } from './application/queries/get-available-events.query';
import { GetEventDetailsQuery } from './application/queries/get-event-details.query';
import { CreateEventRequestDto } from './presentation/dtos/create-event.request.dto';
import { GetAvailableEventsRequestDto } from './presentation/dtos/get-available-events.request.dto';

@Controller('events')
export class EventController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  async createEvent(@Body() dto: CreateEventRequestDto) {
    return this.commandBus.execute(
      new CreateEventCommand(
        dto.name,
        dto.description,
        dto.startDate,
        dto.endDate,
        dto.location,
        dto.maximumCapacity,
      ),
    );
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
  async getAvailableEvents(@Query() dto: GetAvailableEventsRequestDto) {
    return this.queryBus.execute(
      new GetAvailableEventsQuery(dto.date, dto.location),
    );
  }

  @Get(':id')
  async getEventDetails(@Param('id') id: string) {
    return this.queryBus.execute(new GetEventDetailsQuery(id));
  }
}
