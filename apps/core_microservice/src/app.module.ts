import { Module } from '@nestjs/common';
import path from 'path';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import Joi from 'joi';
import { createObserveModule } from '@nestjs/observe';

import { PostsModule } from '@/posts/posts.module.js';
import { UsersModule } from '@/users/users.module.js';
import { FollowRequestsModule } from '@/followRequests/followRequests.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: path.join(import.meta.dirname, '..', '..', '..', '.env'),
      validationSchema: Joi.object({
        POSTGRES_HOST: Joi.string().required(),
        POSTGRES_PORT: Joi.number().default(5432),
        POSTGRES_USER: Joi.string().required(),
        POSTGRES_PASSWORD: Joi.string().required(),
        POSTGRES_DB: Joi.string().required(),
        OBSERVE_MODULE_APP_KEY: Joi.string().required(),
        OBSERVE_MODULE_APP_SECRET: Joi.string().required(),
      }),
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('POSTGRES_HOST'),
        port: config.get<number>('POSTGRES_PORT'),
        username: config.get<string>('POSTGRES_USER'),
        password: config.get<string>('POSTGRES_PASSWORD'),
        database: config.get<string>('POSTGRES_DB'),
        autoLoadEntities: true,
        synchronize: false,
      }),
    }),

    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com
    ObserveModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        appKey: config.getOrThrow<string>('OBSERVE_MODULE_APP_KEY'),
        appSecret: config.getOrThrow<string>('OBSERVE_MODULE_APP_SECRET'),
        serviceId: 'core_microservice',
      }),
    }),

    PostsModule,
    UsersModule,
    FollowRequestsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
