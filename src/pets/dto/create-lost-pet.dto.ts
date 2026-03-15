import { IsString, IsNumber, IsOptional, IsDateString } from 'class-validator';

export class CreateLostPetDto {
  @IsString()
  name: string;

  @IsString()
  species: string;

  @IsString()
  breed: string;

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
  owner_name: string;

  @IsString()
  owner_email: string;

  @IsString()
  owner_phone: string;

  @IsNumber()
  lng: number;

  @IsNumber()
  lat: number;

  @IsString()
  address: string;

  @IsDateString()
  lost_date: string;
}