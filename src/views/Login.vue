<template>
    <div>
      <h2>Вход в систему "Корочки.есть"</h2>
      <form @submit.prevent="login">
        <div>
          <input v-model="form.login" placeholder="Логин" required />
        </div>
        <div>
          <input v-model="form.password" type="password" placeholder="Пароль" required />
        </div>
        <button type="submit">Войти</button>
      </form>
      <p v-if="error" style="color: red">{{ error }}</p>
      <router-link to="/register">Еще не зарегистрированы? Регистрация</router-link>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  
  export default {
    data() {
      return {
        form: { login: '', password: '' },
        error: ''
      }
    },
    methods: {
      async login() {
        try {
          const res = await axios.post('/login', this.form);
          if (res.data.success) {
            localStorage.setItem('user', JSON.stringify(res.data.user));
            if (res.data.user.login === 'Admin') {
              this.$router.push('/admin');
            } else {
              this.$router.push('/applications');
            }
          }
        } catch (err) {
          this.error = err.response?.data?.error || 'Неверный логин или пароль';
        }
      }
    }
  }
  </script>