import { Users } from '@prisma/client';

export type ICreateUserResponse = Omit<Users, 'password'>;
