import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

import type { AnalyticsFilter } from '../../dto/analytics-filter/analytics-filter.js';

@ValidatorConstraint({
  name: 'analyticsFilterValidator',
  async: false,
})
export class AnalyticsFilterValidator
  implements ValidatorConstraintInterface
{
  validate(_: unknown, args: ValidationArguments): boolean {
    const filter = args.object as AnalyticsFilter;

    const hasPeriod = filter.period !== undefined;
    const hasFrom = Boolean(filter.from);
    const hasTo = Boolean(filter.to);

    // Period and custom dates cannot be combined.
    if (hasPeriod) {
      return !hasFrom && !hasTo;
    }

    // Both custom dates must be provided together.
    // If neither is provided, all-time analytics are allowed.
    return hasFrom === hasTo;
  }

  defaultMessage(): string {
    return 'Use either a period or both from and to dates. Do not combine them.';
  }
}