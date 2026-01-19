import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class UserService {
  static async getAllUsers() {
    return await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getUserById(id) {
    return await prisma.user.findUnique({
      where: { id: parseInt(id) },
    });
  }

  static async createUser(data) {
    return await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone || null,
      },
    });
  }

  static async updateUser(id, data) {
    return await prisma.user.update({
      where: { id: parseInt(id) },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.email && { email: data.email }),
        ...(data.phone !== undefined && { phone: data.phone }),
      },
    });
  }

  static async deleteUser(id) {
    return await prisma.user.delete({
      where: { id: parseInt(id) },
    });
  }
}

export default prisma;
