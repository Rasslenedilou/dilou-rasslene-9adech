import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProduitDto } from './dto/create-produit.dto.js';
import { QueryProduitDto } from './dto/query-produit.dto.js';
import { UpdateProduitDto } from './dto/update-produit.dto.js';
import { Produit } from './entities/produit.entity.js';

/** Logique métier des produits : accès à la base et règles (nom unique, existence). */
@Injectable()
export class ProduitsService {
  constructor(
    @InjectRepository(Produit)
    private readonly produits: Repository<Produit>,
  ) {}

  findAll(query: QueryProduitDto = {}): Promise<Produit[]> {
    return this.produits.find({
      where: query.categorie ? { categorie: query.categorie } : {},
      order: { nom: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Produit> {
    const produit = await this.produits.findOneBy({ id });
    if (!produit) {
      throw new NotFoundException(`Produit ${id} introuvable`);
    }
    return produit;
  }

  async create(dto: CreateProduitDto): Promise<Produit> {
    await this.verifierNomDisponible(dto.nom);
    return this.produits.save(this.produits.create(dto));
  }

  async update(id: number, dto: UpdateProduitDto): Promise<Produit> {
    const produit = await this.findOne(id);
    if (dto.nom && dto.nom !== produit.nom) {
      await this.verifierNomDisponible(dto.nom);
    }
    Object.assign(produit, dto);
    return this.produits.save(produit);
  }

  async remove(id: number): Promise<void> {
    const produit = await this.findOne(id);
    await this.produits.remove(produit);
  }

  /** Deux produits ne peuvent pas porter le même nom (409 Conflict). */
  private async verifierNomDisponible(nom: string): Promise<void> {
    if (await this.produits.existsBy({ nom })) {
      throw new ConflictException(`Le produit « ${nom} » existe déjà`);
    }
  }
}
