import { Refund as PrismaRefund } from '../../../../generated/prisma/client';
import { RefundEntity } from '../../domain/entities/refund.entity';
import { RefundStatus } from '../../domain/value-objects/refund-status.value-object';

export class RefundMapper {
  public static toDomain(prismaRefund: PrismaRefund): RefundEntity {
    return RefundEntity.reconstitute({
      id: prismaRefund.id,
      bookingId: prismaRefund.bookingId,
      status: RefundStatus.reconstitute(prismaRefund.status),
      rejectionReason: prismaRefund.rejectionReason ?? undefined,
      paymentReference: prismaRefund.paymentReference ?? undefined,
    });
  }

  public static toPersistence(refund: RefundEntity) {
    return {
      id: refund.id,
      bookingId: refund.bookingId,
      status: refund.status.value,
      rejectionReason: refund.rejectionReason ?? null,
      paymentReference: refund.paymentReference ?? null,
    };
  }
}
