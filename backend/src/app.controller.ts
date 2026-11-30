import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service.js';

@ApiTags('Santé')
@Controller('health')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: "Vérifie que l'API est en ligne" })
  @ApiOkResponse({ description: "L'API répond correctement", schema: { example: { status: 'ok' } } })
  getHealth(): { status: string } {
    return this.appService.getHealth();
  }
}
