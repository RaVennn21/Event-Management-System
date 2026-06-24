import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { CheckInTicketCommand } from './check-in-ticket.command';
import type { ITicketRepository } from '../../domain/repositories/ticket.repository.interface';
import { I_EVENT_REPOSITORY } from '../../../event/domain/repositories/event.repository.interface';
import type { IEventRepository } from '../../../event/domain/repositories/event.repository.interface';

@CommandHandler(CheckInTicketCommand)
export class CheckInTicketHandler implements ICommandHandler<CheckInTicketCommand> {
  constructor(
    @Inject('ITicketRepository')
    private readonly ticketRepository: ITicketRepository,
    @Inject(I_EVENT_REPOSITORY)
    private readonly eventRepository: IEventRepository,
  ) {}

  async execute(command: CheckInTicketCommand): Promise<void> {
    const { ticketCode, eventId } = command;

    const ticket = await this.ticketRepository.findByCode(ticketCode);
    if (!ticket) {
      throw new NotFoundException(`Ticket with code ${ticketCode} not found`);
    }

    const event = await this.eventRepository.findById(eventId);
    if (!event) {
      throw new NotFoundException(`Event with ID ${eventId} not found`);
    }

    const currentDate = new Date();
    ticket.checkIn(eventId, event.schedule.startDate, currentDate);

    await this.ticketRepository.save(ticket);
  }
}
