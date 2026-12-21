import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import Joi from 'joi';
import { createObserveModule } from '@nestjs/observe';

import { databaseConfig } from '@/database/database.config.js';

import { PostsModule } from '@/posts/posts.module.js';
import { UsersModule } from '@/users/users.module.js';
import { CommentsModule } from '@/comments/comments.module.js';
import { FollowRequestsModule } from '@/followRequests/followRequests.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: true,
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
        ...databaseConfig,

        host: config.getOrThrow<string>('POSTGRES_HOST'),
        port: config.get<number>('POSTGRES_PORT', 5432),
        username: config.getOrThrow<string>('POSTGRES_USER'),
        password: config.getOrThrow<string>('POSTGRES_PASSWORD'),
        database: config.getOrThrow<string>('POSTGRES_DB'),
        autoLoadEntities: true,
      }),
    }),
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
    CommentsModule,
    FollowRequestsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
