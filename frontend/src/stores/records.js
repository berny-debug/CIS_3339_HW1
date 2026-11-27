import { defineStore } from 'pinia';
import { ref } from 'vue';
import { request } from '../api';

export const useRecordsStore = defineStore('records', () => {
    const students = ref([]);
    const courses = ref([]);
    const busy = ref(false);
    const message = ref('');
    const error = ref('');

    async function run(action, success = '') {
        busy.value = true;
        error.value = '';
        message.value = '';
        try {
            await action();
            message.value = success;
            return true;
        } catch (problem) {
            error.value = problem.message || 'Unable to reach the server.';
            return false;
        } finally {
            busy.value = false;
        }
    }

    async function refresh() {
        const [loadedStudents, loadedCourses] = await Promise.all([
            request('/students'), request('/courses')
        ]);
        students.value = loadedStudents;
        courses.value = loadedCourses;
    }
    const load = () => run(refresh);
    const addStudent = (student) => run(async () => {
        await request('/students', { method: 'POST', body: JSON.stringify(student) });
        await refresh();
    }, 'Student added.');
    const deleteStudent = (id) => run(async () => {
        await request(`/students/${encodeURIComponent(id)}`, { method: 'DELETE' });
        await refresh();
    }, 'Student and associated enrollments deleted.');
    const addCourse = (course) => run(async () => {
        await request('/courses', { method: 'POST', body: JSON.stringify(course) });
        await refresh();
    }, 'Course added.');
    const deleteCourse = (id) => run(async () => {
        await request(`/courses/${encodeURIComponent(id)}`, { method: 'DELETE' });
        await refresh();
    }, 'Course and associated enrollments deleted.');
    const enroll = (studentId, courseId) => run(async () => {
        await request('/enrollments', { method: 'POST', body: JSON.stringify({ studentId, courseId }) });
    }, 'Student enrolled.');
    return { students, courses, busy, message, error, load, addStudent, deleteStudent, addCourse, deleteCourse, enroll };
});
