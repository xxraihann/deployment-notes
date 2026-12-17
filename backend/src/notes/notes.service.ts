import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Note } from './note.entity';
import { CreateNoteDto, UpdateNoteDto } from './note.dto';

@Injectable()
export class NotesService {
  constructor(@InjectRepository(Note) private readonly repo: Repository<Note>) {}

  // Semua query dibatasi ke pemilik (userId dari JWT) -> user tidak bisa akses catatan orang lain
  findAll(userId: number) {
    return this.repo.find({ where: { owner: { id: userId } }, order: { id: 'DESC' } });
  }

  create(userId: number, dto: CreateNoteDto) {
    return this.repo.save(this.repo.create({ ...dto, owner: { id: userId } }));
  }

  private async getOwned(userId: number, id: number) {
    const note = await this.repo.findOne({ where: { id, owner: { id: userId } } });
    if (!note) throw new NotFoundException('Catatan tidak ditemukan');
    return note;
  }

  async update(userId: number, id: number, dto: UpdateNoteDto) {
    const note = await this.getOwned(userId, id);
    Object.assign(note, dto);
    return this.repo.save(note);
  }

  async remove(userId: number, id: number) {
    const note = await this.getOwned(userId, id);
    await this.repo.remove(note);
    return { deleted: true };
  }
}
