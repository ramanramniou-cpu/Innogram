import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import Joi from 'joi';
import { createObserveModule } from '@nestjs/observe';

import { GlobalS3Module } from '@innogram/shared/nest';
import { AccessTokenModule } from '@innogram/shared/nest';

import { databaseConfig } from '@/database/database.config.js';

import { PostsModule } from '@/posts/posts.module.js';
import { UsersModule } from '@/users/users.module.js';
import { CommentsModule } from '@/comments/comments.module.js';
import { FollowRequestsModule } from '@/followRequests/followRequests.module.js';
import { AccountsModule } from '@/accounts/accounts.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

// TODO: to use `compression`
// TODO: consider ADMIN role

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
        JWT_ACCESS_SECRET: Joi.string().required(),
        INTERNAL_API_KEY: Joi.string().required(),
        S3_BUCKET_NAME: Joi.string().required(),
        S3_ENDPOINT: Joi.string().required(),
        S3_REGION: Joi.string().required(),
        S3_ACCESS_KEY_ID: Joi.string().required(),
        S3_SECRET_ACCESS_KEY: Joi.string().required(),
      }),
    }),

    AccessTokenModule.forRootAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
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

    GlobalS3Module.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        bucketName: config.getOrThrow<string>('S3_BUCKET_NAME'),
        endpoint: config.getOrThrow<string>('S3_ENDPOINT'),
        region: config.getOrThrow<string>('S3_REGION'),
        accessKeyId: config.getOrThrow<string>('S3_ACCESS_KEY_ID'),
        secretAccessKey: config.getOrThrow<string>('S3_SECRET_ACCESS_KEY'),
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
    AccountsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
