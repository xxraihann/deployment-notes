import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { NotesService } from './notes.service';
import { CreateNoteDto, UpdateNoteDto } from './note.dto';

// Seluruh endpoint /notes privat: dilindungi JwtAuthGuard
@UseGuards(JwtAuthGuard)
@Controller('notes')
export class NotesController {
  constructor(private notes: NotesService) {}

  @Get()
  findAll(@Req() req) {
    return this.notes.findAll(req.user.userId);
  }

  @Post()
  create(@Req() req, @Body() dto: CreateNoteDto) {
    return this.notes.create(req.user.userId, dto);
  }

  @Patch(':id')
  update(@Req() req, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateNoteDto) {
    return this.notes.update(req.user.userId, id, dto);
  }

  @Delete(':id')
  remove(@Req() req, @Param('id', ParseIntPipe) id: number) {
    return this.notes.remove(req.user.userId, id);
  }
}
