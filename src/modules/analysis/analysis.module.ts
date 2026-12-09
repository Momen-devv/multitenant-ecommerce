import { Module } from '@nestjs/common';
import { PlatformAnalysisController } from './controllers/platform-analysis.controller';
import { StoreAnalysisController } from './controllers/store-analysis.controller';
import { AnalysisService } from './services/analysis.service';

@Module({
  controllers: [PlatformAnalysisController, StoreAnalysisController],
  providers: [AnalysisService],
})
export class AnalysisModule {}
