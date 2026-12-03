import jwt from 'jsonwebtoken';
import { configDotenv } from 'dotenv';

configDotenv();

const secret = process.env.JWT_SECRET;

if (!secret) {
    throw new Error('JWT_SECRET is not set. Add it to your .env file.');
}

const user = {
    id: '12345',
    name: 'kavi',
    email: 'kavi@example.com',
};

function jwtDemo() {
    const token = jwt.sign(
        {
            id: user.id,
            name: user.name,
            email: user.email,
        },
        secret,
        { expiresIn: '1h' },
    );

    console.log('Generated JWT Token:', token);

    const decoded = jwt.verify(token, secret);
    console.log('Verified and Decoded Token:', decoded);
    console.log('User ID:', decoded.id);
    console.log('User Name:', decoded.name);
    console.log('User Email:', decoded.email);

    const invalidToken = `${token}invalid`;

    try {
        jwt.verify(invalidToken, secret);
    } catch (error) {
        if (!(error instanceof jwt.JsonWebTokenError)) {
            throw error;
        }

        console.log('Invalid token rejected:', error.message);
    }
}

jwtDemo();
