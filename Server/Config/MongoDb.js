import mongoose from "mongoose";

const connectDb = async () => {
    mongoose.connection.on('connected', ()=>{
        console.log('MongoDB connected successfully');
    });
    mongoose.connection.on('error', (err)=>{
        console.log('MongoDB connection failed', err);
    });
  await mongoose.connect(`${process.env.MONGODB_URI}/login-MERN`);

}
export default connectDb;