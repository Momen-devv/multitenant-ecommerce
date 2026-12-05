import type { ArgumentsHost } from '@nestjs/common';
import type { LoggerService } from '@/infrastructure/logger/logger.service';
import { AllExceptionsFilter } from './http-exception.filter';

jest.mock('better-auth/api', () => ({
  isAPIError: (error: Error) => error.name === 'APIError',
}));

describe('AllExceptionsFilter', () => {
  const response = {
    status: jest.fn().mockReturnThis(),
    setHeader: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };
  const host = {
    switchToHttp: () => ({
      getRequest: () => ({
        method: 'POST',
        url: '/api/v1/users/phone/change/confirm',
      }),
      getResponse: () => response,
    }),
  } as unknown as ArgumentsHost;
  const logger = {
    warn: jest.fn(),
    error: jest.fn(),
  } as unknown as LoggerService;
  const filter = new AllExceptionsFilter(logger);

  it('preserves the status and error code for a rejected phone OTP', () => {
    const error = Object.assign(new Error('Invalid OTP'), {
      name: 'APIError',
      statusCode: 400,
      body: { code: 'INVALID_OTP' },
    });
    filter.catch(error, host);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        code: 'INVALID_OTP',
        message: 'Invalid OTP',
      }),
    );
  });
});
