import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';
import transporter from '../config/nodemailer.js';

// 1. Register function
export const register = async (req, res) => {
  // get the data from the request body(1st step)
  const { name, email, password } = req.body ?? {};

  // check if all the required fields data are present (2nd step)
  if (!name || !email || !password) {
    return res.json({ success: false, message: 'Missing Details' });
  }

  // if the data is present then it will execute the further code(3rd step)
  try {
    // step 4: check if the user already exists in the database
    const existingUser = await userModel.findOne({ email });

    if (existingUser) {
      return res.json({ success: false, message: 'User already exist' });
    }

    // step 5: encrypt the password using bcryptjs
    const hashedPassword = await bcrypt.hash(password, 10);

    // step 6 : save a new user to the database
    const user = new userModel({ name, email, password: hashedPassword });

    await user.save();

    // step 7: generate a JWT token for the user
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    // step 8: send the response to the client using cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // step 9: send a verification email to the user

    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: 'Verify your email',
      text: `Welcome to our application.Your account has been created with this email id: ${email}` 
      /*text: `Welcome ${user.name}, please verify your email by clicking the following link: ${process.env.CLIENT_URL}/verify/${token}`*/
    }

    await transporter.sendMail(mailOptions);

    // after that return the response to the client
    return res.json({ success: true });

  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};



// 2. Login function
export const login = async (req, res) => {
  // 1. get the data from the request body
  const {email, password} = req.body;
  // 2. check if the required fields are present
  if(!email){
    return res.json({success:false, message:'Email is required'});
  }
  if(!password){
    return res.json({success:false, message:'Password is required'});
  }

  // 3. if the data is present then it will execute the further code
  try {
    // 4. check if the user exists in the database
const user =  await userModel.findOne({email});
if(!user){
  return res.json({success:false, message:'User does not exist'});
}

// 5. if the user exists then check if the password is correct
const isMatch = await bcrypt.compare(password, user.password)

if(!isMatch){
  return res.json({success: false, message:'Invalid password'});
}

// 6. if the password is correct then generate a JWT token for the user

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

  
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });


  // after that return the response to the client
  return res.json({success:true})
    
  } catch (error) {
  return res.json({success:false, message:error.message})
  }
};

// Logout Function
export const logout = async (req, res)=>{
  try {
    // 1. clear the cookie from the response
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
    })


    return res.json({success:true, message:"Logged Out"});
  } catch (error) {
    return res.json({success:false, message:error.message})
  }
}


export const sendVerifyOtp = async (req, res) => {

  try {
    // 1. get the user id to verify the email
    const {userId} = req.body;

    // after getting id check if the user exists in the database
    const user = await userModel.findById(userId);
    if (!user) {
      return res.json({ success: false, message: 'User does not exist' });
    }

    // 2. if the user exists then send a verification email to the user

    if(user.isAccountVerified){
return res.json({success:false, message:'Account is already verified'});
    }

    // if account is not verified then here i will create a random otp and send it to the user email
    const otp = String(Math.floor(100000 + Math.random() * 900000));

    // save the otp to the database
    user.verifyOtp = otp;
    user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000;

    // to save the user in the database so just add 
    await user.save();

    // send the email where the otp will be sent to the user email
    const mailOption = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: 'Verify your email',
      text: `Your OTP is ${otp}. Verify your account using this OTP. It will expire in 24 hours.`,
    }

    // send the eail using the transporter
    await transporter.sendMail(mailOption);

    //after here add the response 
    res.json({success:true, message:'Verification OTP sent to your email. Please check your email to verify your account.'})

  } catch (error) {
    res.json({success: false, message:error.message})
  }

 }

// here i will create a controller function to get otp and verify the user account using the otp and user id
//  to get otp verify function
export const verifyEmail = async (req, res)=>{
  // 1. get the user id and otp from the request body
const {userId, otp} = req.body;

// now i need to check if the user id and otp are present in the request body

if(!userId || !otp){
  return res.json({success:false, message:'User id and OTP are required'});
}

// if userid and otp are exist the it execute the further code
try {
  // here i have to find the user from the userID 
  const user = await userModel.findById(userId);

  // check if the user exists in the database
  if(!user){
    return res.json({success:false, message:'User does not exist'});
  }

  // if user exists then have to verify the otp 
  if(user.verifyOtp === '' || user.verifyOtp !==otp){
    return res.json({success:false, message:'Invalid OTP'});
  }

  // if the otp is valid then check if the otp is expired or not
  if (user.verifyOtpExpireAt < Date.now()) {
    return res.json({ success: false, message: 'OTP has expired' });
  }

  // if the otp is valid and not expired then verify the user account
  user.isAccountVerified = true;
  user.verifyOtp = '';
  user.verifyOtpExpireAt = 0;
// to save the user in the database so just add
await user.save();

// after return response
return res.json({success:true, message:'Account verified successfully'});

} catch (error) {
  return res.json({success:false, message:error.message})
}

}


// creating a API that will check user is already logged in or not

export const isAuthenticated = async (req, res) => {
  try{
    // 
   return res.json({success:true});
  }catch(error){
    return res.json({success:false, message:error.message})
  }
}

// Send Password Reset OTP

export const sendResetOtp = async(req, res) => {
  const {email} = req.body;
  if(!email){
    return res.json({success:false, message:'Email is required'});
  }

  try{
    // 1. find the user from the given email
    const user = await userModel.findOne({email});
    if(!user){
      return res.json({success:false, message:'User does not exist'});
    }

      const otp = String(Math.floor(100000 + Math.random() * 900000));

      // save the password reset otp to the database
      user.resetOtp = otp;
      user.resetOtpExpireAt = Date.now() + 15 * 60 * 1000;

      // to save the user in the database so just add
      await user.save();

      // send the email where the password reset otp will be sent to the user email
      const mailOption = {
        from: process.env.SENDER_EMAIL,
        to: user.email,
        subject: 'Password Reset OTP',
        text: `Your OTP for resetting your password is ${otp}. Use this OTP to proceed with resetting your password`,
      };

      // send the password reset otp using the transporter
      await transporter.sendMail(mailOption);

      return res.json({success: true, message: 'OTP sent to your email'});
  }catch(error){
    return res.json({success:false, message:error.message})
  }

}


// Reset User Password

export const resetPassword = async(req, res) => {
  const {email, otp, newPassword} = req.body;

  if(!email || !otp || !newPassword){
    return res.json({success:false, message:'Email, OTP, and New Password are required'});
  }

  try{
    // 1. find the user from the given email
    const user = await userModel.findOne({email});
    if(!user){
      return res.json({success:false, message:'User does not exist'});
    }

    // if user exists
    if(user.resetOtp === '' || user.resetOtp !==otp){
      return res.json({success:false, message:'Invalid OTP'});
    }

    // if otp is matched then check for expiry
    if(user.resetOtpExpireAt < Date.now()){
      return res.json({success:false, message:'OTP has expired'});
    }

    // if otp is not expired and valid then have to update the user password

    // first ecrypt the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    user.resetOtp = '';
    user.resetOtpExpireAt = 0;

    await user.save();
    return res.json({success:true, message:'Password reset successfully'});

  }catch(error){
    return res.json({success:false, message:error.message})
  }

}