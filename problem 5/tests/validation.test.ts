import { createPostSchema, updatePostSchema, queryParamsSchema } from '../src/types';

describe('Validation Schemas', () => {
  describe('createPostSchema', () => {
    it('should validate correct post data', () => {
      const validData = {
        title: 'Test Title',
        content: 'Test Content',
        author: 'Test Author',
      };

      const result = createPostSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validData);
      }
    });

    it('should reject missing title', () => {
      const invalidData = {
        content: 'Test Content',
        author: 'Test Author',
      };

      const result = createPostSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject missing content', () => {
      const invalidData = {
        title: 'Test Title',
        author: 'Test Author',
      };

      const result = createPostSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject missing author', () => {
      const invalidData = {
        title: 'Test Title',
        content: 'Test Content',
      };

      const result = createPostSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject title too long', () => {
      const invalidData = {
        title: 'a'.repeat(201),
        content: 'Test Content',
        author: 'Test Author',
      };

      const result = createPostSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject empty title', () => {
      const invalidData = {
        title: '',
        content: 'Test Content',
        author: 'Test Author',
      };

      const result = createPostSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('updatePostSchema', () => {
    it('should validate partial update data', () => {
      const validData = {
        title: 'Updated Title',
      };

      const result = updatePostSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should accept empty object (no updates)', () => {
      const result = updatePostSchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it('should reject invalid title length', () => {
      const invalidData = {
        title: 'a'.repeat(201),
      };

      const result = updatePostSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('queryParamsSchema', () => {
    it('should validate correct query parameters', () => {
      const validParams = {
        page: '1',
        limit: '10',
        search: 'test',
        sort: 'title',
        order: 'asc',
      };

      const result = queryParamsSchema.safeParse(validParams);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(10);
        expect(result.data.search).toBe('test');
        expect(result.data.sort).toBe('title');
        expect(result.data.order).toBe('asc');
      }
    });

    it('should use default values for missing parameters', () => {
      const result = queryParamsSchema.safeParse({});
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(10);
        expect(result.data.sort).toBe('createdAt');
        expect(result.data.order).toBe('desc');
      }
    });

    it('should reject invalid page format', () => {
      const invalidParams = {
        page: 'invalid',
      };

      const result = queryParamsSchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
    });

    it('should reject invalid sort field', () => {
      const invalidParams = {
        sort: 'invalidField',
      };

      const result = queryParamsSchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
    });

    it('should reject invalid order', () => {
      const invalidParams = {
        order: 'invalid',
      };

      const result = queryParamsSchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
    });
  });
});

