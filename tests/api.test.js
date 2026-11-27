const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { app } = require('../backend/server');
const { Student, Course, Enrollment } = require('../backend/models');

test('student, course and enrollment API against an empty local MongoDB database', async (t) => {
    const database = `cis3339_test_${Date.now()}_${process.pid}`;
    await mongoose.connect(`mongodb://127.0.0.1:27017/${database}`, { serverSelectionTimeoutMS: 5000 });
    t.after(async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.disconnect();
    });
    await Promise.all([Student.init(), Course.init(), Enrollment.init()]);
    const server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    t.after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));
    const base = `http://127.0.0.1:${server.address().port}/api`;
    async function request(url, method = 'GET', body) {
        const response = await fetch(base + url, {
            method,
            headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
            body: body === undefined ? undefined : JSON.stringify(body)
        });
        return { status: response.status, body: await response.json() };
    }
    const student = { id: '1001', name: 'Ada', phone: '555-1234', zip: '77004' };
    const course = { id: 'CIS3339', name: 'Web Development' };
    assert.deepEqual((await request('/students')).body, []);
    assert.equal((await request('/students', 'POST', { ...student, name: '  ' })).status, 400);
    assert.equal((await request('/students', 'POST', student)).status, 201);
    assert.equal((await request('/students', 'POST', student)).status, 409);
    assert.equal((await request('/courses', 'POST', course)).status, 201);
    assert.equal((await request('/courses', 'POST', course)).status, 409);
    assert.equal((await request('/enrollments', 'POST', { studentId: 'missing', courseId: course.id })).status, 404);
    const enrollment = { studentId: student.id, courseId: course.id };
    assert.equal((await request('/enrollments', 'POST', enrollment)).status, 201);
    assert.equal((await request('/enrollments', 'POST', enrollment)).status, 409);
    assert.equal((await request(`/courses/${course.id}/students`)).body[0].id, student.id);
    await mongoose.disconnect();
    await mongoose.connect(`mongodb://127.0.0.1:27017/${database}`);
    assert.equal((await request('/students')).body[0].id, student.id);
    assert.equal((await request('/students/1001', 'DELETE')).status, 200);
    assert.deepEqual((await request(`/courses/${course.id}/students`)).body, []);
    assert.equal((await request('/students/1001', 'DELETE')).status, 404);
    await request('/students', 'POST', student);
    await request('/enrollments', 'POST', enrollment);
    assert.equal((await request(`/courses/${course.id}`, 'DELETE')).status, 200);
    assert.equal(await Enrollment.countDocuments(), 0);
    assert.equal((await request(`/courses/${course.id}/students`)).status, 404);
});
