import { Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import IORedis from 'ioredis';

@Module({})
export class RedisModule {
  static registerAsync() {
    const redisClient = {
      provide: 'REDIS_CLIENT',
      useFactory: async (configService: ConfigService) => {
        const logger = new Logger('RedisModule');
        const onClientReady = (client) => {
          logger.log('Redis client ready');

          client.on('error', (err) => {
            logger.error('Redis Client Error: ', err);
          });

          client.on('connect', () => {
            logger.log(
              `Connected to redis on ${client.options.host}:${client.options.port}`,
            );
          });
        };
        const client = new IORedis({
          host: configService.getOrThrow('REDIS_HOST'),
          port: configService.getOrThrow('REDIS_PORT'),
        });

        onClientReady(client);

        return client;
      },
      inject: [ConfigService],
    };

    return {
      module: RedisModule,
      providers: [redisClient],
      exports: ['REDIS_CLIENT'],
    };
  }
}
