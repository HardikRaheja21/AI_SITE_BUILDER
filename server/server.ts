import express, { Request, Response } from 'express';
import 'dotenv/config';
import cors, { CorsOptions } from 'cors';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './lib/auth.js';
import userRouter from './routes/userRoutes.js';
import projectRouter from './routes/projectRoutes.js';
import { stripeWebhook } from './controllers/stripeWebhook.js';
import usersRouter from './routes/usersRoutes.js';

const app = express();

const port = 3000;

const trustedOrigins = (process.env.TRUSTED_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests (no Origin header) and trusted frontend origins.
    if (!origin || trustedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

const authHandler = toNodeHandler(auth);

app.use(cors(corsOptions))
app.post('/api/stripe', express.raw({type: 'application/json'}), stripeWebhook)

app.use(express.json({limit: '50mb'}))

// Compatibility route for clients posting to /api/auth/signup.
app.post('/api/auth/signup', async (req: Request, res: Response) => {
  try {
    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json({ message: 'Invalid request body' });
    }

    // Better Auth email sign-up endpoint is /api/auth/sign-up/email.
    (req as any).url = '/api/auth/sign-up/email';
    return authHandler(req, res);
  } catch (error: any) {
    console.log(error.code || error.message);
    return res.status(500).json({ message: error.message });
  }
});

app.all('/api/auth/{*any}', authHandler);

app.get('/', (req: Request, res: Response) => {
    res.send('Server is Live!');
});
app.use('/api', usersRouter);
app.use('/api/user', userRouter);
app.use('/api/project', projectRouter);


app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});
