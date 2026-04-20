<template>
    <div v-if="course">
      <button @click="$router.push('/courses')" class="back-btn">← Назад к курсам</button>
      <h2>{{ course.title }}</h2>
  
      <div class="course-detail-card">
        <div class="course-info">
          <span class="course-category">{{ course.category }}</span>
          <p class="course-description">{{ course.description }}</p>
          <div class="course-meta-detail">
            <div><strong>⏱️ Длительность:</strong> {{ course.duration }}</div>
            <div><strong>💵 Стоимость:</strong> {{ course.price }}</div>
          </div>
          <button @click="createApplication" class="btn-primary" style="width: auto; margin-top: 20px;">
            Записаться на курс
          </button>
        </div>
      </div>
  
      <!-- Отзывы -->
      <div class="reviews-section">
        <h3>⭐ Отзывы о курсе</h3>
        
        <div class="add-review">
          <h4>Оставить отзыв</h4>
          <form @submit.prevent="submitReview">
            <div class="rating-input">
              <label>Оценка:</label>
              <div class="stars">
                <span 
                  v-for="star in 5" 
                  :key="star"
                  @click="newReview.rating = star"
                  :class="['star', { active: star <= newReview.rating }]"
                >
                  ★
                </span>
              </div>
            </div>
            <textarea 
              v-model="newReview.comment" 
              placeholder="Ваш отзыв о курсе..."
              rows="4"
              required
            ></textarea>
            <button type="submit" class="btn-primary">Отправить отзыв</button>
          </form>
        </div>
  
        <div v-if="reviews.length === 0" class="empty-state">
          <p>📝 Пока нет отзывов. Будьте первым!</p>
        </div>
        
        <div v-else class="reviews-list">
          <div v-for="review in reviews" :key="review.id" class="review-card">
            <div class="review-header">
              <span class="review-author">{{ review.user_name }}</span>
              <span class="review-rating">
                <span v-for="star in 5" :key="star" :class="{ active: star <= review.rating }">★</span>
              </span>
              <span class="review-date">{{ formatDate(review.created_at) }}</span>
            </div>
            <p class="review-comment">{{ review.comment }}</p>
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
        course: null,
        reviews: [],
        newReview: {
          rating: 5,
          comment: ''
        }
      }
    },
    async mounted() {
      const courseId = this.$route.params.id;
      try {
        const res = await axios.get(`/courses/${courseId}`);
        this.course = res.data.course;
        this.reviews = res.data.reviews || [];
      } catch (err) {
        console.error('Ошибка загрузки курса:', err);
        this.$router.push('/courses');
      }
    },
    methods: {
      createApplication() {
        this.$router.push({
          path: '/create',
          query: {
            course_id: this.course.id,
            course_name: this.course.title
          }
        });
      },
      async submitReview() {
        const user = JSON.parse(localStorage.getItem('user'));
        try {
          await axios.post('/reviews', {
            user_id: user.id,
            course_id: this.course.id,
            rating: this.newReview.rating,
            comment: this.newReview.comment
          });
          
          alert('✅ Спасибо за отзыв!');
          this.newReview = { rating: 5, comment: '' };
          
          const res = await axios.get(`/courses/${this.course.id}`);
          this.reviews = res.data.reviews || [];
        } catch (err) {
          alert('❌ Ошибка отправки отзыва');
        }
      },
      formatDate(date) {
        if (!date) return '';
        return new Date(date).toLocaleDateString('ru-RU');
      }
    }
  }
  </script>
  
  <style scoped>
  .back-btn {
    width: auto;
    padding: 10px 20px;
    background: rgba(255, 255, 255, 0.9);
    color: #4a5568;
    box-shadow: none;
    margin-bottom: 20px;
  }
  
  .course-detail-card {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    padding: 35px;
    border-radius: 20px;
    margin-bottom: 30px;
  }
  
  .course-category {
    display: inline-block;
    padding: 5px 12px;
    background: linear-gradient(135deg, #667eea20 0%, #764ba220 100%);
    border-radius: 20px;
    font-size: 0.85rem;
    font-weight: 600;
    color: #667eea;
    margin-bottom: 15px;
  }
  
  .course-meta-detail {
    display: grid;
    gap: 15px;
    margin-top: 25px;
    padding: 20px;
    background: #f7fafc;
    border-radius: 15px;
  }
  
  .reviews-section {
    margin-top: 40px;
  }
  
  .reviews-section h3 {
    color: white;
    margin-bottom: 25px;
  }
  
  .add-review {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    padding: 30px;
    border-radius: 20px;
    margin-bottom: 30px;
  }
  
  .stars {
    display: flex;
    gap: 10px;
    margin-bottom: 15px;
  }
  
  .star {
    font-size: 32px;
    color: #cbd5e0;
    cursor: pointer;
  }
  
  .star.active {
    color: #f6ad55;
  }
  
  textarea {
    width: 100%;
    padding: 15px;
    border: 2px solid #e2e8f0;
    border-radius: 14px;
    margin-bottom: 20px;
  }
  
  .review-card {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    padding: 25px;
    border-radius: 20px;
    margin-bottom: 15px;
  }
  
  .review-header {
    display: flex;
    gap: 15px;
    margin-bottom: 15px;
    flex-wrap: wrap;
  }
  
  .review-author {
    font-weight: 600;
  }
  
  .review-rating {
    color: #f6ad55;
  }
  
  .review-date {
    margin-left: auto;
    color: #a0aec0;
  }
  </style>