import { DynamicModule, Module, Provider } from '@nestjs/common';

import { AccessTokenCore } from './access-token.core.js';

export interface AccessTokenModuleOptions {
  secret: string;
  isGlobal?: boolean;
}

export interface AccessTokenModuleAsyncOptions {
  isGlobal?: boolean;
  imports?: any[];
  inject?: any[];
  useFactory: (
    ...args: any[]
  ) => Promise<AccessTokenModuleOptions> | AccessTokenModuleOptions;
}

@Module({})
export class AccessTokenModule {
  static forRoot(options: AccessTokenModuleOptions): DynamicModule {
    return {
      module: AccessTokenModule,
      global: options.isGlobal ?? true,
      providers: [
        {
          provide: AccessTokenCore,
          useValue: new AccessTokenCore(options.secret),
        },
      ],
      exports: [AccessTokenCore],
    };
  }

  static forRootAsync(options: AccessTokenModuleAsyncOptions): DynamicModule {
    const asyncProvider: Provider = {
      provide: AccessTokenCore,
      inject: options.inject || [],
      useFactory: async (...args: any[]) => {
        const config = await options.useFactory(...args);
        return new AccessTokenCore(config.secret);
      },
    };

    return {
      module: AccessTokenModule,
      global: options.isGlobal ?? true,
      imports: options.imports || [],
      providers: [asyncProvider],
      exports: [AccessTokenCore],
    };
  }
}
