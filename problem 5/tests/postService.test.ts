import { PostService } from '../src/services/postService';
import { prisma } from './setup';

describe('PostService', () => {
  let postService: PostService;

  beforeEach(async () => {
    // Clean up before each test
    await prisma.post.deleteMany();
    // Create service with test database prisma instance
    postService = new PostService(prisma);
  });

  afterEach(async () => {
    // Clean up after each test
    await prisma.post.deleteMany();
  });

  describe('create', () => {
    it('should create a new post', async () => {
      const postData = {
        title: 'Test Post',
        content: 'Test Content',
        author: 'Test Author',
      };

      const post = await postService.create(postData);

      expect(post).toHaveProperty('id');
      expect(post.title).toBe(postData.title);
      expect(post.content).toBe(postData.content);
      expect(post.author).toBe(postData.author);
      expect(post).toHaveProperty('createdAt');
      expect(post).toHaveProperty('updatedAt');
    });
  });

  describe('findAll', () => {
    beforeEach(async () => {
      // Create test posts
      await prisma.post.createMany({
        data: [
          { title: 'Post 1', content: 'Content 1', author: 'Author 1' },
          { title: 'Post 2', content: 'Content 2', author: 'Author 2' },
          { title: 'Post 3', content: 'Content 3', author: 'Author 1' },
        ],
      });
    });

    it('should return all posts with pagination', async () => {
      const result = await postService.findAll({
        page: 1,
        limit: 10,
        sort: 'createdAt',
        order: 'desc',
      });

      expect(result.data).toHaveLength(3);
      expect(result.pagination.total).toBe(3);
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.limit).toBe(10);
    });

    it('should paginate results correctly', async () => {
      const result = await postService.findAll({
        page: 1,
        limit: 2,
        sort: 'createdAt',
        order: 'desc',
      });

      expect(result.data).toHaveLength(2);
      expect(result.pagination.total).toBe(3);
      expect(result.pagination.totalPages).toBe(2);
    });

    it('should search posts by title', async () => {
      const result = await postService.findAll({
        page: 1,
        limit: 10,
        search: 'Post 1',
        sort: 'createdAt',
        order: 'desc',
      });

      expect(result.data.length).toBeGreaterThanOrEqual(1);
      expect(result.data[0].title).toContain('Post 1');
    });

    it('should search posts by author', async () => {
      const result = await postService.findAll({
        page: 1,
        limit: 10,
        search: 'Author 1',
        sort: 'createdAt',
        order: 'desc',
      });

      expect(result.data.length).toBeGreaterThanOrEqual(2);
      expect(result.data.every((p) => p.author.includes('Author 1'))).toBe(true);
    });

    it('should respect max limit of 100', async () => {
      const result = await postService.findAll({
        page: 1,
        limit: 200,
        sort: 'createdAt',
        order: 'desc',
      });

      expect(result.pagination.limit).toBe(100);
    });
  });

  describe('findById', () => {
    it('should find a post by id', async () => {
      const created = await prisma.post.create({
        data: {
          title: 'Test Post',
          content: 'Test Content',
          author: 'Test Author',
        },
      });

      const post = await postService.findById(created.id);

      expect(post).not.toBeNull();
      expect(post?.id).toBe(created.id);
      expect(post?.title).toBe('Test Post');
    });

    it('should return null for non-existent post', async () => {
      const post = await postService.findById(99999);
      expect(post).toBeNull();
    });
  });

  describe('update', () => {
    it('should update a post', async () => {
      const created = await prisma.post.create({
        data: {
          title: 'Original Title',
          content: 'Original Content',
          author: 'Original Author',
        },
      });

      const updated = await postService.update(created.id, {
        title: 'Updated Title',
        content: 'Updated Content',
      });

      expect(updated.title).toBe('Updated Title');
      expect(updated.content).toBe('Updated Content');
      expect(updated.author).toBe('Original Author'); // Should not change
      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(created.updatedAt.getTime());
    });

    it('should throw error for non-existent post', async () => {
      await expect(
        postService.update(99999, { title: 'New Title' })
      ).rejects.toThrow();
    });
  });

  describe('delete', () => {
    it('should delete a post', async () => {
      const created = await prisma.post.create({
        data: {
          title: 'To Delete',
          content: 'Content',
          author: 'Author',
        },
      });

      await postService.delete(created.id);

      const post = await postService.findById(created.id);
      expect(post).toBeNull();
    });

    it('should throw error for non-existent post', async () => {
      await expect(postService.delete(99999)).rejects.toThrow();
    });
  });
});
