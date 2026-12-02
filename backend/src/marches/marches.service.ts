import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { CreateMarcheDto, QueryMarcheDto, UpdateMarcheDto } from './dto/create-marche.dto.js';
import { Marche } from './entities/marche.entity.js';

/** Logique métier des marchés. */
@Injectable()
export class MarchesService {
  constructor(
    @InjectRepository(Marche)
    private readonly marches: Repository<Marche>,
  ) {}

  findAll(query: QueryMarcheDto = {}): Promise<Marche[]> {
    return this.marches.find({
      where: query.ville ? { ville: ILike(query.ville.trim()) } : {},
      order: { ville: 'ASC', nom: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Marche> {
    const marche = await this.marches.findOneBy({ id });
    if (!marche) {
      throw new NotFoundException(`Marché ${id} introuvable`);
    }
    return marche;
  }

  create(dto: CreateMarcheDto): Promise<Marche> {
    return this.marches.save(this.marches.create(dto));
  }

  async update(id: number, dto: UpdateMarcheDto): Promise<Marche> {
    const marche = await this.findOne(id);
    Object.assign(marche, dto);
    return this.marches.save(marche);
  }

  async remove(id: number): Promise<void> {
    await this.marches.remove(await this.findOne(id));
  }

  /** Liste des villes distinctes (pour les filtres du frontend). */
  async villes(): Promise<string[]> {
    const lignes = await this.marches
      .createQueryBuilder('m')
      .select('DISTINCT m.ville', 'ville')
      .orderBy('ville', 'ASC')
      .getRawMany<{ ville: string }>();
    return lignes.map((l) => l.ville);
  }
}
