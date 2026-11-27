<script setup>
import { reactive } from 'vue';
import { useRecordsStore } from '../stores/records';
const records = useRecordsStore();
const form = reactive({ id: '', name: '' });
async function submit() {
    if (await records.addCourse({ ...form })) Object.assign(form, { id: '', name: '' });
}
function remove(course) {
    if (window.confirm(`Delete ${course.name} and its enrollments?`)) records.deleteCourse(course.id);
}
</script>

<template>
    <div class="page-heading"><h1>Courses</h1><p>Maintain the available course catalog.</p></div>
    <div class="layout">
        <section class="card">
            <h2>Add a course</h2>
            <form @submit.prevent="submit">
                <label for="course-id">Course ID</label><input id="course-id" v-model.trim="form.id" required>
                <label for="course-name">Course name</label><input id="course-name" v-model.trim="form.name" required>
                <button :disabled="records.busy" type="submit">Add course</button>
            </form>
        </section>
        <section class="card">
            <h2>Course catalog</h2>
            <p v-if="!records.busy && !records.error && !records.courses.length" class="empty">No courses yet.</p>
            <div v-else-if="records.courses.length" class="table-wrap"><table>
                <thead><tr><th scope="col">Course ID</th><th scope="col">Name</th><th scope="col">Action</th></tr></thead>
                <tbody><tr v-for="course in records.courses" :key="course.id">
                    <td>{{ course.id }}</td><td>{{ course.name }}</td>
                    <td><button class="danger" type="button" :disabled="records.busy" @click="remove(course)">Delete<span class="sr-only"> {{ course.name }}</span></button></td>
                </tr></tbody>
            </table></div>
        </section>
    </div>
</template>
