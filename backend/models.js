const mongoose = require('mongoose');

const requiredText = (label) => ({
    type: String,
    required: [true, `${label} is required.`],
    trim: true
});

const studentSchema = new mongoose.Schema({
    name: requiredText('Name'),
    id: { ...requiredText('Student ID'), unique: true },
    phone: requiredText('Phone'),
    zip: requiredText('ZIP code')
}, { versionKey: false });

const courseSchema = new mongoose.Schema({
    id: { ...requiredText('Course ID'), unique: true },
    name: requiredText('Course name')
}, { versionKey: false });

const enrollmentSchema = new mongoose.Schema({
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true }
}, { versionKey: false });
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = {
    Student: mongoose.model('Student', studentSchema),
    Course: mongoose.model('Course', courseSchema),
    Enrollment: mongoose.model('Enrollment', enrollmentSchema)
};
