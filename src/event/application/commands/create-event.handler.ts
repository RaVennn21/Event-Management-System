import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CreateEventCommand } from './create-event.command';
import { Event } from '../../domain/entities/event.entity';
import { I_EVENT_REPOSITORY } from '../../domain/repositories/event.repository.interface';
import type { IEventRepository } from '../../domain/repositories/event.repository.interface';

@CommandHandler(CreateEventCommand)
export class CreateEventCommandHandler implements ICommandHandler<CreateEventCommand> {
  constructor(
    @Inject(I_EVENT_REPOSITORY)
    private readonly eventRepository: IEventRepository,
  ) {}

  async execute(command: CreateEventCommand): Promise<{ id: string }> {
    const event = Event.create(
      command.name,
      command.description,
      command.startDate,
      command.endDate,
      command.location,
      command.maximumCapacity,
    );

    await this.eventRepository.save(event);

    return { id: event.id };
  }
}
