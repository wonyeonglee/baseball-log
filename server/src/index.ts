import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

// 헬스체크
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// 라우터 (나중에 추가)
// app.use('/api/teams', teamsRouter)
// app.use('/api/games', gamesRouter)
// app.use('/api/diary', diaryRouter)
import teamsRouter from './routes/teams'
import gamesRouter from './routes/games'
import diaryRouter from './routes/diary'
import authRouter from './routes/auth'
import standingsRouter from './routes/standings'

app.use('/api/auth', authRouter)
app.use('/api/teams', teamsRouter)
app.use('/api/games', gamesRouter)
app.use('/api/diary', diaryRouter)
app.use('/api/standings', standingsRouter)
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})

export default app
