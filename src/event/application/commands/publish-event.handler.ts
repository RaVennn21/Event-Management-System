import { CommandHandler, ICommandHandler, EventPublisher } from '@nestjs/cqrs';
import { Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { PublishEventCommand } from './publish-event.command';
import { I_EVENT_REPOSITORY } from '../../domain/repositories/event.repository.interface';
import type { IEventRepository } from '../../domain/repositories/event.repository.interface';

@CommandHandler(PublishEventCommand)
export class PublishEventCommandHandler implements ICommandHandler<PublishEventCommand> {
  constructor(
    @Inject(I_EVENT_REPOSITORY)
    private readonly eventRepository: IEventRepository,
    private readonly publisher: EventPublisher,
  ) {}

  async execute(command: PublishEventCommand): Promise<void> {
    let event = await this.eventRepository.findById(command.id);
    if (!event) {
      throw new NotFoundException(`Event with ID ${command.id} not found`);
    }

    event = this.publisher.mergeObjectContext(event);

    try {
      event.publishEvent();
      await this.eventRepository.save(event);
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }

    event.commit();
  }
}
