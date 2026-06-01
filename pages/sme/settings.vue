<template>
    <UserSettings :is-sme="true" />
</template>

<script setup lang="ts">
import UserSettings from '~/components/UserSettings.vue'

definePageMeta({
    layout: 'default'
})
</script>
