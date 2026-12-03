import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ type: String, required: true, enum: ['customer', 'admin'], default: 'customer' }) type: string;
  @Prop({ type: String, trim: true }) name?: string;
  @Prop({ type: String, lowercase: true, trim: true }) email?: string;
  @Prop({ type: String }) phone?: string;
  @Prop({ type: String, select: false }) passwordHash?: string;
  @Prop({ type: String }) googleId?: string;
  @Prop({ type: [Types.ObjectId], ref: 'Role', default: [] }) roleIds: Types.ObjectId[];
  @Prop({ type: String, enum: ['active', 'suspended', 'deleted'], default: 'active' }) status: string;
  @Prop({ type: Date }) phoneVerifiedAt?: Date;
  @Prop({ type: Date }) emailVerifiedAt?: Date;
  @Prop({ type: Date }) lastLoginAt?: Date;
  @Prop({ type: Date }) deletedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

for (const field of ['email', 'phone', 'googleId'] as const) {
  UserSchema.index({[field]: 1}, 
    {
      unique: true,
      partialFilterExpression: {
        [field]: { $type: 'string' }
      }
    },
  )
}