import { writeFile } from 'node:fs/promises';
import { loadEnvFile } from 'node:process';
import openapiTS, { astToString } from 'openapi-typescript';

try {
  loadEnvFile(new URL('../../.env', import.meta.url));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const { API_ORIGIN, SWAGGER_USERNAME, SWAGGER_PASSWORD } = process.env;
if (!SWAGGER_USERNAME || !SWAGGER_PASSWORD) {
  throw new Error(
    'Set SWAGGER_USERNAME and SWAGGER_PASSWORD to read the API schema.',
  );
}

const url = new URL('/api-json', API_ORIGIN ?? 'http://localhost:3000');
const credentials = Buffer.from(
  `${SWAGGER_USERNAME}:${SWAGGER_PASSWORD}`,
).toString('base64');
const response = await fetch(url, {
  headers: { Authorization: `Basic ${credentials}` },
  redirect: 'error',
});
if (!response.ok) {
  throw new Error(
    `Could not read the Swagger schema (HTTP ${response.status}).`,
  );
}

const schema = await response.json();
const types = await openapiTS(schema, { alphabetize: true });
await writeFile(
  new URL('../src/lib/api/schema.ts', import.meta.url),
  astToString(types),
);
