<script setup>
import { onMounted } from 'vue';
import { useRecordsStore } from './stores/records';
const records = useRecordsStore();
onMounted(() => records.load());
</script>

<template>
    <header class="site-header">
        <div class="header-inner">
            <div>
                <p class="eyebrow">CIS 3339</p>
                <p class="brand">Student Management</p>
            </div>
            <nav aria-label="Main navigation">
                <RouterLink to="/">Students</RouterLink>
                <RouterLink to="/courses">Courses</RouterLink>
                <RouterLink to="/enrollments">Enrollments</RouterLink>
            </nav>
        </div>
    </header>
    <main>
        <div v-if="records.busy" class="notice" role="status">Loading, please wait...</div>
        <div v-if="records.message" class="notice success" role="status">{{ records.message }}</div>
        <div v-if="records.error" class="notice error" role="alert">
            {{ records.error }}
            <button type="button" class="link-button" :disabled="records.busy" @click="records.load()">Reload data</button>
        </div>
        <RouterView />
    </main>
</template>
