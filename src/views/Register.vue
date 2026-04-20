<template>
    <div>
      <h2>Регистрация</h2>
      <form @submit.prevent="register">
        <div><input v-model="form.login" placeholder="Логин (лат/цифры, мин 6)" required /></div>
        <div><input v-model="form.password" type="password" placeholder="Пароль (мин 8)" required /></div>
        <div><input v-model="form.full_name" placeholder="ФИО (Кириллица)" required /></div>
        <div><input v-model="form.phone" placeholder="Телефон: 8(XXX)XXX-XX-XX" required /></div>
        <div><input v-model="form.email" placeholder="Email" type="email" required /></div>
        <button type="submit">Создать пользователя</button>
      </form>
      <p v-if="error" style="color: red">{{ error }}</p>
      <router-link to="/login">Уже зарегистрированы? Войти</router-link>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  
  export default {
    data() {
      return {
        form: { login: '', password: '', full_name: '', phone: '', email: '' },
        error: ''
      }
    },
    methods: {
      async register() {
        try {
          await axios.post('/register', this.form);
          alert('Регистрация успешна! Теперь войдите.');
          this.$router.push('/login');
        } catch (err) {
          this.error = err.response?.data?.error || 'Ошибка';
        }
      }
    }
  }
  </script>