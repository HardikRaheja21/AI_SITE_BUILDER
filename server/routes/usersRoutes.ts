import express from 'express';
import { createUser } from '../controllers/usersController.js';

const usersRouter = express.Router();

usersRouter.post('/users', createUser);

export default usersRouter;
