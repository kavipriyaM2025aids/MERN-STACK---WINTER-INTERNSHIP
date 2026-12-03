
import express from 'express';

const router = express.Router();

let students = [
    { id: 1, name: "Kavi", email: "kavi@gmail.com" },
    { id: 2, name: "Libi", email: "libi@gmail.com" },
    { id: 3, name: "Kamali", email: "kamali@gmail.com" }
];

// GET - Get all students
router.get('/', (req, res) => {
    res.status(200).json(students);
});

// GET - Get student by ID
router.get('/:id', (req, res) => {
    const id = Number(req.params.id);

    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    res.status(200).json(student);
});

// POST - Add student
router.post('/', (req, res) => {
    const newStudent = {
        id: Math.max(0, ...students.map(s => s.id)) + 1,
        name: req.body.name,
        email: req.body.email
    };

    students.push(newStudent);

    res.status(201).json({
        message: "Student added successfully",
        student: newStudent
    });
});

// PUT - Update student
router.put('/:id', (req, res) => {
    const id = Number(req.params.id);

    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    student.name = req.body.name;
    student.email = req.body.email;

    res.status(200).json({
        message: "Student updated successfully",
        student
    });
});

// DELETE - Delete student
router.delete('/:id', (req, res) => {
    const id = Number(req.params.id);

    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    students = students.filter(s => s.id !== id);

    res.status(200).json({
        message: "Student deleted successfully"
    });
});

export default router;
