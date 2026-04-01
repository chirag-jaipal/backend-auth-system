import {
  sendResetPasswordEmail,
  sendVerificationEmail,
} from "../../common/config/email.js";
import ApiError from "../../common/utils/api-error.js";
import {
  generateResetToken,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  generateVerificationToken,
} from "../../common/utils/jwt.utils.js";
import User from "./auth.model.js";
import crypto from "crypto";

const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

// Register User Service
const register = async ({ name, email, password, role }) => {
  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict("Email already exists");

  const { rawToken, hashedToken } = generateVerificationToken();

  const user = await User.create({
    name,
    email,
    password,
    role,
    verificationToken: hashedToken,
    verificationTokenExpires: Date.now() + 24 * 60 * 60 * 1000,
  });

  // TODO: send an email to user with token: rawToken
  try {
    await sendVerificationEmail(email, rawToken);
  } catch (err) {
    console.error("Failed to send verification email:", err.message);
  }

  const userObj = user.toObject();
  delete userObj.password;
  delete userObj.verificationToken;
  delete userObj.verificationTokenExpires;

  return userObj;
};

// Verify Email Service
const verifyEmail = async (token) => {
  if (!token) throw ApiError.badRequest("Invalid or missing token");

  const hashedToken = hashToken(token);
  const user = await User.findOne({
    verificationToken: hashedToken,
    verificationTokenExpires: { $gt: Date.now() },
  });

  if (!user) throw ApiError.badRequest("Invalid or expired token");

  user.isVerified = true;
  user.verificationToken = undefined;
  user.verificationTokenExpires = undefined;
  await user.save();
};

// Login User Service
const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");
  if (!user) throw ApiError.unauthorized("Invalid credentials");

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw ApiError.unauthorized("Invalid credentials");

  if (!user.isVerified) {
    throw ApiError.unauthorized("Please verify your email before login");
  }

  const accessToken = generateAccessToken({ id: user._id, role: user.role });
  const refreshToken = generateRefreshToken({ id: user._id });

  user.refreshToken = hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });

  const userObj = user.toObject();
  delete userObj.password;
  delete userObj.refreshToken;

  return { user: userObj, accessToken, refreshToken };
};

// Refresh Token Service
const refreshToken = async (token) => {
  if (!token) throw ApiError.unauthorized("Invalid or expired token");

  let decoded;

  try {
    decoded = verifyRefreshToken(token);
  } catch (err) {
    throw ApiError.unauthorized("Invalid or expired refresh token");
  }

  const user = await User.findById(decoded.id).select("+refreshToken");
  if (!user) throw ApiError.unauthorized("User not found");

  if (!user.isVerified) {
    throw ApiError.unauthorized("User not verified");
  }

  if (user.refreshToken !== hashToken(token)) {
    throw ApiError.badRequest("Invalid refresh token");
  }

  const newAccessToken = generateAccessToken({ id: user._id, role: user.role });
  const newRefreshToken = generateRefreshToken({ id: user._id });

  user.refreshToken = hashToken(newRefreshToken);
  await user.save({ validateBeforeSave: false });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

// Logout Service
const logout = async (userId) => {
  const user = await User.findById(userId);

  if (!user) throw ApiError.notfound("User not found");

  user.refreshToken = undefined;
  await user.save({ validateBeforeSave: false });
};

// Forgot Password Service
const forgotPassword = async (email) => {
  const user = await User.findOne({ email });
  if (!user) throw ApiError.unauthorized("User not found");

  if (!user.isVerified) {
    throw ApiError.notfound("User not verified");
  }

  const { rawToken, hashedToken } = generateResetToken();
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

  await user.save();

  // Send email
  try {
    await sendResetPasswordEmail(email, rawToken);
  } catch (err) {
    console.error("Failed to send reset email:", err.message);
  }
};

// Reset Password Service
const resetPassword = async (token, password) => {
  if (!token) throw ApiError.unauthorized("Token is missing");
  const hashedToken = hashToken(token);

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  }).select("+refreshToken");

  if (!user) throw ApiError.unauthorized("Token expired or invalid");

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  user.refreshToken = undefined;
  await user.save();
};

// Get Me Service
const getMe = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.unauthorized("User not found");
  return user.toObject();
};

export {
  register,
  login,
  logout,
  refreshToken,
  verifyEmail,
  forgotPassword,
  resetPassword,
  getMe,
};
