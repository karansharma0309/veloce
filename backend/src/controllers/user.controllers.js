import httpStatus from "http-status";
import { user } from "../models/user.model.js";
import bcrypt from "bcrypt";
import crypto from "crypto";

// LOGIN CONTROLLER
const login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(httpStatus.BAD_REQUEST).json({
      message: "Please provide proper details.",
    });
  }

  try {
    const existingUser = await user.findOne({ username });

    if (!existingUser) {
      return res.status(httpStatus.NOT_FOUND).json({
        message: "User not found.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      existingUser.password,
    );

    if (!isPasswordCorrect) {
      return res.status(httpStatus.UNAUTHORIZED).json({
        message: "Invalid password.",
      });
    }

    const token = crypto.randomBytes(20).toString("hex");

    existingUser.token = token;
    await existingUser.save();

    return res.status(httpStatus.OK).json({
      message: "Login successful.",
      token: token,
    });
  } catch (error) {
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      message: `Something went wrong: ${error.message}`,
    });
  }
};

// REGISTER CONTROLLER
const register = async (req, res) => {
  const { name, username, password } = req.body;

  if (!name || !username || !password) {
    return res.status(httpStatus.BAD_REQUEST).json({
      message: "Please provide all details.",
    });
  }

  try {
    const existingUser = await user.findOne({ username });

    if (existingUser) {
      return res.status(httpStatus.CONFLICT).json({
        message: "User already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new user({
      name,
      username,
      password: hashedPassword,
    });

    await newUser.save();

    return res.status(httpStatus.CREATED).json({
      message: "User registered successfully.",
    });
  } catch (error) {
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      message: `Something went wrong: ${error.message}`,
    });
  }
};

export { login, register };
