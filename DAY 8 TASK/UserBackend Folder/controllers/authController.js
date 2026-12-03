import User from "../backend/models/userModel.js";

import bcrypt from "bcryptjs";

import generateToken from "../utils/generateToken.js";


// COOKIE SETTINGS
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000
};


// REGISTER USER
export const registerUser = async (req, res) => {

    try {

        const { name, email, password } = req.body;

        // Check empty fields
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {

            return res.status(400).json({
                message: "All fields are required"

            });

        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check existing user
        const existingUser = await User.findOne({ email: normalizedEmail });

        if (existingUser) {

            return res.status(409).json({
                message: "Email already exists"
            });

        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({

            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword

        });

        res.status(201).json({

            message: "User registered successfully",

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }

        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

export const createUser = async (req, res) => {
    try {
        const name = req.body.fullName ?? req.body.name;
        const { email } = req.body;
        const age = Number(req.body.age);

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            !name.trim() ||
            !email.trim() ||
            req.body.age === undefined ||
            String(req.body.age).trim() === "" ||
            !Number.isInteger(age) ||
            age < 0 ||
            age > 150
        ) {
            return res.status(400).json({
                message: "Name, email, and a valid age are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizedEmail });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        const profileImage = req.file
            ? `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`
            : (typeof req.body.profileImage === "string" ? req.body.profileImage : "");

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            age,
            profileImage
        });

        return res.status(201).json({
            message: "User created successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                age: user.age,
                profileImage: user.profileImage,
                role: user.role
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        return res.status(500).json({
            message: error.message
        });
    }
};

export const getUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({ users });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// LOGIN USER
export const loginUser = async (req, res) => {

    try {

        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // Find user
        const user = await User.findOne({ email: email.trim().toLowerCase() });

        if (!user || !user.password) {

            return res.status(401).json({
                message: "Invalid email or password"
            });

        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {

            return res.status(401).json({
                message: "Invalid email or password"
            });

        }

        // Generate JWT
        const token = generateToken(user._id);

        // Store JWT in HttpOnly cookie
        res.cookie("token", token, cookieOptions);

        res.status(200).json({

            message: "Login successful",

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }

        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// LOGOUT USER clearing the cookie
export const logoutUser = (req, res) => {

    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    });

    res.status(200).json({

        message: "Logout successful"

    });

};