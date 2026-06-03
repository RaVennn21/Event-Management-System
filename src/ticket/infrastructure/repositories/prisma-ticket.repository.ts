import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { ITicketRepository } from '../../domain/repositories/ticket.repository.interface';
import { TicketEntity } from '../../domain/entities/ticket.entity';
import { TicketMapper } from '../mappers/ticket.mapper';

@Injectable()
export class PrismaTicketRepository implements ITicketRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByCode(ticketCode: string): Promise<TicketEntity | null> {
    const record = await this.prisma.ticket.findUnique({
      where: { ticketCode },
      include: { booking: true },
    });

    if (!record) return null;

    return TicketMapper.toDomain(record);
  }

  async findByBookingId(bookingId: string): Promise<TicketEntity[]> {
    const records = await this.prisma.ticket.findMany({
      where: { bookingId },
      include: { booking: true },
    });

    return records.map(record => TicketMapper.toDomain(record));
  }

  async save(ticket: TicketEntity): Promise<void> {
    const data = TicketMapper.toPersistence(ticket);

    await this.prisma.ticket.update({
      where: { ticketCode: data.ticketCode },
      data: {
        status: data.status,
      },
    });
  }
}
