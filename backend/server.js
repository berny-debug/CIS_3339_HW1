require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const { Student, Course, Enrollment } = require('./models');

const app = express();
app.use(express.json());

// Serialize mutations in this server so enrollment checks cannot race deletions.
let lastMutation = Promise.resolve();
function mutate(handler) {
    return (req, res, next) => {
        const operation = lastMutation.then(() => handler(req, res));
        lastMutation = operation.catch(() => {});
        operation.catch(next);
    };
}

function validateFields(body, fields) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        const error = new Error('A JSON object is required.');
        error.status = 400;
        throw error;
    }
    const values = {};
    for (const [field, label] of Object.entries(fields)) {
        if (typeof body[field] !== 'string' || !body[field].trim()) {
            const error = new Error(`${label} is required and must be text.`);
            error.status = 400;
            throw error;
        }
        values[field] = body[field].trim();
    }
    return values;
}

app.get('/api/students', async (req, res) => {
    const students = await Student.find().sort({ name: 1 }).lean();
    res.json(students);
});

app.post('/api/students', mutate(async (req, res) => {
    const student = await Student.create(validateFields(req.body, {
        name: 'Name', id: 'Student ID', phone: 'Phone', zip: 'ZIP code'
    }));
    res.status(201).json(student);
}));

app.delete('/api/students/:id', mutate(async (req, res) => {
    const student = await Student.findOne({ id: req.params.id });
    if (!student) return res.status(404).json({ error: 'Student not found.' });
    await Enrollment.deleteMany({ student: student._id });
    await student.deleteOne();
    res.json({ message: 'Student and associated enrollments deleted.' });
}));

app.get('/api/courses', async (req, res) => {
    const courses = await Course.find().sort({ id: 1 }).lean();
    res.json(courses);
});

app.post('/api/courses', mutate(async (req, res) => {
    const course = await Course.create(validateFields(req.body, {
        id: 'Course ID', name: 'Course name'
    }));
    res.status(201).json(course);
}));

app.delete('/api/courses/:id', mutate(async (req, res) => {
    const course = await Course.findOne({ id: req.params.id });
    if (!course) return res.status(404).json({ error: 'Course not found.' });
    await Enrollment.deleteMany({ course: course._id });
    await course.deleteOne();
    res.json({ message: 'Course and associated enrollments deleted.' });
}));

app.post('/api/enrollments', mutate(async (req, res) => {
    const { studentId, courseId } = validateFields(req.body, {
        studentId: 'Student', courseId: 'Course'
    });
    const [student, course] = await Promise.all([
        Student.findOne({ id: studentId }),
        Course.findOne({ id: courseId })
    ]);
    if (!student || !course) return res.status(404).json({ error: 'Student or course not found.' });
    const enrollment = await Enrollment.create({ student: student._id, course: course._id });
    res.status(201).json(enrollment);
}));

app.get('/api/courses/:id/students', async (req, res) => {
    const course = await Course.findOne({ id: req.params.id });
    if (!course) return res.status(404).json({ error: 'Course not found.' });
    const enrollments = await Enrollment.find({ course: course._id }).populate('student').lean();
    res.json(enrollments.map((enrollment) => enrollment.student).filter(Boolean));
});

app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }));
const dist = path.join(__dirname, '..', 'dist');
app.use(express.static(dist));
app.get('/{*path}', (req, res, next) => {
    res.sendFile(path.join(dist, 'index.html'), (error) => {
        if (error) next(error);
    });
});

app.use((error, req, res, next) => {
    if (error.status === 400) return res.status(400).json({ error: error.message });
    if (error.code === 11000) return res.status(409).json({ error: 'This record already exists.' });
    if (error.name === 'ValidationError') {
        return res.status(400).json({ error: Object.values(error.errors).map((item) => item.message).join(' ') });
    }
    if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body.' });
    console.error(error);
    res.status(500).json({ error: 'An unexpected server error occurred.' });
});

async function start() {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required in .env.');
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    await Promise.all([Student.init(), Course.init(), Enrollment.init()]);
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
}

if (require.main === module) {
    start().catch((error) => {
        console.error('Unable to start server:', error.message);
        process.exitCode = 1;
    });
}

module.exports = { app, start };
