<template>
  <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-6 min-h-[400px]">
    <!-- Header -->
    <div class="flex items-center justify-between mb-1">
      <h3 class="font-bold text-xl text-gray-900">Audit Log</h3>
      <button @click="load(currentPage)"
        class="p-1.5 text-gray-400 hover:text-cyan-600 hover:bg-cyan-50 rounded-md transition-colors"
        title="Refresh">
        <ArrowPathIcon class="w-4 h-4" :class="{ 'animate-spin': loading }" />
      </button>
    </div>
    <p class="text-gray-500 text-sm mb-6">Track all admin actions on this platform</p>

    <!-- Search -->
    <div class="flex gap-4 mb-6">
      <div class="relative flex-1">
        <MagnifyingGlassIcon class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input v-model="search" type="text" placeholder="Search by action, admin, or target..."
          class="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm" />
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center py-20">
      <span class="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></span>
    </div>

    <!-- Empty -->
    <div v-else-if="logs.length === 0" class="text-center py-20">
      <div class="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
        <ClipboardDocumentListIcon class="w-8 h-8 text-gray-300" />
      </div>
      <p class="text-gray-500 font-medium">No audit logs yet</p>
      <p class="text-gray-400 text-sm mt-1">Admin actions will be recorded here</p>
    </div>

    <!-- Log List -->
    <div v-else class="space-y-3">
      <div v-for="log in filteredLogs" :key="log.id"
        class="flex items-start gap-4 p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50/50 transition-all">
        <!-- Icon -->
        <div class="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
          :class="actionColor(log.action).bg">
          <component :is="actionIcon(log.action)" class="w-5 h-5" :class="actionColor(log.action).text" />
        </div>

        <!-- Content -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="font-semibold text-gray-900 text-sm">{{ log.action }}</span>
            <span class="text-gray-400 text-xs">→</span>
            <span class="text-gray-600 text-sm font-medium truncate">{{ log.target }}</span>
            <span v-if="log.details"
              class="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-500 truncate max-w-[200px]">
              {{ log.details }}
            </span>
          </div>
          <div class="flex items-center gap-3 mt-1">
            <span class="text-xs text-gray-400 flex items-center gap-1">
              <UserCircleIcon class="w-3.5 h-3.5" />
              {{ log.admin }}
            </span>
            <span class="text-gray-300 text-xs">·</span>
            <span class="text-xs text-gray-400 flex items-center gap-1">
              <ClockIcon class="w-3.5 h-3.5" />
              {{ formatDate(log.timestamp || log.created_at) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="meta && meta.last_page > 1" class="flex items-center justify-between border-t border-gray-100 pt-4 mt-4">
      <span class="text-sm text-gray-500">
        Page <span class="font-medium text-gray-900">{{ meta.current_page }}</span>
        of <span class="font-medium text-gray-900">{{ meta.last_page }}</span>
        &nbsp;·&nbsp; <span class="font-medium text-gray-900">{{ meta.total }}</span> entries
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
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import {
  MagnifyingGlassIcon,
  ArrowPathIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
  UserCircleIcon,
  CheckCircleIcon,
  XCircleIcon,
  UserPlusIcon,
  TrashIcon,
  PencilSquareIcon,
  ArrowsRightLeftIcon,
  KeyIcon,
  ShieldCheckIcon
} from '@heroicons/vue/24/outline'

const api = useApi()

const loading = ref(false)
const logs = ref<any[]>([])
const meta = ref<any>(null)
const currentPage = ref(1)
const search = ref('')

const filteredLogs = computed(() => {
  if (!search.value.trim()) return logs.value
  const q = search.value.toLowerCase()
  return logs.value.filter(l =>
    l.action?.toLowerCase().includes(q) ||
    l.target?.toLowerCase().includes(q) ||
    l.admin?.toLowerCase().includes(q) ||
    l.details?.toLowerCase().includes(q)
  )
})

const load = async (page: number = 1) => {
  if (page < 1) return
  currentPage.value = page
  loading.value = true
  try {
    const response = await api<any>('/admin/audit-logs', { query: { page } })
    // Handle Laravel paginator or plain array
    if (response && typeof response.current_page !== 'undefined' && Array.isArray(response.data)) {
      logs.value = response.data
      meta.value = {
        current_page: response.current_page,
        last_page: response.last_page,
        total: response.total
      }
    } else {
      logs.value = Array.isArray(response) ? response : (response?.data || [])
      meta.value = null
    }
  } catch (e) {
    console.error('Failed to load audit logs', e)
    // Fallback: use store in-memory logs (populated by local actions this session)
    logs.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => load(1))

// ── Formatting ────────────────────────────────────────────────────────────────
const formatDate = (d?: string) => {
  if (!d) return '—'
  try {
    return new Date(d).toLocaleString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })
  } catch { return d }
}

const actionColor = (action: string = '') => {
  const a = action.toLowerCase()
  if (a.includes('approved') || a.includes('created')) return { bg: 'bg-green-50', text: 'text-green-600' }
  if (a.includes('rejected') || a.includes('deleted')) return { bg: 'bg-red-50', text: 'text-red-600' }
  if (a.includes('role') || a.includes('updated')) return { bg: 'bg-amber-50', text: 'text-amber-600' }
  if (a.includes('password') || a.includes('reset')) return { bg: 'bg-blue-50', text: 'text-blue-600' }
  return { bg: 'bg-gray-50', text: 'text-gray-500' }
}

const actionIcon = (action: string = '') => {
  const a = action.toLowerCase()
  if (a.includes('approved')) return CheckCircleIcon
  if (a.includes('rejected') || a.includes('deleted')) return XCircleIcon
  if (a.includes('created')) return UserPlusIcon
  if (a.includes('deleted') || a.includes('removed')) return TrashIcon
  if (a.includes('role')) return ArrowsRightLeftIcon
  if (a.includes('password') || a.includes('reset')) return KeyIcon
  if (a.includes('updated')) return PencilSquareIcon
  return ShieldCheckIcon
}
</script>
