/* 
  User Authentication Middleware
How user will send the user id and otp to the server to verify the account
1. User will send the user id and otp in the request body to the server
2. Server will check if the user id and otp are present in the request body

i will get user id from the userID from the token and the token is stored in the cookie and the otp is sent by the user in the request body
3. If the user id and otp are present in the request body then server will check if the user exists in the database or not
4. If the user exists in the database then server will check if the otp is valid or not
5. If the otp is valid then server will check if the otp is expired or not
6. If the otp is not expired then server will verify the user account and return success response to the client
7. If any of the above conditions fail then server will return error response to the client

so we need to create a middleware function which will get cookie and from that cookie it will find the token and from that token it will find the userId and userId will be added to the request body and then it will call the next function to execute the controller function
*/

import jwt from 'jsonwebtoken';

const userAuth = async (req, res, next) => {
  const { token } = req.cookies;
  // if token is not available
  if (!token) {
    return res.json({
      success: false,
      message: 'Not Authorized, Please login again',
    });
  }

  // if token is available
  try {
    // 1. first decode the token that getting from the cookies
    const decodeToken = jwt.verify(token, process.env.JWT_SECRET);

    // now from this decodeToken need to find the userId 
    if (!decodeToken.id) {
      return res.json({ success: false, message: 'Not Authorized. Login Again' });
    }

    if (!req.body || typeof req.body !== 'object') {
      req.body = {};
    }

    req.body.userId = decodeToken.id;
    return next();

  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

export default userAuth;
