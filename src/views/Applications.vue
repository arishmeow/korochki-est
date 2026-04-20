<template>
    <div>
      <h2>📋 Мои заявки</h2>
      
      <!-- Вкладки -->
      <div class="tabs">
        <button 
          @click="activeTab = 'applications'"
          :class="['tab', { active: activeTab === 'applications' }]"
        >
          Мои заявки
        </button>
        <button 
          @click="activeTab = 'reviews'"
          :class="['tab', { active: activeTab === 'reviews' }]"
        >
          Мои отзывы
        </button>
      </div>
  
      <!-- Заявки -->
      <div v-if="activeTab === 'applications'">
        <div v-if="applications.length === 0" class="empty-state">
          <p>🎯 У вас пока нет заявок</p>
          <router-link to="/courses" class="btn-primary" style="display: inline-block; margin-top: 20px;">
            Перейти к курсам
          </router-link>
        </div>
        <div v-else class="applications-grid">
          <div v-for="app in applications" :key="app.id" class="application-card">
            <p><strong>📚 Курс:</strong> {{ app.course_name }}</p>
            <p><strong>📅 Дата начала:</strong> {{ formatDate(app.start_date) }}</p>
            <p><strong>💳 Оплата:</strong> {{ app.payment_method === 'cash' ? 'Наличные' : 'Перевод' }}</p>
            <p><strong>📊 Статус:</strong> 
              <span :class="getStatusClass(app.status)">{{ app.status }}</span>
            </p>
            
            <!-- Кнопка "Оставить отзыв" для завершённых курсов -->
            <button 
              v-if="app.status === 'Обучение завершено' && app.course_id"
              @click="goToReview(app.course_id)"
              class="btn-review"
            >
              ⭐ Оставить отзыв
            </button>
          </div>
        </div>
      </div>
  
      <!-- Отзывы -->
      <div v-if="activeTab === 'reviews'">
        <div v-if="myReviews.length === 0" class="empty-state">
          <p>📝 У вас пока нет отзывов</p>
        </div>
        <div v-else class="reviews-grid">
          <div v-for="review in myReviews" :key="review.id" class="review-card">
            <div class="review-header">
              <span class="review-course">{{ review.course_title || 'Курс не указан' }}</span>
              <span class="review-rating">
                <span v-for="star in 5" :key="star" :class="{ active: star <= review.rating }">★</span>
              </span>
            </div>
            <p class="review-comment">{{ review.comment }}</p>
            <span class="review-date">{{ formatDate(review.created_at) }}</span>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  
  export default {
    data() {
      return {
        applications: [],
        myReviews: [],
        activeTab: 'applications'
      }
    },
    async mounted() {
      await this.loadData();
    },
    methods: {
      async loadData() {
        const user = JSON.parse(localStorage.getItem('user'));
        try {
          const [appsRes, reviewsRes] = await Promise.all([
            axios.get(`/applications/${user.id}`),
            axios.get(`/reviews/user/${user.id}`)
          ]);
          this.applications = appsRes.data;
          this.myReviews = reviewsRes.data;
        } catch (err) {
          console.error('Ошибка загрузки данных:', err);
        }
      },
      formatDate(date) {
        if (!date) return 'Не указана';
        const d = new Date(date);
        return d.toLocaleDateString('ru-RU', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        });
      },
      getStatusClass(status) {
        if (status === 'Новая') return 'status-badge status-new';
        if (status === 'Идет обучение') return 'status-badge status-progress';
        if (status === 'Обучение завершено') return 'status-badge status-completed';
        return '';
      },
      goToReview(courseId) {
        this.$router.push(`/courses/${courseId}`);
      }
    }
  }
  </script>
  
  <style scoped>
  .tabs {
    display: flex;
    gap: 10px;
    margin-bottom: 30px;
  }
  
  .tab {
    padding: 12px 24px;
    background: rgba(255, 255, 255, 0.5);
    border: none;
    border-radius: 15px;
    color: #4a5568;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;
    backdrop-filter: blur(10px);
    width: auto;
    box-shadow: none;
    text-transform: none;
    letter-spacing: normal;
  }
  
  .tab:hover {
    background: rgba(255, 255, 255, 0.8);
    transform: translateY(-2px);
  }
  
  .tab.active {
    background: white;
    color: #667eea;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  }
  
  .btn-review {
    margin-top: 15px;
    padding: 10px 20px;
    background: linear-gradient(135deg, #f6ad55 0%, #ed8936 100%);
    box-shadow: 0 4px 15px rgba(237, 137, 54, 0.3);
    width: auto;
  }
  
  .reviews-grid {
    display: grid;
    gap: 20px;
  }
  
  .review-card {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    padding: 25px;
    border-radius: 20px;
  }
  
  .review-course {
    font-weight: 600;
    color: #2d3748;
    font-size: 1.1rem;
  }
  
  @media (max-width: 768px) {
    .tabs {
      flex-direction: column;
    }
    
    .tab {
      width: 100%;
      text-align: center;
    }
  }
  </style>