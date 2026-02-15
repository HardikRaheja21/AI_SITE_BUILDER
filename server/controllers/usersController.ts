import { Request, Response } from 'express';
import { randomUUID } from 'crypto';
import prisma from '../lib/prisma.js';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, email } = req.body as { name?: unknown; email?: unknown };

    if (typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters long' });
    }

    if (typeof email !== 'string' || !emailRegex.test(email.trim())) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.create({
      data: {
        id: randomUUID(),
        name: normalizedName,
        email: normalizedEmail,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    return res.status(201).json(user);
  } catch (error: any) {
    console.log(error.code || error.message);
    return res.status(500).json({ message: error.message });
  }
};
