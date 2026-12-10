import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { AllowAnonymous, Roles } from '@thallesp/nestjs-better-auth';
import { ApiSuccessResponse } from '@/common/decorators';
import { AuthRole } from '@/common/enums';
import {
  CatalogIdDto,
  CatalogLabelDto,
  CreateCatalogCategoryDto,
  SharedCatalogDto,
} from '../dto/shared-catalog.dto';
import { SharedCatalogService } from '../services/shared-catalog.service';

@ApiTags('Catalog')
@AllowAnonymous()
@Controller('catalog')
export class SharedCatalogController {
  constructor(private readonly catalog: SharedCatalogService) {}

  @Get()
  @ApiSuccessResponse({
    description: 'Shared categories and options',
    model: SharedCatalogDto,
  })
  read() {
    return this.catalog.read();
  }
}

@ApiTags('Platform Catalog')
@ApiCookieAuth('mte.session_token')
@Roles([AuthRole.PLATFORM_SUPER_ADMIN])
@Controller('platform/catalog')
export class PlatformCatalogController {
  constructor(private readonly catalog: SharedCatalogService) {}

  @Post('categories')
  @HttpCode(HttpStatus.NO_CONTENT)
  createCategory(@Body() dto: CreateCatalogCategoryDto) {
    return this.catalog.createCategory(dto);
  }

  @Patch('categories/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  renameCategory(
    @Param() { id }: CatalogIdDto,
    @Body() { name }: CatalogLabelDto,
  ) {
    return this.catalog.renameCategory(id, name);
  }

  @Delete('categories/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteCategory(@Param() { id }: CatalogIdDto) {
    return this.catalog.deleteCategory(id);
  }

  @Post('options')
  @HttpCode(HttpStatus.NO_CONTENT)
  createOption(@Body() { name }: CatalogLabelDto) {
    return this.catalog.createOption(name);
  }

  @Patch('options/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  renameOption(
    @Param() { id }: CatalogIdDto,
    @Body() { name }: CatalogLabelDto,
  ) {
    return this.catalog.renameOption(id, name);
  }

  @Post('options/:id/values')
  @HttpCode(HttpStatus.NO_CONTENT)
  createValue(
    @Param() { id }: CatalogIdDto,
    @Body() { name }: CatalogLabelDto,
  ) {
    return this.catalog.createValue(id, name);
  }

  @Patch('values/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  renameValue(
    @Param() { id }: CatalogIdDto,
    @Body() { name }: CatalogLabelDto,
  ) {
    return this.catalog.renameValue(id, name);
  }

  @Put('categories/:id/options')
  @HttpCode(HttpStatus.NO_CONTENT)
  allowOption(@Param() { id }: CatalogIdDto, @Body() option: CatalogIdDto) {
    return this.catalog.allowOption(id, option.id);
  }
}
