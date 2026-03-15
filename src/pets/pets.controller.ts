import { Controller, Post, Body } from '@nestjs/common';
import { PetsService } from './pets.service';
import { CreateLostPetDto } from './dto/create-lost-pet.dto';
import { CreateFoundPetDto } from './dto/create-found-pet.dto';

@Controller()
export class PetsController {
  constructor(private readonly petsService: PetsService) {}

  @Post('lost-pets')
  createLostPet(@Body() createLostPetDto: CreateLostPetDto) {
    return this.petsService.createLostPet(createLostPetDto);
  }

  @Post('found-pets')
  createFoundPet(@Body() createFoundPetDto: CreateFoundPetDto) {
    return this.petsService.createFoundPet(createFoundPetDto);
  }
}