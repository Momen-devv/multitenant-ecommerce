import { Module } from '@nestjs/common';
import { PlatformAuditController } from './controllers/platform-audit.controller';
import { PlatformAuditService } from './services/platform-audit.service';

@Module({
  controllers: [PlatformAuditController],
  providers: [PlatformAuditService],
  exports: [PlatformAuditService],
})
export class PlatformAuditModule {}
