<template>
  <div>
    <!-- Top bar: hanya di bawah 1024px (mobile & tablet) -->
    <div class="sidebar-topbar lg:hidden fixed top-0 inset-x-0 h-16 bg-white flex items-center justify-between px-4 border-b border-line">
      <nuxt-link to="/">
        <img src="~/assets/svg/logo.svg" class="h-6" alt="Botfood" />
      </nuxt-link>
      <button type="button" class="p-2 -mr-2 focus:outline-none" aria-label="Buka menu" @click.prevent="showNav = true">
        <svg width="24" height="18" viewBox="0 0 24 18" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="24" height="4" transform="matrix(-1 0 0 1 24 0)" fill="#9ca3af" />
          <rect width="24" height="4" transform="matrix(-1 0 0 1 24 14)" fill="#9ca3af" />
          <rect width="18" height="4" transform="matrix(-1 0 0 1 24 7)" fill="#9ca3af" />
        </svg>
      </button>
    </div>

    <!-- Overlay saat drawer terbuka -->
    <div v-show="showNav" class="sidebar-overlay lg:hidden fixed inset-0 bg-black bg-opacity-40" @click="showNav = false"></div>

    <!-- Sidebar: statis di desktop, drawer geser di mobile/tablet -->
    <aside id="header-main"
      class="sidebar-group fixed top-0 left-0 bg-white h-screen px-4 pt-7 pb-10 border-r border-line transition-transform duration-300 ease-in-out lg:translate-x-0"
      :class="showNav ? 'translate-x-0 shadow-xl' : '-translate-x-full'">
      <div class="flex justify-between items-center px-3 pb-7">
        <nuxt-link to="/">
          <img src="~/assets/svg/logo.svg" class="h-6" alt="Botfood" />
        </nuxt-link>
        <button type="button" class="lg:hidden p-2 -mr-2 text-gray-500 focus:outline-none" aria-label="Tutup menu" @click.prevent="showNav = false">
          <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" /></svg>
        </button>
      </div>
      <div class="px-3 -mt-5 mb-4 text-[10px] leading-tight text-gray-400">
        {{ appVersion }}<span v-if="buildLabel"> &middot; {{ buildLabel }}</span>
      </div>

    <div>
      <select @change="onChange($event)" v-model="valueDropdown" v-show="!this.$store.state.user.user.is_master"
        id="countries"
        class="border mb-5 border-line bg-canvas text-ink text-sm font-semibold rounded-lg block w-full px-3 py-2.5">
        <option v-for="(a,i) in this.$store.state.user.user.user_brands" :value="a" :key="i">
          {{a.brand_name}}
        </option>
      </select>
      <ul>


        <li style="cursor:pointer;" v-for="(menu, i) in menu" :key="i" class=""
          v-show="menu.level.includes(userLevel) && menu.isShow">

          <div :class="
            $route.name === menu.route
              ? 'nav-item--active'
              : ''
          " @click.prevent="
            !menu.child.length ? $router.push(menu.link) : openMenu(i)
          " class="nav-item flex justify-between items-center px-3 py-2.5 rounded-lg mb-0.5">
            <button class="flex items-center">
              <client-only>
                <icon-base id="menu" :name="menu.icon" />
              </client-only>
              <span class="ml-2">{{ menu.label }}</span>
              <span v-if="menu.isNew" class="ml-2 text-[11px] font-semibold leading-none bg-green-food text-white rounded-full px-2 py-1">Baru</span>
            </button>

            <div v-if="menu.child.length">
              <client-only>
                <icon-base id="menu" name="chevron-down" />
              </client-only>
            </div>
          </div>
          <div
            v-if="selectedMenu === i || $route.name.split('-')[0].toLowerCase() == menu.label.toLowerCase() || (menu.label.toLowerCase() == 'pengaturan' && $route.name.split('-')[0].toLowerCase() == 'setting') || (menu.label.toLowerCase() == 'pengaturan' && $route.name.split('-')[0].toLowerCase() == 'account') "
            class="mb-2">
            <ul>
              <li v-for="(child, ix) in menu.child" :key="ix" class="" v-show="child.isShow">
                <div :class="
                  $route.name === child.route
                    ? 'nav-item--active'
                    : ''
                " class="nav-item nav-item--child flex justify-between items-center pl-11 pr-3 py-2 rounded-lg mb-0.5">
                  <button @click.prevent="$router.push(child.link)">
                    <span>{{ child.label }}</span>
                  </button>
                </div>
              </li>
            </ul>
          </div>
        </li>
      </ul>
    </div>
    </aside>
  </div>
</template>

<script>
import menu from "@/data/menu";
export default {
  data() {
    return {
      appVersion: process.env.appVersion || '-',
      buildTime: process.env.buildTime || '',
      menu,
      subMenuLaporan: false,
      showNav: false,
      selectedMenu: "",
      valueDropdown: null,
      data: this.$store.state.user.user.user_brands,
    };
  },
  mounted () {
    this.handleUserBrand()
  },
  watch: {
    '$store.state.user.user.user_brands': function () {
      this.handleUserBrand()
    },
    showNav (open) {
      // kunci scroll halaman saat drawer terbuka
      document.body.style.overflow = open ? 'hidden' : ''
    },
    $route () {
      this.showNav = false
    }
  },
  beforeDestroy () {
    document.body.style.overflow = ''
  },
  computed: {
    user() {
      return this.$store.state.user.user;
    },
    userLevel() {
      return this.user.is_master ? 1 : 2;
    },
    buildLabel() {
      if (!this.buildTime) return ''
      try { return this.$moment(this.buildTime).format('DD MMM YYYY HH:mm') } catch (e) { return this.buildTime }
    },
  },

  methods: {
    handleUserBrand () {
      var userBrands = this.$store.state.user.user.user_brands
      for (var idx in userBrands) {
        var userBrand = userBrands[idx]
        if (userBrand.is_thumbnail == 1) {
          this.valueDropdown = userBrand
        }
      }
    },
    keluar() {
      this.$router.push("/login");
    },
    openMenu(index) {
      this.selectedMenu === index
        ? (this.selectedMenu = "")
        : (this.selectedMenu = index);
      // this.selectedMenu = index;
      // console.log("tes");
    },
    onChange(e){
      this.$store.commit("user/setDropdown", this.valueDropdown);
      this.$axios.post("me/user_brand_thumbnail",{
        brand_id: this.valueDropdown.brand_id
      }).then(a=>{
        this.$cookies.set("_tk", a.data.data.token, {
          path: "/",
          maxAge: 60 * 60 * 24 * 7,
        })
        window.location.reload();
      })
      
    }
  },
};
</script>

<style>

.btn-height {
  height: 48px;
}
.sidebar-group::-webkit-scrollbar {
  width: 0;
  /* Remove scrollbar space */
  background: transparent;
  /* Optional: just make scrollbar invisible */
}
</style>
