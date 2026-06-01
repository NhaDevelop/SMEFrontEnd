<template>
  <div class="min-h-screen bg-gray-50/70 flex flex-col items-center justify-center px-4 py-12">
    
    <!-- Logo -->
    <div class="flex flex-col items-center mb-8">
        <img src="/logo.png" alt="IRIP Logo" class="h-24 w-24 object-contain shadow-xl rounded-full mb-4" />
        <span class="text-2xl font-bold text-gray-900 tracking-tight">IRIP</span>
    </div>

    <!-- Card -->
    <div class="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 p-8 text-center">
      
      <!-- Success -->
      <template v-if="status === 'success'">
        <div class="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
        </div>
        <h1 class="text-2xl font-bold text-gray-900 mb-3">Email Verified!</h1>
        <p class="text-sm text-gray-500 mb-6">
          Your email has been verified successfully. Your application is now <strong>pending admin review</strong>.<br><br>
          You will receive an email once your account is approved.
        </p>
        <NuxtLink to="/login" class="inline-flex w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-all active:scale-95 shadow-lg shadow-teal-600/20 justify-center">Go to Login</NuxtLink>
      </template>

      <!-- Already Verified -->
      <template v-else-if="status === 'already_verified'">
        <div class="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        </div>
        <h1 class="text-2xl font-bold text-gray-900 mb-3">Already Verified</h1>
        <p class="text-sm text-gray-500 mb-6">Your email has already been verified. Please wait for admin approval or try logging in.</p>
        <NuxtLink to="/login" class="inline-flex w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-all active:scale-95 shadow-lg shadow-teal-600/20 justify-center">Go to Login</NuxtLink>
      </template>

      <!-- Expired -->
      <template v-else-if="status === 'expired'">
        <div class="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        </div>
        <h1 class="text-2xl font-bold text-gray-900 mb-3">Link Expired</h1>
        <p class="text-sm text-gray-500 mb-6">Your verification link has expired (links expire after 24 hours). Please register again to receive a new verification email.</p>
        <NuxtLink to="/register" class="inline-flex w-full py-3.5 bg-white border-2 border-teal-600 text-teal-600 hover:bg-teal-600 hover:text-white font-bold rounded-xl transition-all active:scale-95 justify-center">Register Again</NuxtLink>
      </template>

      <!-- Invalid -->
      <template v-else-if="status === 'invalid'">
        <div class="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        </div>
        <h1 class="text-2xl font-bold text-gray-900 mb-3">Invalid Link</h1>
        <p class="text-sm text-gray-500 mb-6">This verification link is invalid or has already been used. Please try registering again.</p>
        <NuxtLink to="/register" class="inline-flex w-full py-3.5 bg-white border-2 border-teal-600 text-teal-600 hover:bg-teal-600 hover:text-white font-bold rounded-xl transition-all active:scale-95 justify-center">Register Again</NuxtLink>
      </template>

      <!-- Default/Loading -->
      <template v-else>
        <div class="w-16 h-16 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg class="w-8 h-8 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
        </div>
        <h1 class="text-2xl font-bold text-gray-900 mb-3">Verifying...</h1>
        <p class="text-sm text-gray-500 mb-6">Please wait while we verify your email address.</p>
      </template>
    </div>
    
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const route = useRoute()
const status = computed(() => route.query.status as string || '')

useHead({
  title: 'Email Verification — IRIP'
})
</script>

<style scoped>
/* Empty style block to prevent Vite HMR PostCSS error */
</style>
