const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
  maxAge: 1000 * 60 * 60 * 24, // 1 day
};

const REFRESH_COOKIE_OPTIONS = {
  ...COOKIE_OPTIONS,
  maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
};

const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const hashToken = async (token) => bcrypt.hash(token, 10);

const generateRefreshToken = (user) =>
  jwt.sign(
    { id: user._id },
    process.env.REFRESH_TOKEN_JWT_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "7d" }
  );

// Plain async helper (not Express middleware)
const createUserTokens = async (user, res) => {
  const accessToken = user.generateToken();
  const refreshToken = generateRefreshToken(user);

  user.refreshToken = await hashToken(refreshToken);
  await user.save();

  if (!res.headersSent) {
    res.cookie("token", accessToken, COOKIE_OPTIONS);
    res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTIONS);
  }

  return accessToken;
};

const refreshAccessToken = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) {
    throw createError("Refresh token not found", 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_JWT_SECRET);
  } catch (err) {
    throw createError("Invalid refresh token", 401);
  }

  const user = await User.findById(decoded.id);
  if (!user || !user.refreshToken) {
    throw createError("User not found or refresh token missing", 401);
  }

  const tokenMatches = await bcrypt.compare(refreshToken, user.refreshToken);
  if (!tokenMatches) {
    throw createError("Refresh token does not match", 401);
  }

  const accessToken = await createUserTokens(user, res);

  return res.status(200).json({
    message: "Access token refreshed successfully",
    token: accessToken,
  });
});

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (typeof name !== "string" || !name.trim() || !normalizedEmail || typeof password !== "string" || !password) {
    throw createError("Please fill all fields", 400);
  }
  if (password.length < 6) {
    throw createError("Password must be at least 6 characters", 400);
  }

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw createError("User already exists", 409);
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    // role is never taken from the request body (prevents self-promotion to owner/admin)
  });

  const token = await createUserTokens(user, res);

  return res.status(201).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!normalizedEmail || typeof password !== "string" || !password) {
    throw createError("Please fill all fields", 400);
  }

  const user = await User.findOne({ email: normalizedEmail });
  if (!user || !(await user.matchPassword(password))) {
    throw createError("Invalid email or password", 401);
  }

  const token = await createUserTokens(user, res);

  return res.status(200).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token,
  });
});

const logout = asyncHandler(async (req, res) => {
  if (req.user?._id) {
    await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });
  }

  const clearOpts = {
    httpOnly: COOKIE_OPTIONS.httpOnly,
    secure: COOKIE_OPTIONS.secure,
    sameSite: COOKIE_OPTIONS.sameSite,
    path: COOKIE_OPTIONS.path,
  };

  res.clearCookie("token", clearOpts);
  res.clearCookie("refreshToken", clearOpts);

  return res.status(200).json({ message: "User logged out successfully" });
});

const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");
  if (!user) {
    throw createError("User not found", 404);
  }

  return res.status(200).json(user);
});

const updateMe = asyncHandler(async (req, res) => {
  const { name, email, confirm, password } = req.body;
  if (name === undefined && email === undefined && password === undefined) {
    throw createError("Please provide at least one field to update", 400);
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    throw createError("User not found", 404);
  }

  if (email !== undefined || password !== undefined) {
    if (!confirm || !(await user.matchPassword(confirm))) {
      throw createError("Current password is incorrect", 401);
    }
  }

  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length === 0) {
      throw createError("Name cannot be empty", 400);
    }
    user.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== "string") {
      throw createError("Invalid email", 400);
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail.length === 0) {
      throw createError("Email cannot be empty", 400);
    }
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing && existing._id.toString() !== user._id.toString()) {
      throw createError("Email already in use", 409);
    }
    user.email = normalizedEmail;
  }

  if (password !== undefined) {
    if (typeof password !== "string" || password.length < 6) {
      throw createError("Password must be at least 6 characters", 400);
    }
    user.password = password;
  }

  const updatedUser = await user.save();
  return res.status(200).json({
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    role: updatedUser.role,
  });
});

module.exports = {
  register,
  login,
  logout,
  me,
  updateMe,
  refreshAccessToken,
};