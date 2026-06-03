import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { IRefundRepository } from '../../domain/repositories/refund.repository';
import { RefundEntity } from '../../domain/entities/refund.entity';
import { RefundMapper } from '../mappers/refund.mapper';

@Injectable()
export class PrismaRefundRepository implements IRefundRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(refund: RefundEntity): Promise<void> {
    const data = RefundMapper.toPersistence(refund);

    await this.prisma.refund.upsert({
      where: { id: data.id },
      update: {
        status: data.status,
        rejectionReason: data.rejectionReason,
        paymentReference: data.paymentReference,
      },
      create: {
        id: data.id,
        bookingId: data.bookingId,
        status: data.status,
        rejectionReason: data.rejectionReason,
        paymentReference: data.paymentReference,
      },
    });
  }

  async findById(id: string): Promise<RefundEntity | null> {
    const record = await this.prisma.refund.findUnique({
      where: { id },
    });

    if (!record) return null;

    return RefundMapper.toDomain(record);
  }

  async findByBookingId(bookingId: string): Promise<RefundEntity | null> {
    const record = await this.prisma.refund.findUnique({
      where: { bookingId },
    });

    if (!record) return null;

    return RefundMapper.toDomain(record);
  }
}
