import { registerAs } from '@nestjs/config';

export const searchConfig = registerAs('search', () => ({
  host:
    process.env.MEILI_HOST ||
    `http://localhost:${process.env.MEILI_PORT || 7700}`,
  apiKey: process.env.MEILI_MASTER_KEY,
}));
