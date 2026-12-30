import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { handleError } from "../utils/handleError.js";

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
const cookieOptions = { httpOnly: true, sameSite: "strict" };

function sendUser(res, status, user) {
  res.status(status).json({ id: user._id, name: user.name, email: user.email });
}

function setTokenCookie(res, user) {
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  res.cookie("token", token, { ...cookieOptions, maxAge: SEVEN_DAYS });
}

export async function register(req, res) {
  try {
    const { name, email, password } = req.body ?? {};
    if (typeof password !== "string" || password.length < 8) {
      return res
        .status(400)
        .json({ message: "Password must have at least 8 characters" });
    }
    if (Buffer.byteLength(password) > 72) {
      return res.status(400).json({ message: "Password is too long" });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });
    setTokenCookie(res, user);
    sendUser(res, 201, user);
  } catch (error) {
    handleError(res, error);
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Email and password are required" });
    }
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+passwordHash");
    const isValid = user && (await bcrypt.compare(password, user.passwordHash));
    if (!isValid) {
      return res.status(401).json({ message: "Wrong email or password" });
    }
    setTokenCookie(res, user);
    sendUser(res, 200, user);
  } catch (error) {
    handleError(res, error);
  }
}

export function logout(req, res) {
  res.clearCookie("token", cookieOptions);
  res.status(200).json({ message: "Logged out" });
}

export async function getMe(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(401).json({ message: "Please log in" });
    }
    sendUser(res, 200, user);
  } catch (error) {
    handleError(res, error);
  }
}