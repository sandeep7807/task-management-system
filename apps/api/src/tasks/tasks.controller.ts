import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto } from '@task-mgmt/data';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '@task-mgmt/auth';

@Controller('tasks')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class TasksController {
    constructor(private readonly tasksService: TasksService) { }

    @Post()
    @Roles('Owner', 'Admin', 'Viewer')
    create(@Body() createTaskDto: CreateTaskDto, @Request() req) {
        console.log('=== CONTROLLER CREATE TASK ===');
        console.log('Body:', createTaskDto);
        console.log('User from request:', req.user ? { id: req.user.id, email: req.user.email } : 'NO USER');
        return this.tasksService.create(createTaskDto, req.user);
    }

    @Get()
    @Roles('Owner', 'Admin', 'Viewer')
    findAll(@Request() req) {
        return this.tasksService.findAll(req.user);
    }

    @Get(':id')
    @Roles('Owner', 'Admin', 'Viewer')
    findOne(@Param('id') id: string, @Request() req) {
        return this.tasksService.findOne(id, req.user);
    }

    @Patch(':id')
    @Roles('Owner', 'Admin', 'Viewer')
    update(
        @Param('id') id: string,
        @Body() updateTaskDto: UpdateTaskDto,
        @Request() req,
    ) {
        return this.tasksService.update(id, updateTaskDto, req.user);
    }

    @Delete(':id')
    @Roles('Owner', 'Admin')
    remove(@Param('id') id: string, @Request() req) {
        return this.tasksService.remove(id, req.user);
    }
}
