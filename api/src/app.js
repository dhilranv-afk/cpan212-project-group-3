import express from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import helmet from 'helmet';

import authRouter from './routes/auth.js';
import goalsRouter from './routes/goals.js';
import booksRouter from './routes/books.js';
import entriesRouter from './routes/entries.js';
import { notFound, errorHandler } from './middleware/errors.js';

if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing from api/.env');
}

if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing from api/.env');
}

const app = express();
app.set('trust proxy', 1);

const sessionStore = MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    collectionName: 'sessions',
    ttl: 14 * 24 * 60 * 60,
});

app.use(helmet());

app.use(express.json({ limit: '100kb' }));

app.use(
    session({
        name: 'pageturner.sid',
        secret: process.env.SESSION_SECRET,
        store: sessionStore,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 14 * 24 * 60 * 60 * 1000,
        },
    })
);

// API routes
app.use('/api/auth', authRouter);
app.use('/api/goals', goalsRouter);
app.use('/api/books', booksRouter);
app.use('/api/entries', entriesRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
