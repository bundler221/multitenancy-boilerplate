import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    if (!tenantId) {
      throw new BadRequestException('Tenant ID required');
    }

    return this.prisma.project.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findOne(id: string, tenantId: string) {
    if (!tenantId) {
      throw new BadRequestException('Tenant ID required');
    }

    return this.prisma.project.findFirst({
      where: { id, tenantId }
    });
  }

  async create(tenantId: string, dto: CreateProjectDto) {
    if (!tenantId) {
      throw new BadRequestException('Tenant ID required');
    }

    return this.prisma.project.create({
      data: {
        ...dto,
        tenantId
      }
    });
  }

  async update(id: string, tenantId: string, dto: UpdateProjectDto) {
    if (!tenantId) {
      throw new BadRequestException('Tenant ID required');
    }

    return this.prisma.project.updateMany({
      where: { id, tenantId },
      data: dto
    });
  }

  async remove(id: string, tenantId: string) {
    if (!tenantId) {
      throw new BadRequestException('Tenant ID required');
    }

    return this.prisma.project.deleteMany({
      where: { id, tenantId }
    });
  }
}
