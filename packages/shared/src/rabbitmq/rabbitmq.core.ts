import amqp, {
  AmqpConnectionManager,
  ChannelWrapper,
} from 'amqp-connection-manager';
import type { ConfirmChannel, ConsumeMessage } from 'amqplib';

export interface RabbitMQConfig {
  url: string;
  user?: string;
  pass?: string;
}

export class RabbitMQCore {
  private readonly connection: AmqpConnectionManager;
  private readonly channelWrapper: ChannelWrapper;

  constructor(config: RabbitMQConfig) {
    // Build the final connection URL, safely injecting credentials from config
    const parsedUrl = new URL(config.url);
    if (config.user) parsedUrl.username = config.user;
    if (config.pass) parsedUrl.password = config.pass;

    // Connection manager automatically reconnects if the broker connection drops
    this.connection = amqp.connect([parsedUrl.toString()]);

    this.connection.on('connect', () => {
      console.log('[RabbitMQ] Connected');
    });

    this.connection.on('disconnect', ({ err }) => {
      console.error(
        '[RabbitMQ] Disconnected:',
        err?.message || 'Unknown reason',
      );
    });

    // Create a managed channel with automatic JSON serialization
    this.channelWrapper = this.connection.createChannel({ json: true });
  }

  /**
   * Returns true if the RabbitMQ connection is currently active (used for /health endpoints).
   */
  get isConnected(): boolean {
    return this.connection.isConnected();
  }

  /**
   * Publishes a message to the specified queue.
   */
  async publish(queue: string, message: unknown): Promise<void> {
    // Ensure the queue exists; durable: true persists the queue across broker restarts
    await this.channelWrapper.addSetup(async (channel: ConfirmChannel) => {
      await channel.assertQueue(queue, { durable: true });
    });

    // persistent: true saves the message to disk so it won't be lost if RabbitMQ crashes
    await this.channelWrapper.sendToQueue(queue, message, {
      persistent: true,
    });
  }

  /**
   * Subscribes to a queue and processes incoming messages.
   */
  async consume<T = unknown>(
    queue: string,
    handler: (data: T, rawMessage: ConsumeMessage) => Promise<void> | void,
  ): Promise<void> {
    await this.channelWrapper.addSetup(async (channel: ConfirmChannel) => {
      // Ensure the queue exists in case the consumer starts before the publisher
      await channel.assertQueue(queue, { durable: true });

      // Process 1 unacknowledged message at a time to prevent memory overload
      await channel.prefetch(1);

      await channel.consume(queue, async (msg) => {
        if (!msg) return;

        try {
          // Parse the JSON payload from the message buffer and pass it to the handler
          const content = JSON.parse(msg.content.toString()) as T;
          await handler(content, msg);

          // Acknowledge successful processing so RabbitMQ removes the message from the queue
          channel.ack(msg);
        } catch (error) {
          console.error(
            `[RabbitMQ] Error processing message from ${queue}:`,
            error,
          );

          // Reject the message without requeuing (requeue: false) to avoid infinite retry loops
          channel.nack(msg, false, false);
        }
      });
    });
  }

  /**
   * Gracefully closes the channel and connection during application shutdown.
   */
  async disconnect(): Promise<void> {
    await this.channelWrapper.close();
    await this.connection.close();
  }
}
