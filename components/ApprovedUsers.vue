<template>
  <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-6 min-h-[400px]">
    <!-- Header -->
    <div class="flex items-center justify-between mb-1">
      <h3 class="font-bold text-xl text-gray-900">Approved Users</h3>
      <button @click="load(currentPage)"
        class="p-1.5 text-gray-400 hover:text-cyan-600 hover:bg-cyan-50 rounded-md transition-colors"
        title="Refresh">
        <ArrowPathIcon class="w-4 h-4" :class="{ 'animate-spin': loading }" />
      </button>
    </div>
    <p class="text-gray-500 text-sm mb-6">All active users on the platform</p>

    <!-- Search & Filter -->
    <div class="flex gap-4 mb-6">
      <div class="relative flex-1">
        <MagnifyingGlassIcon class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input v-model="search" type="text" placeholder="Search by name or email..."
          class="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm" />
      </div>
      <select v-model="roleFilter"
        class="px-4 py-2 border border-gray-200 rounded-lg bg-white text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500">
        <option value="">All Roles</option>
        <option value="sme">SME</option>
        <option value="investor">Investor</option>
        <option value="admin">Admin</option>
      </select>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center py-20">
      <span class="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></span>
    </div>

    <!-- Empty -->
    <div v-else-if="users.length === 0" class="text-center py-20">
      <div class="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
        <UserGroupIcon class="w-8 h-8 text-gray-300" />
      </div>
      <p class="text-gray-500 font-medium">No approved users found</p>
      <p class="text-gray-400 text-sm mt-1">Try adjusting your search or filter</p>
    </div>

    <!-- Table -->
    <div v-else class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-gray-100">
            <th class="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">User</th>
            <th class="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Role</th>
            <th class="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden md:table-cell">Company / Org</th>
            <th class="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden lg:table-cell">Joined</th>
            <th class="text-right py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-50">
          <tr v-for="user in users" :key="user.id"
            class="hover:bg-gray-50/60 transition-colors group">
            <!-- User -->
            <td class="py-3 px-4">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
                  :class="roleColor(user.role).bg">
                  <span :class="roleColor(user.role).text">{{ user.name?.charAt(0)?.toUpperCase() || '?' }}</span>
                </div>
                <div class="min-w-0">
                  <p class="font-semibold text-gray-900 truncate">{{ user.name }}</p>
                  <p class="text-gray-400 text-xs truncate">{{ user.email }}</p>
                </div>
              </div>
            </td>
            <!-- Role -->
            <td class="py-3 px-4">
              <span class="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide"
                :class="roleColor(user.role).badge">
                {{ user.role }}
              </span>
            </td>
            <!-- Company -->
            <td class="py-3 px-4 hidden md:table-cell text-gray-600 text-sm">
              {{ user.company || '—' }}
            </td>
            <!-- Joined -->
            <td class="py-3 px-4 hidden lg:table-cell text-gray-400 text-xs">
              {{ formatDate(user.registered) }}
            </td>
            <!-- Actions -->
            <td class="py-3 px-4 text-right">
              <div class="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button @click="openResetPassword(user)"
                  class="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                  title="Reset Password">
                  <KeyIcon class="w-4 h-4" />
                </button>
                <button @click="openChangeRole(user)"
                  class="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                  title="Change Role">
                  <ArrowsRightLeftIcon class="w-4 h-4" />
                </button>
                <button @click="handleDelete(user)"
                  class="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Delete User">
                  <TrashIcon class="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="meta && meta.last_page > 1" class="flex items-center justify-between border-t border-gray-100 pt-4 mt-4">
      <span class="text-sm text-gray-500">
        Page <span class="font-medium text-gray-900">{{ meta.current_page }}</span>
        of <span class="font-medium text-gray-900">{{ meta.last_page }}</span>
        &nbsp;·&nbsp; <span class="font-medium text-gray-900">{{ meta.total }}</span> users
      </span>
      <div class="flex items-center gap-2">
        <button @click="load(meta.current_page - 1)" :disabled="meta.current_page <= 1"
          class="px-3 py-1 text-sm font-medium border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
          Previous
        </button>
        <button @click="load(meta.current_page + 1)" :disabled="meta.current_page >= meta.last_page"
          class="px-3 py-1 text-sm font-medium border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
          Next
        </button>
      </div>
    </div>

    <!-- Reset Password Modal -->
    <Teleport to="body">
      <div v-if="resetModal.open" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6">
          <h3 class="font-bold text-lg text-gray-900 mb-1">Reset Password</h3>
          <p class="text-sm text-gray-500 mb-4">Set a new password for <span class="font-semibold text-gray-700">{{ resetModal.user?.name }}</span></p>
          <input v-model="resetModal.password" type="password" placeholder="New password (min 8 chars)"
            class="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
          <div class="flex gap-3 justify-end">
            <button @click="resetModal.open = false"
              class="px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">Cancel</button>
            <button @click="confirmResetPassword" :disabled="resetModal.loading"
              class="px-5 py-2 text-sm bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 font-medium transition-colors disabled:opacity-50 flex items-center gap-2">
              <span v-if="resetModal.loading" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              Reset Password
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Change Role Modal -->
    <Teleport to="body">
      <div v-if="roleModal.open" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6">
          <h3 class="font-bold text-lg text-gray-900 mb-1">Change Role</h3>
          <p class="text-sm text-gray-500 mb-4">Update role for <span class="font-semibold text-gray-700">{{ roleModal.user?.name }}</span></p>
          <select v-model="roleModal.newRole"
            class="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-white">
            <option value="SME">SME</option>
            <option value="INVESTOR">Investor</option>
            <option value="ADMIN">Admin</option>
          </select>
          <div class="flex gap-3 justify-end">
            <button @click="roleModal.open = false"
              class="px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">Cancel</button>
            <button @click="confirmChangeRole" :disabled="roleModal.loading"
              class="px-5 py-2 text-sm bg-amber-600 text-white rounded-lg hover:bg-amber-700 font-medium transition-colors disabled:opacity-50 flex items-center gap-2">
              <span v-if="roleModal.loading" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              Update Role
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Toast -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="toast.message"
          class="fixed bottom-4 right-4 px-5 py-3 rounded-lg shadow-lg flex items-center gap-2 z-[60] text-white text-sm font-medium"
          :class="toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'">
          <CheckCircleIcon v-if="toast.type === 'success'" class="w-4 h-4" />
          <ExclamationCircleIcon v-else class="w-4 h-4" />
          {{ toast.message }}
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, reactive } from 'vue'
import { useAdminStore } from '~/stores/admin.store'
import { useConfirm } from '~/composables/useConfirm'
import {
  MagnifyingGlassIcon,
  ArrowPathIcon,
  UserGroupIcon,
  KeyIcon,
  ArrowsRightLeftIcon,
  TrashIcon,
  CheckCircleIcon,
  ExclamationCircleIcon
} from '@heroicons/vue/24/outline'

