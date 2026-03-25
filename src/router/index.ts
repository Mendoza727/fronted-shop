import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAdminSessionStore } from '@/stores/adminSession'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/modules/auth/views/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/',
      component: () => import('@/app/layouts/DefaultLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: '', redirect: { name: 'products' } },
        {
          path: 'products',
          name: 'products',
          component: () => import('@/modules/products/views/ProductListView.vue'),
        },
        {
          path: 'products/:id',
          name: 'product-detail',
          component: () => import('@/modules/products/views/ProductDetailView.vue'),
        },
        {
          path: 'admin/login',
          name: 'admin-login',
          component: () => import('@/modules/admin/views/AdminLoginView.vue'),
        },
        {
          path: 'admin',
          name: 'admin',
          component: () => import('@/modules/admin/views/AdminProductsView.vue'),
          meta: { requiresAdmin: true },
        },
      ],
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  const admin = useAdminSessionStore()
  const needsAuth = to.matched.some((r) => r.meta.requiresAuth)
  if (needsAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.name === 'login' && auth.isAuthenticated) {
    return { name: 'products' }
  }
  const needsAdmin = to.matched.some((r) => r.meta.requiresAdmin)
  if (needsAdmin && !admin.isAdminLoggedIn) {
    return { name: 'admin-login', query: { redirect: to.fullPath } }
  }
  if (to.name === 'admin-login' && admin.isAdminLoggedIn) {
    return { name: 'admin' }
  }
})

export default router
