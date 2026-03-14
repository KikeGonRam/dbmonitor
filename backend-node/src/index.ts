import 'dotenv/config'
import app from './app'

const PORT = process.env.PORT ?? 4000

app.listen(PORT, () => {
  console.log(` DBMonitor API running on http://localhost:${PORT}`)
  console.log(`   ENV: ${process.env.NODE_ENV ?? 'development'}`)
})
