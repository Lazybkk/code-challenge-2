import { Router } from 'express';
import { PostController } from '../controllers/postController';

const router = Router();
const postController = new PostController();

// CRUD routes
router.post('/', (req, res) => postController.create(req, res));
router.get('/', (req, res) => postController.findAll(req, res));
router.get('/:id', (req, res) => postController.findById(req, res));
router.put('/:id', (req, res) => postController.update(req, res));
router.delete('/:id', (req, res) => postController.delete(req, res));

export default router;

