import { IsString, IsNumber, IsOptional, IsDateString } from 'class-validator';

export class CreateFoundPetDto {
  @IsString()
  species: string;

  @IsOptional()
  @IsString()
  breed?: string;

  @IsString()
  color: string;

  @IsString()
  size: string;

  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  photo_url?: string;

  @IsString()
  finder_name: string;

  @IsString()
  finder_email: string;

  @IsString()
  finder_phone: string;

  @IsNumber()
  lng: number;

  @IsNumber()
  lat: number;

  @IsString()
  address: string;

  @IsDateString()
  found_date: string;
}