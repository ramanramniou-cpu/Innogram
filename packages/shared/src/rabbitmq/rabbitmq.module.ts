import {
  DynamicModule,
  Global,
  Inject,
  Module,
  ModuleMetadata,
  OnModuleDestroy,
} from '@nestjs/common';
import { RabbitMQConfig, RabbitMQCore } from './rabbitmq.core.js';

export interface RabbitMQAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  useFactory: (...args: any[]) => Promise<RabbitMQConfig> | RabbitMQConfig;
  inject?: any[];
}

@Global()
@Module({})
export class RabbitMQModule implements OnModuleDestroy {
  constructor(@Inject(RabbitMQCore) private readonly rmq: RabbitMQCore) {}

  static forRoot(config: RabbitMQConfig): DynamicModule {
    return {
      module: RabbitMQModule,
      providers: [
        {
          provide: RabbitMQCore,
          useValue: new RabbitMQCore(config),
        },
      ],
      exports: [RabbitMQCore],
    };
  }

  static forRootAsync(options: RabbitMQAsyncOptions): DynamicModule {
    return {
      module: RabbitMQModule,
      imports: options.imports || [],
      providers: [
        {
          provide: RabbitMQCore,
          useFactory: async (...args: any[]) => {
            const config = await options.useFactory(...args);
            return new RabbitMQCore(config);
          },
          inject: options.inject || [],
        },
      ],
      exports: [RabbitMQCore],
    };
  }

  async onModuleDestroy() {
    await this.rmq.disconnect();
  }
}
