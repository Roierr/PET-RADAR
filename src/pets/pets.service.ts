import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';
import { LostPet } from './entities/lost-pet.entity';
import { FoundPet } from './entities/found-pet.entity';
import { CreateLostPetDto } from './dto/create-lost-pet.dto';
import { CreateFoundPetDto } from './dto/create-found-pet.dto';
import type { Point } from 'geojson';

@Injectable()
export class PetsService {
  constructor(
    @InjectRepository(LostPet)
    private lostPetsRepository: Repository<LostPet>,
    @InjectRepository(FoundPet)
    private foundPetsRepository: Repository<FoundPet>,
    private mailerService: MailerService,
    private configService: ConfigService,
  ) {}

  async createLostPet(dto: CreateLostPetDto) {
    const point: Point = {
      type: 'Point' as const,
      coordinates: [dto.lng, dto.lat],
    };

    const newPet = this.lostPetsRepository.create({
      ...dto,
      location: point,
    });

    return await this.lostPetsRepository.save(newPet);
  }

  async createFoundPet(dto: CreateFoundPetDto) {
    const point: Point = {
      type: 'Point' as const,
      coordinates: [dto.lng, dto.lat],
    };

    const newPet = this.foundPetsRepository.create({
      ...dto,
      location: point,
    });

    const savedFoundPet = await this.foundPetsRepository.save(newPet);

    const possibleMatches = await this.lostPetsRepository.query(
      `
      SELECT *,
        ST_X(location::geometry) as lost_lng,
        ST_Y(location::geometry) as lost_lat,
        ST_Distance(
          location,
          ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
        ) AS distance
      FROM lost_pets
      WHERE is_active = true
        AND ST_DWithin(
          location,
          ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
          500
        )
      ORDER BY distance ASC;
      `,
      [dto.lng, dto.lat],
    );

    const mapboxToken = this.configService.get<string>('MAPBOX_ACCESS_TOKEN');
    const genericEmail = this.configService.get<string>('GENERIC_NOTIFICATION_EMAIL');

    for (const match of possibleMatches) {
      const mapUrl = `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/pin-m-p+f00(${match.lost_lng},${match.lost_lat}),pin-m-e+00f(${dto.lng},${dto.lat})/auto/600x400?access_token=${mapboxToken}`;

      await this.mailerService.sendMail({
        to: genericEmail,
        subject: `¡Alerta PetRadar! Posible Match a ${Math.round(match.distance)} metros`,
        html: `
          <h2 style="color: #2c3e50;">¡Se ha encontrado una mascota cerca de una pérdida!</h2>
          
          <h3 style="color: #34495e;">Datos de la Mascota Encontrada:</h3>
          <ul>
            <li><strong>Especie:</strong> ${savedFoundPet.species}</li>
            <li><strong>Color:</strong> ${savedFoundPet.color}</li>
            <li><strong>Descripción:</strong> ${savedFoundPet.description}</li>
          </ul>

          <h3 style="color: #34495e;">Datos del Rescatista (Contacto):</h3>
          <ul>
            <li><strong>Nombre:</strong> ${savedFoundPet.finder_name}</li>
            <li><strong>Teléfono:</strong> ${savedFoundPet.finder_phone}</li>
            <li><strong>Email:</strong> ${savedFoundPet.finder_email}</li>
          </ul>

          <h3 style="color: #34495e;">Mapa de Ubicaciones:</h3>
          <p> <strong>Pin Rojo (P):</strong> Donde se reportó perdida. <br>
              <strong>Pin Azul (E):</strong> Donde fue encontrada.</p>
          <img src="${mapUrl}" alt="Mapa de Mapbox" style="border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); max-width: 100%;" />
        `,
      });
    }

    return {
      message: 'Mascota encontrada registrada con éxito.',
      found_pet: savedFoundPet,
      matches_found: possibleMatches.length,
      matches: possibleMatches,
    };
  }
}
