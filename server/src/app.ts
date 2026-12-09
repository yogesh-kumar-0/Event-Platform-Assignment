import cors from 'cors'
import cookieParser from 'cookie-parser'
import express from 'express'
import helmet from 'helmet'
import { env } from './config/env.js'
import { configurePassport } from './config/passport.js'
import { passport } from './config/passport.js'
import authRoutes from './routes/auth.routes.js'
import { errorHandler } from './middleware/error.middleware.js'

configurePassport()
export const app = express()
app.use(helmet())
app.use(cors({ origin: env.clientUrl, credentials: true }))
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
app.use(passport.initialize())
app.get('/api/health', (_req, res) => res.json({ success: true, service: 'event-platform-api' }))
app.use('/api/auth', authRoutes)
app.use(errorHandler)
