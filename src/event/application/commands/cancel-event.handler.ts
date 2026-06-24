import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CancelEventCommand } from './cancel-event.command';

@CommandHandler(CancelEventCommand)
export class CancelEventCommandHandler implements ICommandHandler<CancelEventCommand> {
  async execute(command: CancelEventCommand): Promise<void> {
    // Implementation pending
  }
}
