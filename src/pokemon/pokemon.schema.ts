import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PokemonDocument = Pokemon & Document;

@Schema()
export class Pokemon extends Document {
  @Prop({ unique: true })
  number: number;

  @Prop({ required: true })
  name: string;

  @Prop()
  image: string;

  @Prop([String])
  types: string[];

  @Prop()
  region: string;

  @Prop({ default: false }) // ✅ nuevo campo
  captured: boolean;
}

export const PokemonSchema = SchemaFactory.createForClass(Pokemon);
