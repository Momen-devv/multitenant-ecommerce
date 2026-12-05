import type { INestApplication } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';
import { of } from 'rxjs';
import request from 'supertest';
import { TransformResponseInterceptor } from '@/common/interceptors/transform-response.interceptor';
import { NotificationStreamService } from '../services/notification-stream.service';
import { NotificationStreamController } from './notification-stream.controller';

jest.mock('../services/notification-stream.service', () => ({
  NotificationStreamService: class NotificationStreamService {},
}));

it('preserves named SSE events with the global response interceptor enabled', async () => {
  const module = await Test.createTestingModule({
    controllers: [NotificationStreamController],
    providers: [
      { provide: APP_INTERCEPTOR, useClass: TransformResponseInterceptor },
      {
        provide: NotificationStreamService,
        useValue: {
          open: () =>
            of(
              { type: 'inbox.changed', data: {} },
              { type: 'heartbeat', data: {} },
            ),
        },
      },
    ],
  }).compile();
  const app = module.createNestApplication<INestApplication<Server>>();
  try {
    await app.init();
    const response = await request(app.getHttpServer())
      .get('/notifications/stream')
      .expect(200)
      .expect('Content-Type', /text\/event-stream/);

    expect(response.text).toMatch(/event: inbox\.changed\nid: \d+\ndata: \{\}/);
    expect(response.text).toMatch(/event: heartbeat\nid: \d+\ndata: \{\}/);
  } finally {
    await app.close();
  }
});
