import { BadRequestException, type PipeTransform } from '@nestjs/common';
import { isValidObjectId } from 'mongoose';

export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(v: string) {
    if (!isValidObjectId(v)) throw new BadRequestException('Invalid id');
    return v;
  }
}
