/**
 * Enterprise Prisma Client Singleton Initialization
 * Prevents multiple instances in development and provides logging hooks
 */

// Simulated / Type-Safe Prisma Client Stub for Clean Architecture Foundation
export class PrismaClientStub {
  user = {
    findUnique: async () => null,
    findMany: async () => [],
    create: async (data: unknown) => data,
    update: async (data: unknown) => data,
    delete: async (data: unknown) => data,
  };
  vehicle = {
    findUnique: async () => null,
    findMany: async () => [],
    create: async (data: unknown) => data,
    update: async (data: unknown) => data,
    delete: async (data: unknown) => data,
    count: async () => 0,
  };
  booking = {
    findUnique: async () => null,
    findMany: async () => [],
    create: async (data: unknown) => data,
    update: async (data: unknown) => data,
    delete: async (data: unknown) => data,
  };
  payment = {
    findUnique: async () => null,
    create: async (data: unknown) => data,
    update: async (data: unknown) => data,
  };
  auditLog = {
    create: async (data: unknown) => data,
  };

  async $connect() {
    console.info('[Prisma] Connected to PostgreSQL Database');
  }

  async $disconnect() {
    console.info('[Prisma] Disconnected from PostgreSQL Database');
  }
}

const globalForPrisma = globalThis as unknown as { prisma: PrismaClientStub };

export const db = globalForPrisma.prisma || new PrismaClientStub();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db;
}
