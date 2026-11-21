<template>
  <div>
    <div style="background: #fafafa">
      <Nuxt />
    </div>
  </div>
</template>

<script>
import { canAccess } from "~/lib/page-access";

export default {
  middleware: "auth-ssr",
  mounted() {
    // cek level setelah data user dari localStorage terbaca (lihat middleware/auth-ssr.js)
    if (!canAccess(this.$route.name, this.$store.state.user.user)) {
      this.$router.replace("/error/403");
    }
  },
  created() {
    this.$axios.defaults.headers.common["Authorization"] =
      "Bearer " + this.$cookies.get("_tk");

    this.$api.defaults.headers.common["Authorization"] =
      "Bearer " + this.$cookies.get("_tk");
  },
  computed: {
    user() {
      return this.$store.state.user.user;
    },
  },
};
</script>

<style>

.icon-height {
  height: 50px !important;
  width: 50px !important;
}
.wrapper-content{
  overflow-x: hidden;
  background-color: #E5E5E5 !important;
}

body::-webkit-scrollbar,
.scroll__::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
body::-webkit-scrollbar-track,
.scroll__::-webkit-scrollbar-track {
  background: #c8d0d4;
}
body::-webkit-scrollbar-thumb,
.scroll__::-webkit-scrollbar-thumb {
  background-color: #64767f;
  border-radius: 20px;
  border: 3px solid #64767f;
}
</style>
