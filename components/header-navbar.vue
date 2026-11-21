<template>
    <div class="app-header bg-white border-b border-line -ml-10 -mr-5 px-8 -mt-10 py-3 mb-8">
        <div class="flex justify-end">
            <div class="relative inline-block text-left">
                <button @click.prevent="btn = !btn" type="button"
                    class="flex items-center gap-3 rounded-lg pl-1 pr-2 py-1 hover:bg-canvas focus:outline-none"
                    id="menu-button" :aria-expanded="btn ? 'true' : 'false'" aria-haspopup="true">
                    <span class="h-8 w-8 rounded-full bg-brand-tint text-green-food text-sm font-bold flex items-center justify-center">{{ initial }}</span>
                    <span class="text-sm font-semibold text-ink">{{ name }}</span>
                    <svg class="h-4 w-4 text-muted" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"
                        fill="currentColor" aria-hidden="true">
                        <path fill-rule="evenodd"
                            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                            clip-rule="evenodd" />
                    </svg>
                </button>

                <div v-show="btn"
                    class="origin-top-right absolute right-0 mt-2 w-48 rounded-lg bg-white border border-line shadow-lg z-20 py-1"
                    role="menu" aria-labelledby="menu-button">
                    <a href="/logout" class="block px-4 py-2 text-sm text-ink hover:bg-canvas" role="menuitem">Keluar</a>
                </div>
            </div>
        </div>
    </div>
</template>
<script>

export default {
    data() {
        return {
            btn: false
        }
    },
    computed: {
        name() {
            const u = this.$store.state.user.user || {}
            if (u.is_master) return u.name || ''
            return (u.user && u.user.name) || ''
        },
        initial() {
            return (this.name || '?').trim().charAt(0).toUpperCase()
        }
    }
}
</script>
