import amqp, { type ChannelModel, type Channel } from 'amqplib';

export class RabbitMQService {
  private connection: ChannelModel | null = null;
  private channel: Channel | null = null;

  async connect(): Promise<{ connection: ChannelModel; channel: Channel }> {
    if (this.channel) {
      return { connection: this.connection!, channel: this.channel };
    }

    try {
      this.connection = await amqp.connect(process.env.RABBITMQ_URL || '');
      this.channel = await this.connection.createChannel();

      await this.channel.assertExchange('auth_events', 'fanout', {
        durable: true,
      });

      console.log(
        '✅ Infrastructure connected to RabbitMQ (Exchange Asserted)',
      );

      return { connection: this.connection, channel: this.channel };
    } catch (error) {
      console.error('Infrastructure RabbitMQ connection failed:', error);
      throw error;
    }
  }

  publishAuthEvent(event: string, payload: object): void {
    if (!this.channel) {
      console.error('RabbitMQ channel is uninitialized. Cannot publish event.');
      return;
    }
    const message = JSON.stringify({ event, ...payload });
    this.channel.publish('auth_events', '', Buffer.from(message));
  }

  getChannel(): Channel {
    if (!this.channel) {
      throw new Error(
        'RabbitMQ channel is uninitialized. Call connect() first.',
      );
    }
    return this.channel;
  }

  async close(): Promise<void> {
    await this.channel?.close();
    await this.connection?.close();
  }
}
