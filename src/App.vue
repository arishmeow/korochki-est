<template>
  <div id="app">
    <nav v-if="user" :class="{ scrolled: isScrolled }">
      <router-link to="/courses">📚 Курсы</router-link>
      <router-link to="/applications">📋 Мои заявки</router-link>
      <router-link to="/create">✨ Новая заявка</router-link>
      <router-link v-if="isAdmin" to="/admin">👑 Админка</router-link>
      <router-link v-if="isAdmin" to="/admin/courses">📝 Управление курсами</router-link>
      <a href="#" @click.prevent="logout">🚪 Выйти ({{ user.full_name }})</a>
    </nav>
    <router-view />
  </div>
</template>

<script>
export default {
  data() {
    return {
      isScrolled: false
    }
  },
  computed: {
    user() {
      return JSON.parse(localStorage.getItem('user'));
    },
    isAdmin() {
      const user = JSON.parse(localStorage.getItem('user'));
      return user && user.login === 'Admin';
    }
  },
  mounted() {
    window.addEventListener('scroll', this.handleScroll);
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this.handleScroll);
  },
  methods: {
    logout() {
      localStorage.removeItem('user');
      this.$router.push('/login');
    },
    handleScroll() {
      this.isScrolled = window.scrollY > 20;
    }
  }
}
</script>