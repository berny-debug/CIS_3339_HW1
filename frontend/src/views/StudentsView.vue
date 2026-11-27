<script setup>
import { computed, reactive, ref } from 'vue';
import StudentTable from '../components/StudentTable.vue';
import { useRecordsStore } from '../stores/records';
const records = useRecordsStore();
const form = reactive({ name: '', id: '', phone: '', zip: '' });
const search = ref('');
const results = computed(() => {
    const query = search.value.trim().toLowerCase();
    return records.students.filter((student) =>
        student.name.toLowerCase().includes(query) || student.id.toLowerCase().includes(query));
});
async function submit() {
    if (await records.addStudent({ ...form })) Object.assign(form, { name: '', id: '', phone: '', zip: '' });
}
function remove(student) {
    if (window.confirm(`Delete ${student.name} and their enrollments?`)) records.deleteStudent(student.id);
}
</script>

<template>
    <div class="page-heading"><h1>Students</h1><p>Add, search, and manage student records.</p></div>
    <div class="layout">
        <section class="card">
            <h2>Add a student</h2>
            <form @submit.prevent="submit">
                <label for="student-name">Name</label><input id="student-name" v-model.trim="form.name" required>
                <label for="student-id">Student ID</label><input id="student-id" v-model.trim="form.id" required>
                <label for="student-phone">Phone number</label><input id="student-phone" v-model.trim="form.phone" type="tel" required>
                <label for="student-zip">ZIP code</label><input id="student-zip" v-model.trim="form.zip" required>
                <button :disabled="records.busy" type="submit">Add student</button>
            </form>
        </section>
        <section class="card">
            <h2>Student directory</h2>
            <label for="student-search">Search by name or student ID</label>
            <input id="student-search" v-model="search" type="search" placeholder="Search students">
            <p v-if="!records.busy && !records.error && !results.length" class="empty">No students found.</p>
            <StudentTable v-else-if="results.length" :students="results" allow-delete :busy="records.busy" @delete="remove" />
        </section>
    </div>
</template>
