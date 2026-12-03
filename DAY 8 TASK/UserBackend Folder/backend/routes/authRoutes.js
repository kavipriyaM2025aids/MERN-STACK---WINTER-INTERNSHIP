import express from "express";

import {
    registerUser,
    loginUser,
    logoutUser
} from "../../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();


// REGISTER
router.post("/register", registerUser);


// LOGIN
router.post("/login", loginUser);


// LOGOUT
router.post("/logout", authMiddleware, logoutUser);

router.get("/me", authMiddleware, (req, res) => {

    res.status(200).json({
        message: "Logged-in user",
        user: req.user
    });

});

export default router;