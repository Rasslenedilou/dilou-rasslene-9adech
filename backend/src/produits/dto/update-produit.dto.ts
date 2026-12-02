import { PartialType } from '@nestjs/swagger';
import { CreateProduitDto } from './create-produit.dto.js';

/** Corps de requête pour modifier un produit : tous les champs deviennent optionnels. */
export class UpdateProduitDto extends PartialType(CreateProduitDto) {}
