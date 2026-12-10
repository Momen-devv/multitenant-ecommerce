import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export const PLATFORM_REPORTS = [
  'overview',
  'stores-users',
  'subscriptions',
] as const;
export const OWNER_REPORTS = [
  'overview',
  'sales-orders',
  'products-inventory',
  'storefront',
] as const;
export type PlatformReport = (typeof PLATFORM_REPORTS)[number];
export type OwnerReport = (typeof OWNER_REPORTS)[number];

export class AnalysisQueryDto {
  @ApiPropertyOptional({ type: Number, enum: [7, 30, 90], default: 30 })
  @IsOptional()
  @IsIn([7, 30, 90])
  days: number = 30;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  zone?: string;

  @ApiPropertyOptional({ enum: ['online', 'cash_on_delivery'] })
  @IsOptional()
  @IsIn(['online', 'cash_on_delivery'])
  method?: 'online' | 'cash_on_delivery';

  @ApiPropertyOptional()
  @IsOptional()
  @Matches(/^[A-Za-z]{3}$/)
  currency?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Matches(/^[A-Za-z]{3}$/)
  chartCurrency?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Matches(/^[a-z][a-z0-9_-]{0,39}$/)
  table?: string;

  @ApiPropertyOptional({ default: 1, minimum: 1, maximum: 2147483647 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  page: number = 1;

  @ApiPropertyOptional({ enum: ['available', 'reserved', 'product'] })
  @IsOptional()
  @IsIn(['available', 'reserved', 'product'])
  stockSort?: 'available' | 'reserved' | 'product';

  @ApiPropertyOptional()
  @IsOptional()
  @Matches(/^[a-z][a-z_]{0,31}$/)
  segment?: string;

  @ApiPropertyOptional({ enum: ['0', '1'] })
  @IsOptional()
  @IsIn(['0', '1'])
  refresh?: '0' | '1';
}

export class AnalysisPeriodDto {
  @ApiProperty() zone: string;
  @ApiProperty() days: number;
  @ApiProperty() start: string;
  @ApiProperty() end: string;
  @ApiProperty() through: string;
}

export class AnalysisMetricDto {
  @ApiProperty() label: string;
  @ApiProperty({ type: Number, nullable: true }) value: number | null;
  @ApiProperty() definition: string;
  @ApiProperty({ enum: ['period', 'now'] }) scope: 'period' | 'now';
  @ApiPropertyOptional({ enum: ['number', 'percent', 'money'] })
  format?: 'number' | 'percent' | 'money';
  @ApiPropertyOptional() currency?: string;
  @ApiPropertyOptional() previous?: number;
  @ApiPropertyOptional() table?: string;
  @ApiPropertyOptional() segment?: string;
}

export class AnalysisPointDto {
  @ApiProperty() label: string;
  @ApiProperty() value: number;
  @ApiPropertyOptional() start?: string;
  @ApiPropertyOptional() end?: string;
  @ApiPropertyOptional() partial?: boolean;
  @ApiPropertyOptional() segment?: string;
}

export class AnalysisChartDto {
  @ApiProperty() title: string;
  @ApiProperty() description: string;
  @ApiProperty({ enum: ['bars', 'horizontal', 'line'] })
  kind: 'bars' | 'horizontal' | 'line';
  @ApiProperty({ type: [AnalysisPointDto] }) points: AnalysisPointDto[];
  @ApiPropertyOptional() currency?: string;
  @ApiPropertyOptional() table?: string;
}

export class AnalysisRowDto {
  @ApiProperty() id: string;
  @ApiProperty() label: string;
  @ApiProperty({ type: [String] }) cells: string[];
  @ApiPropertyOptional({ enum: ['store', 'subscription', 'order', 'product'] })
  target?: 'store' | 'subscription' | 'order' | 'product';
  @ApiPropertyOptional() storeId?: string;
  @ApiPropertyOptional() productId?: string;
}

export class AnalysisTableDto {
  @ApiProperty() id: string;
  @ApiProperty() title: string;
  @ApiProperty({ type: [String] }) columns: string[];
  @ApiProperty({ type: [AnalysisRowDto] }) rows: AnalysisRowDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() pageSize: number;
  @ApiPropertyOptional() segment?: string;
}

export class AnalysisReportDto {
  @ApiProperty() builtAt: string;
  @ApiProperty({ type: AnalysisPeriodDto }) period: AnalysisPeriodDto;
  @ApiProperty({ type: [AnalysisMetricDto] }) metrics: AnalysisMetricDto[];
  @ApiProperty({ type: [AnalysisChartDto] }) charts: AnalysisChartDto[];
  @ApiProperty({ type: [AnalysisTableDto] }) tables: AnalysisTableDto[];
  @ApiProperty({ type: [String] }) coverage: string[];
  @ApiPropertyOptional() coverageNotice?: string;
  @ApiProperty({ type: [String] }) currencies: string[];
  @ApiPropertyOptional({ type: [String] }) chartCurrencies?: string[];
  @ApiPropertyOptional() currency?: string;
}

export class AnalysisSubscriptionDto {
  @ApiProperty() id: string;
  @ApiProperty() plan: string;
  @ApiProperty() interval: string;
  @ApiProperty() status: string;
  @ApiProperty({ type: String, nullable: true }) periodEnd: string | null;
  @ApiProperty({ type: String, nullable: true }) cancelAt: string | null;
  @ApiProperty() cancelAtPeriodEnd: boolean;
}

export class AnalysisSubscriptionDetailDto {
  @ApiProperty({ type: AnalysisSubscriptionDto, nullable: true })
  subscription: AnalysisSubscriptionDto | null;
}
