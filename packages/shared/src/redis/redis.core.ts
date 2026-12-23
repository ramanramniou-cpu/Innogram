import { Redis, type RedisOptions } from 'ioredis';

export type RedisConfig = RedisOptions | string;

export class RedisCore {
  public readonly client: Redis;

  constructor(url: string);
  constructor(options: RedisOptions);
  constructor(config: RedisConfig);
  constructor(config: RedisConfig) {
    // Initialize the Redis client (supports either a connection URL string or an options object)
    this.client = new Redis(config as RedisOptions);

    // Fired when a network connection is established with the Redis server
    this.client.on('connect', () => {
      console.log('[Redis] Connected');
    });

    // Fired once Redis is authenticated and ready to accept commands
    this.client.on('ready', () => {
      console.log('[Redis] Ready to accept commands');
    });

    // Required listener: without an 'error' handler, any network issue will crash the Node.js process
    this.client.on('error', (err) => {
      console.error('[Redis] Connection error:', err.message);
    });

    // Fired when the connection has closed
    this.client.on('close', () => {
      console.warn('[Redis] Connection closed');
    });
  }

  /**
   * Retrieves a value by key and automatically parses JSON into the specified type.
   */
  async get<T = string>(key: string): Promise<T | null> {
    const value = await this.client.get(key);
    if (!value) return null;

    try {
      return JSON.parse(value) as T;
    } catch {
      // If the stored value is a plain string (not JSON), return it as-is
      return value as unknown as T;
    }
  }

  /**
   * Stores data under a key. Non-string values are automatically serialized to JSON.
   * @param ttlSeconds — optional expiration time in seconds
   */
  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    const serialized =
      typeof value === 'string' ? value : JSON.stringify(value);

    if (ttlSeconds) {
      // 'EX' sets an automatic expiration timeout in seconds
      await this.client.set(key, serialized, 'EX', ttlSeconds);
    } else {
      await this.client.set(key, serialized);
    }
  }

  /**
   * Deletes a key from Redis (e.g., on user logout or cache invalidation).
   */
  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  /**
   * Checks whether Redis is alive and responsive (used for /health endpoints).
   */
  async ping(): Promise<boolean> {
    try {
      const response = await this.client.ping();
      return response === 'PONG';
    } catch {
      return false;
    }
  }

  /**
   * Gracefully closes the Redis connection after all pending commands have finished.
   */
  async disconnect(): Promise<void> {
    await this.client.quit();
  }
}
