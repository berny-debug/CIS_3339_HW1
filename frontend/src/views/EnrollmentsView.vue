<script setup>
import { ref, watch } from 'vue';
import StudentTable from '../components/StudentTable.vue';
import { request } from '../api';
import { useRecordsStore } from '../stores/records';
const records = useRecordsStore();
const studentId = ref('');
const courseId = ref('');
const rosterCourse = ref('');
const roster = ref([]);
const rosterLoading = ref(false);
const rosterError = ref('');
const rosterVersion = ref(0);

watch([rosterCourse, rosterVersion], async ([id], oldValue, onCleanup) => {
    let active = true;
    onCleanup(() => { active = false; });
    roster.value = [];
    rosterError.value = '';
    rosterLoading.value = !!id;
    if (!id) return;
    try {
        const students = await request(`/courses/${encodeURIComponent(id)}/students`);
        if (active) roster.value = students;
    } catch (error) {
        if (active) rosterError.value = error.message || 'Could not load the roster.';
    } finally {
        if (active) rosterLoading.value = false;
    }
});
async function submit() {
    if (await records.enroll(studentId.value, courseId.value)) {
        if (rosterCourse.value === courseId.value) rosterVersion.value++;
        studentId.value = '';
    }
}
</script>

<template>
    <div class="page-heading"><h1>Enrollments</h1><p>Enroll students and view course rosters.</p></div>
    <div class="layout">
        <section class="card">
            <h2>Enroll a student</h2>
            <p v-if="!records.busy && !records.error && (!records.students.length || !records.courses.length)" class="hint">Add at least one student and one course first.</p>
            <form @submit.prevent="submit">
                <label for="enroll-student">Student</label>
                <select id="enroll-student" v-model="studentId" required>
                    <option value="" disabled>Select a student</option>
                    <option v-for="student in records.students" :key="student.id" :value="student.id">{{ student.name }} ({{ student.id }})</option>
                </select>
                <label for="enroll-course">Course</label>
                <select id="enroll-course" v-model="courseId" required>
                    <option value="" disabled>Select a course</option>
                    <option v-for="course in records.courses" :key="course.id" :value="course.id">{{ course.id }} - {{ course.name }}</option>
                </select>
                <button type="submit" :disabled="records.busy || !records.students.length || !records.courses.length">Enroll student</button>
            </form>
        </section>
        <section class="card">
            <h2>Course roster</h2>
            <label for="roster-course">Select a course</label>
            <select id="roster-course" v-model="rosterCourse">
                <option value="">Select a course</option>
                <option v-for="course in records.courses" :key="course.id" :value="course.id">{{ course.id }} - {{ course.name }}</option>
            </select>
            <p v-if="rosterLoading" role="status">Loading roster...</p>
            <p v-else-if="rosterError" class="notice error" role="alert">{{ rosterError }}</p>
            <p v-else-if="!rosterCourse" class="empty">Choose a course to see its students.</p>
            <p v-else-if="!roster.length" class="empty">No students are enrolled in this course.</p>
            <StudentTable v-else :students="roster" />
        </section>
    </div>
</template>
