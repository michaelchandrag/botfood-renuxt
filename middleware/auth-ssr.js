import { canAccess } from '~/lib/page-access'

export default function ({
  redirect,
  app,
  route
}) {
  var _ac = app.$cookies.get('hbGciOiJIUzI1NiJ9')

  if (_ac != "RwOlwvXC9hcGkuYm90Zm9vZC54eXoiLCJkYXRhIjp7ImJyYW5kIjp7Im") {
    return redirect('/login')
  }

  const user = app.store.state.user.user || {}

  // Data user disimpan di localStorage (vuex-persist), jadi belum tersedia di server.
  // Saat refresh, cek level dilakukan di client oleh layouts/default.vue.
  if (process.server && user.is_master === undefined) return

  if (!canAccess(route.name, user)) {
    return redirect('/error/403')
  }
}
