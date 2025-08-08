import { IsInt, IsNotEmpty, IsString, IsArray } from 'class-validator';

export class CreatePokemonDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsInt()
  number: number;

  @IsString()
  image: string;

  @IsArray()
  @IsString({ each: true })
  types: string[];

  @IsString()
  region: string;
}