const adminStore = useAdminStore()
const { ask } = useConfirm()

const loading = ref(false)
const search = ref('')
const roleFilter = ref('')
const currentPage = ref(1)

const users = computed(() => adminStore.users.filter((u: any) => {
  const s = u.status?.toLowerCase()
  return s !== 'pending' && s !== 'rejected'
}))
const meta = computed(() => adminStore.approvedUsersMeta)

const load = async (page: number = 1) => {
  if (page < 1) return
  currentPage.value = page
  loading.value = true
  try {
    await adminStore.fetchUsersData(page, search.value, roleFilter.value)
  } finally {
    loading.value = false
  }
}

let searchTimeout: any = null
watch([search, roleFilter], () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => load(1), 400)
})

onMounted(() => load(1))

// ── Formatting helpers ────────────────────────────────────────────────────────
const formatDate = (d?: string) => {
  if (!d) return '—'
  try {
    return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  } catch { return d }
}

const roleColor = (role: string) => {
  const r = role?.toLowerCase()
  if (r === 'sme') return { bg: 'bg-teal-50', text: 'text-teal-600', badge: 'bg-teal-100 text-teal-700' }
  if (r === 'investor') return { bg: 'bg-purple-50', text: 'text-purple-600', badge: 'bg-purple-100 text-purple-700' }
  if (r === 'admin') return { bg: 'bg-cyan-50', text: 'text-cyan-600', badge: 'bg-cyan-100 text-cyan-700' }
  return { bg: 'bg-gray-50', text: 'text-gray-600', badge: 'bg-gray-100 text-gray-600' }
}

// ── Toast ─────────────────────────────────────────────────────────────────────
const toast = reactive({ message: '', type: 'success' as 'success' | 'error' })
const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
  toast.message = msg
  toast.type = type
  setTimeout(() => toast.message = '', 3500)
}

// ── Reset Password ─────────────────────────────────────────────────────────────
const resetModal = reactive({ open: false, user: null as any, password: '', loading: false })

const openResetPassword = (user: any) => {
  resetModal.user = user
  resetModal.password = ''
  resetModal.open = true
}

const confirmResetPassword = async () => {
  if (!resetModal.password || resetModal.password.length < 8) {
    showToast('Password must be at least 8 characters.', 'error')
    return
  }
  resetModal.loading = true
  try {
    await adminStore.resetPassword(resetModal.user.id, resetModal.password)
    resetModal.open = false
    showToast(`Password reset for ${resetModal.user.name}!`)
  } catch (e: any) {
    showToast(e.message || 'Failed to reset password.', 'error')
  } finally {
    resetModal.loading = false
  }
}

// ── Change Role ────────────────────────────────────────────────────────────────
const roleModal = reactive({ open: false, user: null as any, newRole: 'SME', loading: false })

const openChangeRole = (user: any) => {
  roleModal.user = user
  roleModal.newRole = user.role?.toUpperCase() || 'SME'
  roleModal.open = true
}

const confirmChangeRole = async () => {
  roleModal.loading = true
  try {
    await adminStore.updateUserRole(roleModal.user.id, roleModal.newRole)
    roleModal.open = false
    showToast(`Role updated to ${roleModal.newRole} for ${roleModal.user.name}!`)
  } catch (e: any) {
    showToast(e.message || 'Failed to update role.', 'error')
  } finally {
    roleModal.loading = false
  }
}

// ── Delete User ────────────────────────────────────────────────────────────────
const handleDelete = async (user: any) => {
  const confirmed = await ask({
    title: 'Delete User?',
    message: `Are you sure you want to permanently delete "${user.name}"? This action cannot be undone.`,
    confirmText: 'Delete User',
    type: 'danger'
  })
  if (!confirmed) return
  try {
    await adminStore.deleteUser(user.id)
    showToast(`${user.name} has been deleted.`)
  } catch (e: any) {
    showToast(e.message || 'Failed to delete user.', 'error')
  }
}
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.4s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
