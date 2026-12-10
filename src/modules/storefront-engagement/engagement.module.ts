import { Module } from '@nestjs/common';
import {
  FavoritesController,
  StorefrontViewsController,
} from './engagement.controller';
import { EngagementService } from './engagement.service';

@Module({
  controllers: [FavoritesController, StorefrontViewsController],
  providers: [EngagementService],
})
export class EngagementModule {}
