<template>
    <div>
      <h2>✨ Новая заявка на обучение</h2>
      <form @submit.prevent="submit">
        <div>
          <input 
            v-model="form.course_name" 
            placeholder="Название курса" 
            required
            :readonly="!!$route.query.course_name"
          />
        </div>
        <div>
          <label>Дата начала обучения</label>
          <input v-model="form.start_date" type="date" required :min="minDate" />
        </div>
        <div>
          <label>Способ оплаты</label>
          <select v-model="form.payment_method" required>
            <option value="">Выберите способ оплаты</option>
            <option value="cash">💰 Наличные</option>
            <option value="transfer">📱 Перевод по номеру телефона</option>
          </select>
        </div>
        <button type="submit">📤 Отправить заявку</button>
      </form>
      <p v-if="success" style="color: green">✅ Заявка успешно отправлена! Перенаправляем...</p>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  
  export default {
    data() {
      return {
        form: {
          course_name: '',
          start_date: '',
          payment_method: ''
        },
        success: false,
        minDate: new Date().toISOString().split('T')[0]
      }
    },
    mounted() {
      // Если пришли с карточки курса - подставляем название
      if (this.$route.query.course_name) {
        this.form.course_name = this.$route.query.course_name;
      }
    },
    methods: {
      async submit() {
        const user = JSON.parse(localStorage.getItem('user'));
        try {
          await axios.post('/applications', {
            ...this.form,
            user_id: user.id,
            course_id: this.$route.query.course_id || null
          });
          this.success = true;
          setTimeout(() => this.$router.push('/applications'), 1500);
        } catch (err) {
          alert('❌ Ошибка создания заявки');
        }
      }
    }
  }
  </script>
  
  <style scoped>
  label {
    display: block;
    margin-bottom: 8px;
    color: #4a5568;
    font-weight: 500;
  }
  
  input[readonly] {
    background: #f7fafc;
    cursor: default;
  }
  </style>