import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import axios from 'axios';
import { Pokemon, PokemonDocument } from './pokemon.schema';
import { CreatePokemonDto } from './dto/create-pokemon.dto';

@Injectable()
export class PokemonService {
  constructor(
    @InjectModel(Pokemon.name)
    private readonly pokemonModel: Model<PokemonDocument>,
  ) {}

  async create(dto: CreatePokemonDto): Promise<PokemonDocument> {
    dto.name = dto.name.toLowerCase();
    return this.pokemonModel.create(dto);
  }

  async findAll(): Promise<PokemonDocument[]> {
    return this.pokemonModel.find().sort({ number: 1 }).lean();
  }

  async findByRegion(region: string): Promise<PokemonDocument[]> {
    return this.pokemonModel.find({ region }).sort({ number: 1 }).lean();
  }

  async findCaptured(): Promise<PokemonDocument[]> {
    return this.pokemonModel.find({ captured: true }).sort({ number: 1 }).lean();
  }

  getRegion(id: number): string {
    if (id <= 151) return 'kanto';
    if (id <= 251) return 'johto';
    if (id <= 386) return 'hoenn';
    if (id <= 493) return 'sinnoh';
    if (id <= 649) return 'unova';
    return 'kalos';
  }

  async populateDBWithFirst650() {
    const list: CreatePokemonDto[] = [];

    for (let i = 1; i <= 650; i++) {
      try {
        const { data } = await axios.get(`https://pokeapi.co/api/v2/pokemon/${i}`);
        const types = data.types.map(t => t.type.name);

        const image =
          data.sprites.other?.['official-artwork']?.front_default ||
          data.sprites.front_default ||
          '';

        if (!image || !types.length) {
          console.warn(`⚠️ Pokémon #${i} sin imagen o tipos válidos. Omitido.`);
          continue;
        }

        list.push({
          name: data.name,
          number: data.id,
          image,
          types,
          region: this.getRegion(data.id),
        });
      } catch (e) {
        console.error(`Error obteniendo Pokémon #${i}:`, e.message);
      }
    }

    let insertados = 0;

    for (const dto of list) {
      try {
        await this.create(dto);
        insertados++;
      } catch (e) {
        if (e.code !== 11000) console.error(`Error al insertar:`, e.message);
      }
    }

    return { message: `✅ ${insertados} Pokémon insertados correctamente` };
  }

  async markAsCaptured(id: number): Promise<PokemonDocument | null> {
    return this.pokemonModel.findOneAndUpdate(
      { number: id },
      { captured: true },
      { new: true }
    ).exec();
  }

  async findByNumberOrName(term: string) {
    try {
      const { data } = await axios.get(`https://pokeapi.co/api/v2/pokemon/${term.toLowerCase()}`);
      const species = (await axios.get(data.species.url)).data;
      const evo = (await axios.get(species.evolution_chain.url)).data;

      const bioEntry = species.flavor_text_entries.find(
        e => e.language.name === 'es',
      );

      const weaknesses = new Set<string>();
      await Promise.all(
        data.types.map(async t => {
          const rel = (await axios.get(t.type.url)).data.damage_relations;
          rel.double_damage_from.forEach(w => weaknesses.add(w.name));
        }),
      );

      const evolutions: string[] = [];
      let chain = evo.chain;

      while (chain) {
        evolutions.push(chain.species.name);
        chain = chain.evolves_to?.[0];
      }

      return {
        name: data.name,
        number: data.id,
        image:
          data.sprites.other?.['official-artwork']?.front_default ||
          data.sprites.front_default ||
          '',
        types: data.types.map(t => t.type.name),
        height: data.height,
        weight: data.weight,
        base_experience: data.base_experience,
        biography: bioEntry?.flavor_text.replace(/\n|\f/g, ' ') || 'Sin descripción.',
        weaknesses: Array.from(weaknesses),
        evolutions,
      };
    } catch (error) {
      console.error(`❌ Error al buscar Pokémon "${term}":`, error.message);
      throw new Error('No se pudo obtener información del Pokémon.');
    }
  }
}
