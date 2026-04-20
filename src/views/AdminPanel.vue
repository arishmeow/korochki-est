<template>
    <div>
      <h2>👑 Панель администратора</h2>
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Пользователь</th>
              <th>Курс</th>
              <th>Дата начала</th>
              <th>Оплата</th>
              <th>Статус</th>
              <th>Действие</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="app in apps" :key="app.id">
              <td>{{ app.id }}</td>
              <td>{{ app.user_name }}</td>
              <td>{{ app.course_name }}</td>
              <td>{{ formatDate(app.start_date) }}</td>
              <td>{{ app.payment_method === 'cash' ? '💰 Наличные' : '📱 Перевод' }}</td>
              <td>
                <span :class="getStatusClass(app.status)">{{ app.status }}</span>
              </td>
              <td>
                <select v-model="app.status" @change="updateStatus(app)">
                  <option>Новая</option>
                  <option>Идет обучение</option>
                  <option>Обучение завершено</option>
                </select>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  
  export default {
    data() {
      return { apps: [] }
    },
    async mounted() {
      try {
        const res = await axios.get('/admin/applications');
        this.apps = res.data;
      } catch (err) {
        console.error('Ошибка загрузки заявок:', err);
      }
    },
    methods: {
      async updateStatus(app) {
        try {
          await axios.put(`/admin/applications/${app.id}`, { status: app.status });
          alert('✅ Статус обновлен');
        } catch (err) {
          alert('❌ Ошибка обновления статуса');
        }
      },
      formatDate(date) {
        if (!date) return 'Не указана';
        const d = new Date(date);
        return d.toLocaleDateString('ru-RU');
      },
      getStatusClass(status) {
        if (status === 'Новая') return 'status-badge status-new';
        if (status === 'Идет обучение') return 'status-badge status-progress';
        if (status === 'Обучение завершено') return 'status-badge status-completed';
        return '';
      }
    }
  }
  </script>