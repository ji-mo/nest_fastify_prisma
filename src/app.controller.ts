import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('checkHealth')
  checkHealth(): string {
    return this.appService.checkHealth();
  }

  @Get('ping')
  ping(): Promise<string> {
    return this.appService.ping();
  }
}
