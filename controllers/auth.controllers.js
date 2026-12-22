import { User } from "../models/user.models.js";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";

const registerUser = async (req, res) => {
  try {
    // Step 1: body se data lo
    const { username, email, password } = req.body ?? {};

    // Step 2: teeno aaye hain ya nahi
    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ error: "username, email and password are required" });
    }

    // sab text hi hone chahiye (object bhejke koi trick na kar sake)
    if (
      typeof username !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({ error: "all fields must be strings" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ error: "email is not valid" });
    }

    // NAYA 3: password kam se kam 8 characters
    if (password.length < 8) {
      return res
        .status(400)
        .json({ error: "password must be at least 8 characters" });
    }

    // Step 4: kya ye username ya email pehle se hai
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res
        .status(409)
        .json({ error: "username or email already exists" });
    }

    // Step 5: sab theek hai, save karo (password hook khud hash karega)
    const user = await User.create({ username, email, password });

    return res.status(201).json({
      message: "User registered successfully",
      user: { id: user._id, username: user.username, email: user.email },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, username, password } = req.body ?? {};

    if ((!username && !email) || !password) {
      return res
        .status(400)
        .json({ error: "username or email, and password are required" });
    }

    if (
      [email, username, password].some(
        (v) => v !== undefined && typeof v !== "string",
      )
    ) {
      return res.status(400).json({ error: "all fields must be strings" });
    }
    const user = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (!user) {
      return res.status(401).json({ error: "invalid credentials" });
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({ error: "invalid credentials" });
    }

    const token = user.generateToken();

    return res.status(200).json({
      message: "Login successful",
      token,
      user: { id: user._id, username: user.username, email: user.email },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export { registerUser, loginUser };
