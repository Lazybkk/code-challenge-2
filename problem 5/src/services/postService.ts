import { PrismaClient } from '@prisma/client';
import prisma from '../config/database';
import { CreatePostInput, UpdatePostInput, QueryParams } from '../types';

export class PostService {
  constructor(private db: PrismaClient = prisma) {}
  async create(data: CreatePostInput) {
    return await this.db.post.create({
      data,
    });
  }

  async findAll(query: QueryParams) {
    const { page, limit, search, sort, order } = query;
    const skip = (page - 1) * limit;
    const take = Math.min(limit, 100); // Max 100 items per page

    // Build where clause for search
    // Note: SQLite doesn't support case-insensitive mode, so we use contains
    const where = search
      ? {
          OR: [
            { title: { contains: search } },
            { content: { contains: search } },
            { author: { contains: search } },
          ],
        }
      : {};

    // Get total count
    const total = await this.db.post.count({ where });

    // Get posts with pagination and sorting
    const posts = await this.db.post.findMany({
      where,
      skip,
      take,
      orderBy: {
        [sort]: order,
      },
    });

    return {
      data: posts,
      pagination: {
        page,
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async findById(id: number) {
    return await this.db.post.findUnique({
      where: { id },
    });
  }

  async update(id: number, data: UpdatePostInput) {
    return await this.db.post.update({
      where: { id },
      data,
    });
  }

  async delete(id: number) {
    return await this.db.post.delete({
      where: { id },
    });
  }
}

