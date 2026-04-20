<template>
    <div>
      <h2>📚 Каталог курсов</h2>
      
      <!-- Фильтр по категориям -->
      <div class="categories-filter">
        <button 
          v-for="cat in categories" 
          :key="cat"
          @click="selectedCategory = cat"
          :class="['category-btn', { active: selectedCategory === cat }]"
        >
          {{ cat }}
        </button>
      </div>
  
      <div v-if="filteredCourses.length === 0" class="empty-state">
        <p>🔍 Курсы не найдены</p>
      </div>
      
      <div v-else class="courses-grid">
        <div v-for="course in filteredCourses" :key="course.id" class="course-card">
          <div class="course-category">{{ course.category }}</div>
          <h3>{{ course.title }}</h3>
          <p class="course-description">{{ course.description }}</p>
          <div class="course-meta">
            <span>⏱️ {{ course.duration }}</span>
            <span>💵 {{ course.price }}</span>
          </div>
          <div class="course-actions">
            <button @click="viewCourse(course.id)" class="btn-secondary">Подробнее</button>
            <button @click="createApplication(course)" class="btn-primary">Записаться</button>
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
        courses: [],
        selectedCategory: 'Все',
        categories: ['Все']
      }
    },
    computed: {
      filteredCourses() {
        if (this.selectedCategory === 'Все') {
          return this.courses;
        }
        return this.courses.filter(c => c.category === this.selectedCategory);
      }
    },
    async mounted() {
      try {
        const res = await axios.get('/courses');
        this.courses = res.data;
        
        // Собираем уникальные категории
        const cats = new Set(this.courses.map(c => c.category));
        this.categories = ['Все', ...cats];
      } catch (err) {
        console.error('Ошибка загрузки курсов:', err);
      }
    },
    methods: {
      viewCourse(id) {
        this.$router.push(`/courses/${id}`);
      },
      createApplication(course) {
        this.$router.push({
          path: '/create',
          query: {
            course_id: course.id,
            course_name: course.title
          }
        });
      }
    }
  }
  </script>
  
  <style scoped>
  .categories-filter {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    margin-bottom: 30px;
  }
  
  .category-btn {
    padding: 10px 20px;
    background: rgba(255, 255, 255, 0.9);
    border: 2px solid transparent;
    border-radius: 25px;
    color: #4a5568;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;
    backdrop-filter: blur(10px);
    width: auto;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  }
  
  .category-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  }
  
  .category-btn.active {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  }
  
  .courses-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 25px;
  }
  
  .course-card {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    padding: 25px;
    border-radius: 20px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    border: 1px solid rgba(255, 255, 255, 0.3);
    display: flex;
    flex-direction: column;
    animation: slideIn 0.5s ease;
  }
  
  .course-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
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
    align-self: flex-start;
  }
  
  .course-card h3 {
    color: #2d3748;
    margin-bottom: 12px;
    font-size: 1.3rem;
  }
  
  .course-description {
    color: #718096;
    line-height: 1.6;
    margin-bottom: 15px;
    flex: 1;
  }
  
  .course-meta {
    display: flex;
    justify-content: space-between;
    padding: 15px 0;
    border-top: 1px solid #e2e8f0;
    border-bottom: 1px solid #e2e8f0;
    margin-bottom: 15px;
    color: #4a5568;
    font-weight:500;
  }
  
  .course-actions {
    display: flex;
    gap: 10px;
  }
  
  .btn-secondary {
    flex: 1;
    background: white;
    color: #667eea;
    border: 2px solid #667eea;
    box-shadow: none;
  }
  
  .btn-secondary:hover {
    background: #667eea10;
  }
  
  .btn-primary {
    flex: 1;
  }
  
  @media (max-width: 768px) {
    .courses-grid {
      grid-template-columns: 1fr;
    }
    
    .course-actions {
      flex-direction: column;
    }
  }
  </style>