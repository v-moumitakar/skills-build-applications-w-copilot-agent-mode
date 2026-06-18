import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import mongoose from 'mongoose'

dotenv.config()

const app = express()
const port = Number(process.env.PORT ?? 8000)
const mongoUri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/octofit_db'
const codespaceName = process.env.CODESPACE_NAME
const baseUrl = codespaceName
  ? `https://${codespaceName}-8000.app.github.dev`
  : 'http://localhost:8000'

app.use(cors())
app.use(express.json())

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    service: 'octofit-tracker-backend',
    baseUrl,
    mongo: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})

const startServer = async () => {
  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    })
    console.log(`MongoDB connected at ${mongoUri}`)
  } catch (error) {
    console.error('MongoDB connection failed. Starting API without a live database connection.', error)
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`OctoFit backend listening on ${baseUrl}`)
  })
}

void startServer()