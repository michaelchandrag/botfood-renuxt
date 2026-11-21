import menu from '~/data/menu'

// Cek apakah user boleh membuka route ini berdasarkan level di data/menu.json
// level 1 = master, level 2 = user biasa. Route yang tidak terdaftar di menu dianggap boleh.
export function canAccess (routeName, user) {
  const level = user && user.is_master ? 1 : 2
  for (const m of menu) {
    for (const page of [m, ...m.child]) {
      if (page.route === routeName) return page.level.includes(level)
    }
  }
  return true
}
