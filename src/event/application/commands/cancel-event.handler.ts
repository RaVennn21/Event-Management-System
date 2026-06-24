import { CommandHandler, ICommandHandler, EventPublisher } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { CancelEventCommand } from './cancel-event.command';
import { I_EVENT_REPOSITORY } from '../../domain/repositories/event.repository.interface';
import type { IEventRepository } from '../../domain/repositories/event.repository.interface';

@CommandHandler(CancelEventCommand)
export class CancelEventCommandHandler implements ICommandHandler<CancelEventCommand> {
  constructor(
    @Inject(I_EVENT_REPOSITORY)
    private readonly eventRepository: IEventRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: CancelEventCommand): Promise<void> {
    let event = await this.eventRepository.findById(command.id);
    if (!event) {
      throw new NotFoundException(`Event with ID ${command.id} not found`);
    }

    event = this.publisher.mergeObjectContext(event);

    event.cancel();

    await this.eventRepository.save(event);
    event.commit();
  }
}
