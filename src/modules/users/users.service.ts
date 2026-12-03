import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as argon2 from 'argon2';
import { Model } from 'mongoose';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';
import { User, type UserDocument } from './schemas/user.schema.js';

const notDeleted = { status: { $ne: 'deleted' } };

const isDuplicateKey = (e: unknown): boolean =>
  typeof e === 'object' && e !== null && (e as { code?: number }).code === 11000;

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly users: Model<UserDocument>) {}

  async create(dto: CreateUserDto) {
    const { password, ...rest } = dto;
    try {
      const user = await this.users.create({
        ...rest,
        type: 'customer', // never taken from the client
        passwordHash: password ? await argon2.hash(password, { type: argon2.argon2id }) : undefined,
      });
      const { passwordHash: _omit, ...safe } = user.toObject();
      return safe;
    } catch (e) {
      if (isDuplicateKey(e)) throw new ConflictException('Phone or email already in use');
      throw e;
    }
  }

  async findAll(page: number, limit: number) {
    const [items, total] = await Promise.all([
      this.users
        .find(notDeleted)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.users.countDocuments(notDeleted),
    ]);
    return { items, total, page, limit };
  }

  async findOne(id: string) {
    const user = await this.users.findOne({ _id: id, ...notDeleted }).lean();
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async update(id: string, dto: UpdateUserDto) {
    try {
      const user = await this.users
        .findOneAndUpdate({ _id: id, ...notDeleted }, { $set: dto }, { new: true })
        .lean();
      if (!user) throw new NotFoundException('User not found');
      return user;
    } catch (e) {
      if (isDuplicateKey(e)) throw new ConflictException('Email already in use');
      throw e;
    }
  }

  /** Soft delete: keep the row (orders will reference it) and free the unique fields. */
  async remove(id: string) {
    const res = await this.users.updateOne(
      { _id: id, ...notDeleted },
      {
        $set: { status: 'deleted', deletedAt: new Date() },
        $unset: { phone: '', email: '', googleId: '', passwordHash: '' },
      },
    );
    if (res.matchedCount === 0) throw new NotFoundException('User not found');
  }
}
