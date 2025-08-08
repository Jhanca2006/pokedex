import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { PokemonService } from './pokemon.service';
import { CreatePokemonDto } from './dto/create-pokemon.dto';

@Controller('api/v2/pokemon')
export class PokemonController {
  constructor(private readonly pokemonService: PokemonService) {}

  @Post()
  create(@Body() dto: CreatePokemonDto) {
    return this.pokemonService.create(dto);
  }

  @Post(':id/capture')
  capture(@Param('id') id: string) {
    return this.pokemonService.markAsCaptured(Number(id));
  }

  @Get()
  findAll() {
    return this.pokemonService.findAll();
  }

  @Get('captured')
  findCaptured() {
    return this.pokemonService.findCaptured();
  }

  @Get('region/:region')
  findByRegion(@Param('region') region: string) {
    return this.pokemonService.findByRegion(region.toLowerCase());
  }

  @Post('populate')
  populate() {
    return this.pokemonService.populateDBWithFirst650();
  }

  @Get(':term')  
  findByTerm(@Param('term') term: string) {
    return this.pokemonService.findByNumberOrName(term);
  }
}
