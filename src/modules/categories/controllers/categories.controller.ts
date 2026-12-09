import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { seconds, Throttle } from '@nestjs/throttler';
import { OrgRoles } from '@thallesp/nestjs-better-auth';
import { OrganizationRole } from '@/common/enums';
import {
  ActiveStore,
  ApiSuccessResponse,
  ResponseMessage,
} from '@/common/decorators';
import {
  ActiveStoreGuard,
  type ActiveStoreContext,
} from '@/common/guards/active-store.guard';
import { ApiListQueryDto } from '@/common/api-query';
import { CategoryListResponseDto, CategoryResponseDto } from '../dto';
import { CategoriesService } from '../services/categories.service';

@ApiTags('Categories')
@ApiCookieAuth('mte.session_token')
@UseGuards(ActiveStoreGuard)
@OrgRoles([OrganizationRole.OWNER])
@Controller('categories')
export class CategoriesController {
  constructor(private readonly service: CategoriesService) {}

  @Get()
  @Throttle({ default: { limit: 30, ttl: seconds(60) } })
  @ApiSuccessResponse({
    description: 'Categories retrieved successfully',
    model: CategoryListResponseDto,
  })
  @ResponseMessage('Categories retrieved successfully')
  list(
    @Query() query: ApiListQueryDto,
    @ActiveStore() store: ActiveStoreContext,
  ) {
    return this.service.listCategories(query, store);
  }

  @Get(':categoryId')
  @ApiSuccessResponse({
    description: 'Category retrieved successfully',
    model: CategoryResponseDto,
  })
  @ResponseMessage('Category retrieved successfully')
  get(
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
    @ActiveStore() store: ActiveStoreContext,
  ) {
    return this.service.getCategory(categoryId, store);
  }
}
