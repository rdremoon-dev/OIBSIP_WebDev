import mongoose from 'mongoose';

// 1
const connectDB = async () =>{

  // adding event for when server conneted with the database message will be printed on the console

  mongoose.connection.on('connected',()=>{
    console.log(`Database connected`);
  })

await mongoose.connect(`${process.env.MONGODB_URL}/login-auth`);
}

export default connectDB;

// use this function in server.js to connect to the database before starting the server. 
// add this after port variable declaration in server.js