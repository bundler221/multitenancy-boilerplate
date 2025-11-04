import { Module } from '@nestjs/common';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';
import { AuthModule } from '../auth/auth.module';  // ← Add this import

@Module({
  imports: [AuthModule],  // ← Add this line
  controllers: [ProjectsController],
  providers: [ProjectsService]
})
export class ProjectsModule {}
