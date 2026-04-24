import express from "express"
import cors from "cors"
import fileRoutes from './routes/fileRouter.js'

const PORT = 3000;

const app = express()

app.use(cors({ origin: "http://localhost:5173" }))
app.use(express.json())
app.use("/public", express.static("public"));

app.use('/api', fileRoutes);

app.get('/', (req, res) => {
    res.send("Server running")
})

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})