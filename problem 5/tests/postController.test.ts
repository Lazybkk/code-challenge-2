import request from 'supertest';
import app from '../src/app';
import { prisma } from './setup';

describe('PostController', () => {
  beforeEach(async () => {
    // Clean up before each test
    await prisma.post.deleteMany();
  });

  afterEach(async () => {
    // Clean up after each test
    await prisma.post.deleteMany();
  });

  describe('POST /api/posts', () => {
    it('should create a new post', async () => {
      const postData = {
        title: 'Test Post',
        content: 'Test Content',
        author: 'Test Author',
      };

      const response = await request(app)
        .post('/api/posts')
        .send(postData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe(postData.title);
      expect(response.body.content).toBe(postData.content);
      expect(response.body.author).toBe(postData.author);
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/api/posts')
        .send({ title: 'Only Title' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('Validation error');
    });

    it('should return 400 for invalid data types', async () => {
      const response = await request(app)
        .post('/api/posts')
        .send({
          title: 123, // Invalid type
          content: 'Content',
          author: 'Author',
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for title too long', async () => {
      const response = await request(app)
        .post('/api/posts')
        .send({
          title: 'a'.repeat(201), // Too long
          content: 'Content',
          author: 'Author',
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/posts', () => {
    beforeEach(async () => {
      await prisma.post.createMany({
        data: [
          { title: 'Post 1', content: 'Content 1', author: 'Author 1' },
          { title: 'Post 2', content: 'Content 2', author: 'Author 2' },
          { title: 'Post 3', content: 'Content 3', author: 'Author 1' },
        ],
      });
    });

    it('should return all posts', async () => {
      const response = await request(app)
        .get('/api/posts')
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('pagination');
      expect(response.body.data).toHaveLength(3);
    });

    it('should paginate results', async () => {
      const response = await request(app)
        .get('/api/posts?page=1&limit=2')
        .expect(200);

      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(2);
      expect(response.body.pagination.total).toBe(3);
    });

    it('should search posts', async () => {
      const response = await request(app)
        .get('/api/posts?search=Post 1')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].title).toBe('Post 1');
    });

    it('should sort posts', async () => {
      const response = await request(app)
        .get('/api/posts?sort=title&order=asc')
        .expect(200);

      expect(response.body.data[0].title).toBe('Post 1');
      expect(response.body.data[1].title).toBe('Post 2');
    });

    it('should return 400 for invalid query parameters', async () => {
      const response = await request(app)
        .get('/api/posts?page=invalid')
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/posts/:id', () => {
    it('should return a post by id', async () => {
      const created = await prisma.post.create({
        data: {
          title: 'Test Post',
          content: 'Test Content',
          author: 'Test Author',
        },
      });

      const response = await request(app)
        .get(`/api/posts/${created.id}`)
        .expect(200);

      expect(response.body.id).toBe(created.id);
      expect(response.body.title).toBe('Test Post');
    });

    it('should return 404 for non-existent post', async () => {
      const response = await request(app)
        .get('/api/posts/99999')
        .expect(404);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('Post not found');
    });

    it('should return 400 for invalid id format', async () => {
      const response = await request(app)
        .get('/api/posts/invalid')
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('PUT /api/posts/:id', () => {
    it('should update a post', async () => {
      const created = await prisma.post.create({
        data: {
          title: 'Original Title',
          content: 'Original Content',
          author: 'Original Author',
        },
      });

      const response = await request(app)
        .put(`/api/posts/${created.id}`)
        .send({
          title: 'Updated Title',
          content: 'Updated Content',
        })
        .expect(200);

      expect(response.body.title).toBe('Updated Title');
      expect(response.body.content).toBe('Updated Content');
      expect(response.body.author).toBe('Original Author');
    });

    it('should return 404 for non-existent post', async () => {
      const response = await request(app)
        .put('/api/posts/99999')
        .send({ title: 'New Title' })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid data', async () => {
      const created = await prisma.post.create({
        data: {
          title: 'Test',
          content: 'Content',
          author: 'Author',
        },
      });

      const response = await request(app)
        .put(`/api/posts/${created.id}`)
        .send({ title: '' }) // Invalid: empty string
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('DELETE /api/posts/:id', () => {
    it('should delete a post', async () => {
      const created = await prisma.post.create({
        data: {
          title: 'To Delete',
          content: 'Content',
          author: 'Author',
        },
      });

      await request(app)
        .delete(`/api/posts/${created.id}`)
        .expect(204);

      // Verify it's deleted
      const response = await request(app)
        .get(`/api/posts/${created.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent post', async () => {
      const response = await request(app)
        .delete('/api/posts/99999')
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid id format', async () => {
      const response = await request(app)
        .delete('/api/posts/invalid')
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status');
      expect(response.body.status).toBe('ok');
    });
  });
});
