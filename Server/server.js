import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import cookieParser from 'cookie-parser';
import connectDb from './Config/MongoDb.js';
import authRouter from './Routes/AuthRoutes.js';
import userRouter from './Routes/userRoutes.js';


const app = express();
const PORT = process.env.PORT || 5000;
connectDb();

const allowedOrigins = ['http://localhost:5173'];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());
//api endpoints
app.get('/', (req, res)=>{
    res.send('API is running....!!!');
});
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);


app.listen(PORT, ()=>{
    console.log(`Server is running on port ${PORT}`);
});