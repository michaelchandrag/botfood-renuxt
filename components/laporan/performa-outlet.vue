<template>
  <div style="padding:24px 32px;margin-bottom:16px;" class="flex bg-white rounded-fd items-center">
    <form class="w-full max-w-m">
      <div class="md:flex md:items-center mb-6">
        <div class="md:w-full">
          <label class="block font-bold mb-1 md:mb-0 pr-4">
            Performa Outlet
          </label>
          <label>
            Rekap performa dari rata-rata outlet beroperasi dan rata-rata item aktif dalam jangka waktu yang telah
            ditentukan.
          </label>
        </div>
      </div>
      <div class="md:flex md:items-center mb-3 -m-1">
        <div class="w-full md:w-6/12 lg:w-3/12 cursor-pointer items-center relative p-3">
          <vue-datepicker-2 v-model="daterange" placeholder="Periode Laporan" style="width:100%;height:50px;"
            :type="'date'" @input="changePeriod()" :range="true" :format="'DD/MM/YYYY'" :value-type="'YYYY-MM-DD'" :disabled-date="disabledDates">
            <template #icon-calendar><img src="~/assets/png/icon-calendar.png" width="20px"
                height="20px"></template>
          </vue-datepicker-2>
        </div>
        <div class="md:w-1/12 p-1">
        </div>
        <div class="md:w-2/12 p-1">
          <div class="">
            <button v-if="isDownload"
              class="cursor-not-allowed shadow bg-gray-500 hover:bg-gray-400 focus:shadow-outline focus:outline-none text-white font-bold py-2 px-4 rounded text-sm">
              <span class="animate-spin">Downloading . . .</span>
            </button>
            <button v-if="!isDownload"
              class="shadow bg-blue-500 hover:bg-blue-400 focus:shadow-outline focus:outline-none text-white font-bold py-2 px-4 rounded text-sm"
              @click.prevent="download()">
              <span v-if="!isDownload">Download</span>
            </button>
          </div>
        </div>
        <div class="md:w-2/12 p-1">
          <div class="">
            <button v-if="isDownloadRaw"
              class="cursor-not-allowed shadow bg-gray-500 hover:bg-gray-400 focus:shadow-outline focus:outline-none text-white font-bold py-2 px-4 rounded text-sm">
              <span class="animate-spin">Downloading Data Mentah. . .</span>
            </button>
            <button v-if="!isDownloadRaw"
              class="shadow bg-blue-500 hover:bg-blue-400 focus:shadow-outline focus:outline-none text-white font-bold py-2 px-4 rounded text-sm"
              @click.prevent="downloadRaw()">
              <span v-if="!isDownloadRaw">Download Data Mentah</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  </div>
</template>

<script>
  import 'vue2-datepicker/index.css';
  import VueDatePicker2 from 'vue2-datepicker';
  export default {
    components: {
      'vue-datepicker-2': VueDatePicker2,
    },
    data() {
      return {
        isDownload: false,
        isDownloadRaw: false,
        statusDropdownFrom: false,
        statusDropdownUntil: false,
        daterange: [],
        filters: {
          fromDate: this.$moment().subtract(7, "days").format('YYYY-MM-DD'),
          untilDate: this.$moment().subtract(1, "days").format('YYYY-MM-DD')
        }
      }
    },
    methods: {
      changePeriod() {
        if (this.daterange.length > 0) {
          this.filters.fromDate = this.daterange[0] ? this.$moment(this.daterange[0]).format(
            'YYYY-MM-DD 00:00:00') : '';
          this.filters.untilDate = this.daterange[1] ? this.$moment(this.daterange[1]).format(
            'YYYY-MM-DD 23:59:59') : '';
        }
      },
      async download() {
        this.isDownload = true
        try {
          await this.$axios.post('me/report/export_jobs', {
            type: 'atp_period',
            params: {
              start_date: this.$moment(this.filters.fromDate).format('YYYY-MM-DD'),
              end_date: this.$moment(this.filters.untilDate).format('YYYY-MM-DD'),
            },
          })
          this.$toast.success('Export sedang diproses. Anda akan dialihkan ke halaman Riwayat Export dalam 3 detik.', { duration: 3000 })
          setTimeout(() => this.$router.push('/laporan/export'), 3000)
        } catch (err) {
          const errors = err.response && err.response.data && err.response.data.errors
          this.$toast.error(errors && errors.length ? errors[0].detail : 'Gagal membuat export', { duration: 4000 })
          this.isDownload = false
        }
      },
      async downloadRaw() {
        this.isDownloadRaw = true
        try {
          await this.$axios.post('me/report/export_jobs', {
            type: 'atp_raw',
            params: {
              start_date: this.$moment(this.filters.fromDate).format('YYYY-MM-DD'),
              end_date: this.$moment(this.filters.untilDate).format('YYYY-MM-DD'),
            },
          })
          this.$toast.success('Export sedang diproses. Anda akan dialihkan ke halaman Riwayat Export dalam 3 detik.', { duration: 3000 })
          setTimeout(() => this.$router.push('/laporan/export'), 3000)
        } catch (err) {
          const errors = err.response && err.response.data && err.response.data.errors
          this.$toast.error(errors && errors.length ? errors[0].detail : 'Gagal membuat export', { duration: 4000 })
          this.isDownloadRaw = false
        }
      },
      disabledDates (date) {
        var now = new Date()
        var maxDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0)
        return date >= maxDate
      }
    }
  }

</script>

<style>
  .border-date {
    border: 1px solid black;
    padding: 3px;
  }

</style>
