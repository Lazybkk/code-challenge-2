import { Request, Response } from 'express';
import { PostService } from '../services/postService';
import { createPostSchema, updatePostSchema, queryParamsSchema } from '../types';

const postService = new PostService();

export class PostController {
  async create(req: Request, res: Response) {
    try {
      const validatedData = createPostSchema.parse(req.body);
      const post = await postService.create(validatedData);
      res.status(201).json(post);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ error: 'Validation error', details: error.errors });
        return;
      }
      res.status(500).json({ error: 'Internal server error', message: error.message });
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const validatedQuery = queryParamsSchema.parse(req.query);
      const result = await postService.findAll(validatedQuery);
      res.status(200).json(result);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ error: 'Invalid query parameters', details: error.errors });
        return;
      }
      res.status(500).json({ error: 'Internal server error', message: error.message });
    }
  }

  async findById(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid ID format' });
        return;
      }

      const post = await postService.findById(id);
      if (!post) {
        res.status(404).json({ error: 'Post not found' });
        return;
      }

      res.status(200).json(post);
    } catch (error: any) {
      res.status(500).json({ error: 'Internal server error', message: error.message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid ID format' });
        return;
      }

      const validatedData = updatePostSchema.parse(req.body);
      const post = await postService.update(id, validatedData);
      res.status(200).json(post);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ error: 'Validation error', details: error.errors });
        return;
      }
      if (error.code === 'P2025') {
        res.status(404).json({ error: 'Post not found' });
        return;
      }
      res.status(500).json({ error: 'Internal server error', message: error.message });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid ID format' });
        return;
      }

      await postService.delete(id);
      res.status(204).send();
    } catch (error: any) {
      if (error.code === 'P2025') {
        res.status(404).json({ error: 'Post not found' });
        return;
      }
      res.status(500).json({ error: 'Internal server error', message: error.message });
    }
  }
}

