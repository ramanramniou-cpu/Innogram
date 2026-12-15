import { createClient, type RedisClientType } from 'redis';

export class RedisService {
  private client: RedisClientType | null = null;

  async connect(): Promise<RedisClientType> {
    if (this.client?.isOpen) {
      return this.client;
    }

    this.client = createClient({
      url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`,
    }) as RedisClientType;

    this.client.on('error', (err: any) =>
      console.error('Infrastructure Redis Error:', err),
    );

    this.client.on('connect', () =>
      console.log('✅ Infrastructure connected to Redis'),
    );

    await this.client.connect();
    return this.client;
  }

  getClient(): RedisClientType {
    if (!this.client?.isOpen) {
      throw new Error('Redis client is not connected. Call connect() first.');
    }
    return this.client;
  }

  async disconnect(): Promise<void> {
    if (this.client?.isOpen) {
      await this.client.disconnect();
    }
  }
}
