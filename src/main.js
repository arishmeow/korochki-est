import './style.css'
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import Login from './views/Login.vue'
import Register from './views/Register.vue'
import Applications from './views/Applications.vue'
import CreateApplication from './views/CreateApplication.vue'
import Courses from './views/Courses.vue'
import CourseDetail from './views/CourseDetail.vue'
import AdminPanel from './views/AdminPanel.vue'
import axios from 'axios'
import AdminCourses from './views/AdminCourses.vue'

axios.defaults.baseURL = 'http://localhost:3000/api';

const routes = [
{ path: '/admin/courses', component: AdminCourses, meta: { requiresAuth: true, requiresAdmin: true } },
{ path: '/', redirect: '/login' },
{ path: '/login', component: Login },
{ path: '/register', component: Register },
{ path: '/courses', component: Courses, meta: { requiresAuth: true } },
{ path: '/courses/:id', component: CourseDetail, meta: { requiresAuth: true } },
{ path: '/applications', component: Applications, meta: { requiresAuth: true } },
{ path: '/create', component: CreateApplication, meta: { requiresAuth: true } },
{ path: '/admin', component: AdminPanel, meta: { requiresAuth: true, requiresAdmin: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const user = JSON.parse(localStorage.getItem('user'));
  
  if (to.meta.requiresAuth && !user) {
    next('/login');
  } else if (to.meta.requiresAdmin && user?.login !== 'Admin') {
    next('/courses');
  } else {
    next();
  }
});

const app = createApp(App)
app.use(router)
app.mount('#app')