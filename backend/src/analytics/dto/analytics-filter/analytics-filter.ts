import {
  IsDateString,
  IsIn,
  IsOptional,
  Validate,
} from 'class-validator';

import { AnalyticsFilterValidator } from '../../validators/analytics-filter.validator/analytics-filter.validator.js';

export class AnalyticsFilter {
  @IsOptional()
  @IsIn(['24h', '7d', '30d', 'all'])
  @Validate(AnalyticsFilterValidator)
  period?: '24h' | '7d' | '30d' | 'all';

  @IsOptional()
  @IsDateString()
  @Validate(AnalyticsFilterValidator)
  from?: string;

  @IsOptional()
  @IsDateString()
  @Validate(AnalyticsFilterValidator)
  to?: string;
}