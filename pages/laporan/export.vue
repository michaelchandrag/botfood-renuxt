<template>
  <div>
    <client-only><left-sidebar /></client-only>

    <div class="bg-gray-200 wrapper-content">
      <div>
        <client-only><header-navbar class="hidden lg:block"></header-navbar></client-only>
      </div>
      <div>
        <span class="text-title">Riwayat Export</span>
      </div>
      <div style="height:24px"></div>

      <div style="padding:24px 32px;" class="bg-white rounded-fd">
        <p class="mb-4 text-sm">
          File export diproses di belakang layar. Status diperbarui otomatis sesuai estimasi selesai, dan file tersimpan selama 7 hari.
        </p>

        <div v-if="isLoading" class="text-sm">Memuat data . . .</div>
        <div v-else-if="!jobs.length" class="text-sm">Belum ada export.</div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-sm text-left">
            <thead>
              <tr class="border-b">
                <th class="py-2 pr-4">Jenis</th>
                <th class="py-2 pr-4">Periode</th>
                <th class="py-2 pr-4">Dibuat</th>
                <th class="py-2 pr-4">Status</th>
                <th class="py-2"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="job in jobs" :key="job.id" class="border-b">
                <td class="py-3 pr-4">{{ typeLabel(job.type) }}</td>
                <td class="py-3 pr-4">{{ periodLabel(job) }}</td>
                <td class="py-3 pr-4">{{ $moment(job.created_at).format('DD/MM/YYYY HH:mm') }}</td>
                <td class="py-3 pr-4">
                  <span class="px-2 py-1 rounded-full text-xs font-semibold" :class="statusClass(job.status)">
                    {{ statusLabel(job.status) }}
                  </span>
                  <div v-if="job.eta_at" class="text-xs text-gray-500 mt-1">{{ etaLabel(job) }}</div>
                </td>
                <td class="py-3 text-right">
                  <button v-if="job.status === 'done'" :disabled="downloadingId === job.id"
                    class="shadow bg-blue-500 hover:bg-blue-400 focus:outline-none text-white font-bold py-2 px-4 rounded text-sm"
                    :class="{ 'cursor-not-allowed bg-gray-500 hover:bg-gray-500': downloadingId === job.id }"
                    @click.prevent="download(job)">
                    {{ downloadingId === job.id ? 'Downloading . . .' : 'Download' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
  export default {
    data() {
      return {
        jobs: [],
        isLoading: true,
        downloadingId: null,
        pollTimer: null,
      }
    },
    mounted() {
      this.getJobs()
    },
    beforeDestroy() {
      clearTimeout(this.pollTimer)
    },
    methods: {
      async getJobs() {
        try {
          const { data } = await this.$axios.get('me/report/export_jobs')
          const now = Date.now()
          this.jobs = data.data.map(job => ({
            ...job,
            eta_at: job.estimated_seconds_left !== null ? now + job.estimated_seconds_left * 1000 : null,
          }))
        } catch (err) {
          this.$toast.error('Gagal memuat riwayat export', { duration: 3000 })
        } finally {
          this.isLoading = false
        }
        // cek ulang saat estimasi export tercepat selesai (min 30 detik, maks 5 menit), bukan polling terus-menerus
        clearTimeout(this.pollTimer)
        const activeJobs = this.jobs.filter(job => ['pending', 'processing'].includes(job.status))
        if (activeJobs.length) {
          const secondsLeft = Math.min(...activeJobs.map(job => job.estimated_seconds_left || 0))
          const delay = Math.min(Math.max(secondsLeft, 30), 300)
          this.pollTimer = setTimeout(() => this.getJobs(), delay * 1000)
        }
      },
      async download(job) {
        this.downloadingId = job.id
        try {
          const r = await this.$axios({
            method: 'GET',
            url: `me/report/export_jobs/${job.id}/download`,
            responseType: 'blob',
          })
          const url = window.URL.createObjectURL(new Blob([r.data], {
            'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          }))
          const fileLink = document.createElement('a')
          fileLink.href = url
          fileLink.setAttribute('download', this.fileName(job))
          document.body.appendChild(fileLink)
          fileLink.click()
          document.body.removeChild(fileLink)
        } catch (err) {
          this.$toast.error('Gagal download file. File mungkin sudah kedaluwarsa.', { duration: 3000 })
          this.getJobs()
        } finally {
          this.downloadingId = null
        }
      },
      typeLabel(type) {
        const labels = {
          activity: 'Aktifitas Item',
          atp_period: 'Performa Outlet - Rekap',
          atp_raw: 'Performa Outlet - Data Mentah',
          review: 'Ulasan',
        }
        return labels[type] || type
      },
      periodDates(job) {
        const p = job.params || {}
        if (job.type === 'review') {
          return [p.from_created_at, p.until_created_at]
        }
        if (job.type === 'activity') {
          return [p.from_date, p.until_date]
        }
        return [p.start_date, p.end_date]
      },
      periodLabel(job) {
        const [from, until] = this.periodDates(job)
        if (!from || !until) {
          return '-'
        }
        return `${this.$moment(from).format('DD/MM/YYYY')} - ${this.$moment(until).format('DD/MM/YYYY')}`
      },
      fileName(job) {
        const [from, until] = this.periodDates(job)
        const prefixes = {
          atp_period: 'laporan-performa-outlet',
          atp_raw: 'laporan-performa-outlet-data-mentah',
          review: 'laporan-ulasan',
          activity: 'laporan-aktifitas',
        }
        const prefix = prefixes[job.type] || 'export'
        return `${prefix}_${this.$moment(from).format('YYYY-MM-DD')}_${this.$moment(until).format('YYYY-MM-DD')}.xlsx`
      },
      etaLabel(job) {
        if (job.estimated_seconds_left <= 0) {
          return 'Sebentar lagi selesai'
        }
        return `Estimasi selesai ± ${this.$moment(job.eta_at).format('HH:mm')}`
      },
      statusLabel(status) {
        const labels = {
          pending: 'Menunggu',
          processing: 'Diproses',
          done: 'Selesai',
          failed: 'Gagal',
          expired: 'Kedaluwarsa',
        }
        return labels[status] || status
      },
      statusClass(status) {
        const classes = {
          pending: 'bg-gray-200 text-gray-700',
          processing: 'bg-blue-100 text-blue-700',
          done: 'bg-green-100 text-green-700',
          failed: 'bg-red-100 text-red-700',
          expired: 'bg-yellow-100 text-yellow-700',
        }
        return classes[status] || ''
      },
    },
  }

</script>
