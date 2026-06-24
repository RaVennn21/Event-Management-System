import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PublishEventCommand } from './publish-event.command';

@CommandHandler(PublishEventCommand)
export class PublishEventCommandHandler implements ICommandHandler<PublishEventCommand> {
  async execute(command: PublishEventCommand): Promise<void> {
    // Implementation pending
  }
}
