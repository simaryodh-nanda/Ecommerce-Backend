import { BadRequestException, type PipeTransform } from '@nestjs/common';
import type { ZodType } from 'zod';

export class ZodPipe implements PipeTransform {
  constructor(private readonly schema: ZodType) {}

  transform(value: unknown) {
    const inputValue = this.schema.safeParse(value);

    if (!inputValue.success) {

      throw new BadRequestException({ code: 'VALIDATION_ERROR', issues: inputValue.error.issues });
    }
    return inputValue.data;
  }
}
