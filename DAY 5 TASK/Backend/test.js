import mongoose from 'mongoose';

import {
    createStudent,
    findStudents,
    findOneStudent
} from './studentSchema.js';

await mongoose.connect('mongodb://127.0.0.1:27017/college');

await createStudent();
await findStudents();
await findOneStudent();

await mongoose.disconnect();