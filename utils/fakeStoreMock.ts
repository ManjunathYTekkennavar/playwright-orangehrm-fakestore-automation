import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'http';
import { AddressInfo } from 'net';

/**
 * Minimal in-process mock of the FakeStore API, used only in CI (gated by
 * FAKESTORE_USE_MOCK) so the API suite is deterministic and does not depend on
 * the public demo service, which intermittently throttles CI runner IPs.
 *
 * Responses mirror the real API closely enough to satisfy the schema, value,
 * and negative-case assertions in tests/api. Local runs still hit the real API.
 */

type Json = Record<string, unknown>;

const RANGES: Record<string, number> = { products: 20, users: 10, carts: 7 };

function product(id: number): Json {
  return {
    id,
    title: `Mock Product ${id}`,
    price: 19.99,
    description: 'Deterministic mock product for CI.',
    category: 'electronics',
    image: 'https://example.com/mock-product.png',
    rating: { rate: 4.5, count: 120 },
  };
}

function user(id: number): Json {
  return {
    id,
    email: `user${id}@example.com`,
    username: `user${id}`,
    password: 'mock-password',
    name: { firstname: 'Mock', lastname: `User${id}` },
    address: {
      geolocation: { lat: '10.0000', long: '20.0000' },
      city: 'Mock City',
      street: 'Mock Street',
      number: 100 + id,
      zipcode: '12345-6789',
    },
    phone: '1-555-000-0000',
    __v: 0,
  };
}

function cart(id: number): Json {
  return {
    id,
    userId: 1,
    date: '2020-03-02T00:00:00.000Z',
    products: [
      { productId: 1, quantity: 4 },
      { productId: 2, quantity: 1 },
    ],
    __v: 0,
  };
}

const BUILDERS: Record<string, (id: number) => Json> = { products: product, users: user, carts: cart };

function readBody(req: IncomingMessage): Promise<Json> {
  return new Promise(resolve => {
    const chunks: Buffer[] = [];
    req.on('data', chunk => chunks.push(chunk as Buffer));
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')) as Json);
      } catch {
        resolve({});
      }
    });
  });
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(payload);
}

function sendText(res: ServerResponse, status: number, body: string): void {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(body);
}

async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const method = (req.method ?? 'GET').toUpperCase();
  const url = new URL(req.url ?? '/', 'http://localhost');
  const parts = url.pathname.split('/').filter(Boolean);

  // Authentication: POST /auth/login
  if (method === 'POST' && parts[0] === 'auth' && parts[1] === 'login') {
    const body = await readBody(req);
    const expectedUser = process.env.FAKESTORE_USERNAME ?? '';
    const expectedPass = process.env.FAKESTORE_PASSWORD ?? '';
    if (body.username === expectedUser && body.password === expectedPass && expectedUser !== '') {
      sendJson(res, 201, { token: 'mock.jwt.token' });
    } else {
      sendText(res, 401, 'username or password is incorrect');
    }
    return;
  }

  const resource = parts[0] ?? '';
  const builder = BUILDERS[resource];
  if (!builder) {
    sendText(res, 404, 'Not Found');
    return;
  }
  const idPart = parts[1];
  const maxId = RANGES[resource];

  if (method === 'GET') {
    if (idPart === undefined) {
      sendJson(res, 200, [builder(1), builder(2)]);
      return;
    }
    const id = Number(idPart);
    // Unknown IDs return 200 with an empty body, matching the real API.
    if (!Number.isInteger(id) || id < 1 || id > maxId) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end('');
      return;
    }
    sendJson(res, 200, builder(id));
    return;
  }

  if (method === 'POST' && idPart === undefined) {
    const body = await readBody(req);
    sendJson(res, 201, { ...body, id: maxId + 1 });
    return;
  }

  if (method === 'PUT' && idPart !== undefined) {
    const body = await readBody(req);
    sendJson(res, 200, { ...body, id: Number(idPart) });
    return;
  }

  if (method === 'DELETE' && idPart !== undefined) {
    sendJson(res, 200, builder(Number(idPart)));
    return;
  }

  sendText(res, 404, 'Not Found');
}

export type FakeStoreMock = {
  url: string;
  close: () => Promise<void>;
};

export async function startFakeStoreMock(): Promise<FakeStoreMock> {
  const server: Server = createServer((req, res) => {
    handle(req, res).catch(() => sendText(res, 500, 'Mock server error'));
  });

  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;

  return {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>((resolve, reject) => {
      server.close(error => (error ? reject(error) : resolve()));
    }),
  };
}
