import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  UseGuards, 
  Req,
  Res 
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { KeycloakGuard } from '../auth/keycloak.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@ApiTags('projects')
@Controller('projects')
@UseGuards(KeycloakGuard)
@ApiBearerAuth()
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Get()
  async findAll(@Req() req: any) {
    return this.projectsService.findAll(req.tenantId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: any) {
    return this.projectsService.findOne(id, req.tenantId);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('editor', 'admin')
  async create(@Body() dto: CreateProjectDto, @Req() req: any) {
    return this.projectsService.create(req.tenantId, dto);
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles('editor', 'admin')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
    @Req() req: any
  ) {
    return this.projectsService.update(id, req.tenantId, dto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async remove(@Param('id') id: string, @Req() req: any) {
    return this.projectsService.remove(id, req.tenantId);
  }

  @Get()
  async list(@Req() req: any, @Res() res: any) {
    // optional headers for debugging
    res.setHeader('X-User-Id', req.user?.sub || '');
    res.setHeader('X-Tenant-Slug', req.tenant?.slug || '');
    // fetch scoped by req.tenantId
    // const projects = await this.service.findByTenant(req.tenantId);
    // return res.json(projects);
    return res.json([]); // placeholder
  }
}
