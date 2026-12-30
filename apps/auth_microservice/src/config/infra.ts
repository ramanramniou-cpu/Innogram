import { OAuth2Client } from 'google-auth-library';
import { RedisCore, RabbitMQCore } from '@innogram/shared';

export let redis: RedisCore;
export let rmq: RabbitMQCore;
export let googleOAuthClient: OAuth2Client;

export const initInfra = () => {
  redis = new RedisCore({
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD,
  });

  rmq = new RabbitMQCore({
    url: process.env.RABBITMQ_URL || 'amqp://localhost:5672',
    user: process.env.RABBITMQ_USER,
    pass: process.env.RABBITMQ_PASS,
  });

  googleOAuthClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_CALLBACK_URL,
  );
};

export const closeInfra = async () => {
  await Promise.allSettled([redis?.disconnect(), rmq?.disconnect()]);
};
