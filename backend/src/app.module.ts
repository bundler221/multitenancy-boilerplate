import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { TenantModule } from './tenant/tenant.module';
import { ProjectsModule } from './projects/projects.module';
import { TenantResolverMiddleware } from './tenant/tenant.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env'
    }),
    DatabaseModule,
    AuthModule,
    TenantModule,
    ProjectsModule
  ]
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply middleware ONLY to /api/v1/projects (authenticated routes)
    consumer
      .apply(TenantResolverMiddleware)
      .forRoutes('api/v1/projects');
    // DO NOT apply to auth or tenants endpoints
  }
}
