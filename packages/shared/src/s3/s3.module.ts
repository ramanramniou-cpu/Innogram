import {
  DynamicModule,
  Global,
  Inject,
  Injectable,
  Module,
} from "@nestjs/common";
import { BaseS3Service, S3Config } from "./s3.core.js";

export const S3_CONFIG_OPTIONS = "S3_CONFIG_OPTIONS";

@Injectable()
export class S3Service extends BaseS3Service {
  constructor(@Inject(S3_CONFIG_OPTIONS) config: S3Config) {
    super(config);
  }
}

export interface S3ModuleAsyncOptions {
  imports?: any[];
  inject?: any[];
  useFactory: (...args: any[]) => Promise<S3Config> | S3Config;
}

@Global()
@Module({})
export class GlobalS3Module {
  static forRootAsync(options: S3ModuleAsyncOptions): DynamicModule {
    return {
      module: GlobalS3Module,
      imports: options.imports || [],
      providers: [
        {
          provide: S3_CONFIG_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        S3Service,
      ],
      exports: [S3Service],
    };
  }
}
