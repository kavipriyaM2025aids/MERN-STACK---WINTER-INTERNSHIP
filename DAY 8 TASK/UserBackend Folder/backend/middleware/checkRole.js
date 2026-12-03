const checkRole = (...allowedRoles) => {

    return (req, res, next) => {

        // Check logged-in user
        if (!req.user) {

            return res.status(401).json({
                message: "Please login first"
            });

        }

        // Check user role
        if (!allowedRoles.includes(req.user.role)) {

            return res.status(403).json({
                message: "Access denied. Insufficient permission"
            });

        }

        next();

    };

};

export default checkRole;