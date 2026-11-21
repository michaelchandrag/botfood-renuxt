<template>
  <div ref="root" class="relative" @keydown.esc="close">
    <button type="button"
      class="filter-dropdown__toggle w-full flex items-center gap-2 py-3 px-4 bg-white border rounded-lg text-left focus:outline-none"
      :class="open ? 'border-green-food filter-dropdown__toggle--open' : 'border-gray-300'"
      :aria-expanded="open ? 'true' : 'false'" aria-haspopup="listbox" @click="toggle">
      <span class="flex-auto truncate min-w-0" :class="isDefault ? 'text-gray-700' : 'text-ink font-semibold'">
        {{ selectedLabel }}
      </span>
      <svg class="flex-none h-4 w-4 text-muted transition-transform duration-150" :class="open ? 'rotate-180' : ''"
        viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fill-rule="evenodd"
          d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
          clip-rule="evenodd" />
      </svg>
    </button>

    <ul v-if="open" role="listbox"
      class="absolute left-0 right-0 mt-1 z-50 bg-white border border-line rounded-lg shadow-lg py-1 max-h-72 overflow-auto">
      <li v-for="opt in visibleOptions" :key="String(opt.value)" role="option"
        :aria-selected="isActive(opt) ? 'true' : 'false'">
        <button type="button" class="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left text-sm"
          :class="isActive(opt) ? 'bg-brand-tint text-green-food font-semibold' : 'text-ink hover:bg-canvas'"
          @click="select(opt)">
          <span>{{ opt.label }}</span>
          <svg v-if="isActive(opt)" class="h-4 w-4 flex-none" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fill-rule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clip-rule="evenodd" />
          </svg>
        </button>
      </li>
    </ul>
  </div>
</template>

<script>
// Dropdown filter: v-model untuk nilai, @change dipanggil setelah user memilih.
// options: [{ label, value, hidden? }]. Opsi terakhir biasanya "Semua ..." (nilai default).
export default {
  props: {
    value: { default: null },
    options: { type: Array, required: true },
  },
  data() {
    return { open: false };
  },
  computed: {
    visibleOptions() {
      return this.options.filter((o) => !o.hidden);
    },
    selected() {
      return this.options.find((o) => this.isActive(o));
    },
    selectedLabel() {
      return this.selected ? this.selected.label : "";
    },
    isDefault() {
      const last = this.visibleOptions[this.visibleOptions.length - 1];
      return !this.selected || (last && this.selected === last);
    },
  },
  methods: {
    isActive(opt) {
      // == agar 1/"1"/true dan 0/false tetap cocok, tapi null hanya cocok dengan null/undefined/""
      if (opt.value === null || opt.value === "") {
        return this.value === null || this.value === undefined || this.value === "";
      }
      return this.value !== null && this.value !== "" && this.value == opt.value;
    },
    toggle() {
      this.open = !this.open;
    },
    close() {
      this.open = false;
    },
    select(opt) {
      this.open = false;
      if (this.isActive(opt)) return;
      this.$emit("input", opt.value);
      this.$nextTick(() => this.$emit("change", opt.value));
    },
    onDocClick(e) {
      if (this.open && this.$refs.root && !this.$refs.root.contains(e.target)) this.open = false;
    },
  },
  mounted() {
    document.addEventListener("click", this.onDocClick, true);
  },
  beforeDestroy() {
    document.removeEventListener("click", this.onDocClick, true);
  },
};
</script>
