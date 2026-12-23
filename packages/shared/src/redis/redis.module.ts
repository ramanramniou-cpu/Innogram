import {
  DynamicModule,
  Global,
  Inject,
  Module,
  ModuleMetadata,
  OnModuleDestroy,
} from '@nestjs/common';
import { RedisConfig, RedisCore } from './redis.core.js';

export interface RedisAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  useFactory: (...args: any[]) => Promise<RedisConfig> | RedisConfig;
  inject?: any[];
}

@Global()
@Module({})
export class RedisModule implements OnModuleDestroy {
  constructor(@Inject(RedisCore) private readonly redis: RedisCore) {}

  static forRoot(config: RedisConfig): DynamicModule {
    return {
      module: RedisModule,
      providers: [
        {
          provide: RedisCore,
          useValue: new RedisCore(config),
        },
      ],
      exports: [RedisCore],
    };
  }

  static forRootAsync(options: RedisAsyncOptions): DynamicModule {
    return {
      module: RedisModule,
      imports: options.imports || [],
      providers: [
        {
          provide: RedisCore,
          useFactory: async (...args: any[]) => {
            const config = await options.useFactory(...args);
            return new RedisCore(config);
          },
          inject: options.inject || [],
        },
      ],
      exports: [RedisCore],
    };
  }

  async onModuleDestroy() {
    await this.redis.disconnect();
  }
}
