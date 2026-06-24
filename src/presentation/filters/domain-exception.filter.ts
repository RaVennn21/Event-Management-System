import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Catches every plain Error thrown by the Domain and Application layers and
 * maps it to the appropriate HTTP status code.
 *
 * NestJS HttpExceptions (e.g. from ValidationPipe) are detected and forwarded
 * unchanged so their structured response body is preserved.
 */
@Catch(Error)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: Error, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // ValidationPipe and other NestJS internals throw HttpException subclasses.
    // Forward them as-is so their status and body are not overwritten.
    if (exception instanceof HttpException) {
      response.status(exception.getStatus()).json(exception.getResponse());
      return;
    }

    const statusCode = this.resolveStatusCode(exception.message);

    response.status(statusCode).json({
      statusCode,
      message: exception.message,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }

  // ---------------------------------------------------------------------------
  // Keyword classification
  // ---------------------------------------------------------------------------

  private resolveStatusCode(message: string): number {
    const lower = message.toLowerCase();

    // 404 — resource lookup failures
    if (lower.includes('not found')) {
      return HttpStatus.NOT_FOUND;
    }

    // 400 — domain business-rule violations
    // Keywords derived from every throw new Error() in the domain/application layers.
    const badRequestKeywords = [
      'cannot',       // "A booking cannot be paid …", "Cannot disable …"
      'can only',     // "A booking can only be created …", "Refund can only be …"
      'only',         // "Only draft events can be published."
      'already',      // "already disabled", "already cancelled", "already been used"
      'quota',        // "ticket quota must be greater than zero", "exceeds quota"
      'capacity',     // "maximum event capacity", "Max Capacity must be greater than 0"
      'invalid',      // "Invalid refund status", "Invalid ticket status"
      'expired',      // payment deadline / refund deadline expired
      'must',         // "must be greater than zero", "must not exceed", "must be provided"
      'required',     // "payment reference is required"
      'period',       // "within the ticket sales period"
      'deadline',     // "payment deadline has passed"
      'does not match', // "Ticket does not match the event"
      'greater than', // "must be greater than zero"
      'less than',    // "cannot be less than zero"
      'cancelled',    // "Event has been cancelled" (ticket check-in guard)
    ];

    if (badRequestKeywords.some((keyword) => lower.includes(keyword))) {
      return HttpStatus.BAD_REQUEST;
    }

    // 500 — anything unrecognised (infrastructure errors, unexpected exceptions)
    return HttpStatus.INTERNAL_SERVER_ERROR;
  }
}
