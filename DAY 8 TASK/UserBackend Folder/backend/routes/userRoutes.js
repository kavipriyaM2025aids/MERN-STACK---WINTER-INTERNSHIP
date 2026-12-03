import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import checkRole from "../middleware/checkRole.js";

import upload from "../middleware/upload.js";

import { createUser, getUsers } from "../../controllers/authController.js";

const router = express.Router();

router.get("/", getUsers);

router.post("/", upload.single("profileImage"), createUser);

// PROTECTED PROFILE ROUTE
router.get("/profile", authMiddleware, (req, res) => {

    res.status(200).json({

        message: "Profile accessed successfully",

        user: req.user

    });

});


// ADMIN ONLY ROUTE
router.get(
    "/admin",
    authMiddleware,
    checkRole("admin"),
    (req, res) => {

        res.status(200).json({

            message: "Welcome Admin",

            user: req.user

        });

    }
);


// STUDENT ONLY ROUTE
router.get(
    "/student",
    authMiddleware,
    checkRole("student"),
    (req, res) => {

        res.status(200).json({

            message: "Welcome Student",

            user: req.user

        });

    }
);


export default router;