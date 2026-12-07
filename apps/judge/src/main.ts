import { syncDatabaseSchema } from '@epoch-judge/db';
import { loadMonorepoEnv } from '@epoch-judge/shared';

loadMonorepoEnv();
syncDatabaseSchema();

import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { JudgeAppModule } from './judge-app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(JudgeAppModule);

  const grpcPort = Number(process.env.JUDGE_GRPC_PORT ?? 50051);
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'epoch.judge.v1',
      protoPath: join(__dirname, '../proto/judge.proto'),
      url: `0.0.0.0:${grpcPort}`,
    },
  });

  await app.startAllMicroservices();
  await app.init();
  const queueName = process.env.REDIS_KEY_PREFIX
    ? `${process.env.REDIS_KEY_PREFIX}:judge-tasks`
    : 'judge-tasks';
  console.log(
    `EpochJudge Judge Worker started (gRPC :${grpcPort}, queue prefix=${process.env.REDIS_KEY_PREFIX ?? 'epoch-judge'}, JUDGE_MOCK=${process.env.JUDGE_MOCK ?? 'false'})`,
  );
  console.log(`Listening on BullMQ queue "${queueName}" — ensure API uses the same REDIS_KEY_PREFIX`);
}

bootstrap();
