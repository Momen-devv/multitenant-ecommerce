import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { randomUUID } from 'crypto';
import { isAPIError } from 'better-auth/api';
import { LoggerService } from '@/infrastructure/logger/logger.service';
import { Environment } from '../enums';
import { getCorrelationId } from '../context/request-context';

interface ErrorResponse {
  statusCode: number;
  error: string;
  timestamp: string;
  path: string;
  correlationId: string;
  message: string | string[];
  code?: string;
  details?: Record<string, unknown>;
  stack?: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: LoggerService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const correlationId = getCorrelationId() ?? randomUUID();

    // Server-side Better Auth calls throw their HTTP errors instead of returning a response.
    const httpException =
      isAPIError(exception) &&
      exception.statusCode >= 400 &&
      exception.statusCode < 500
        ? new HttpException(
            { message: exception.message, code: exception.body?.code },
            exception.statusCode,
            { cause: exception },
          )
        : exception;
    const status = this.getStatus(httpException);

    const errorResponse: ErrorResponse = {
      statusCode: status,
      error: this.getErrorName(status),
      timestamp: new Date().toISOString(),
      path: request.url,
      correlationId,
      message: this.extractMessage(httpException),
      ...this.extractCodeAndDetails(httpException),
      ...(process.env.NODE_ENV === Environment.Development && {
        stack: exception instanceof Error ? exception.stack : undefined,
      }),
    };

    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.url} - ${status}`,
        errorResponse.stack,
        AllExceptionsFilter.name,
      );
    } else {
      this.logger.warn(
        `${request.method} ${request.url} - ${status}`,
        AllExceptionsFilter.name,
      );
    }

    response
      .status(status)
      .setHeader('X-Correlation-Id', correlationId)
      .json(errorResponse);
  }

  private extractCodeAndDetails(exception: unknown): {
    code?: string;
    details?: Record<string, unknown>;
  } {
    if (!(exception instanceof HttpException)) return {};
    const response = exception.getResponse();
    if (typeof response !== 'object' || response === null) return {};

    const result: { code?: string; details?: Record<string, unknown> } = {};
    if ('code' in response && typeof response.code === 'string') {
      result.code = response.code;
    } else if (
      'message' in response &&
      Array.isArray(response.message) &&
      exception.getStatus() === 400
    ) {
      // ValidationPipe serializes constraint failures as a message array.
      // Keep its detailed messages while giving clients one stable code.
      result.code = 'INVALID_INPUT';
    }
    if (
      'details' in response &&
      typeof response.details === 'object' &&
      response.details
    ) {
      result.details = response.details as Record<string, unknown>;
    }
    return result;
  }

  private getErrorName(status: number): string {
    return HttpStatus[status] ?? 'Error';
  }

  private getStatus(exception: unknown): number {
    if (exception instanceof HttpException) return exception.getStatus();
    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private extractMessage(exception: unknown): string | string[] {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();

      if (typeof response === 'string') {
        return response;
      }

      if (typeof response === 'object' && response !== null) {
        if ('message' in response) {
          return response.message as string | string[];
        }
      }
    }

    if (exception instanceof Error) {
      return exception.message;
    }

    return 'Internal server error';
  }
}
