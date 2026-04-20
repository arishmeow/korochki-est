<template>
    <div>
      <div class="page-header">
        <h2>📝 Управление курсами</h2>
        <button @click="openModal()" class="btn-primary" style="width: auto;">
          ➕ Добавить курс
        </button>
      </div>
  
      <!-- Модальное окно создания/редактирования -->
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal">
          <h3>{{ editingCourse ? 'Редактировать курс' : 'Новый курс' }}</h3>
          <form @submit.prevent="saveCourse">
            <div>
              <label>Название курса</label>
              <input v-model="form.title" required />
            </div>
            <div>
              <label>Описание</label>
              <textarea v-model="form.description" rows="4" required></textarea>
            </div>
            <div>
              <label>Длительность</label>
              <input v-model="form.duration" placeholder="Например: 6 месяцев" required />
            </div>
            <div>
              <label>Стоимость</label>
              <input v-model="form.price" placeholder="Например: 45 000 ₽" required />
            </div>
            <div>
              <label>Категория</label>
              <input v-model="form.category" placeholder="Например: Программирование" required />
            </div>
            <div class="modal-actions">
              <button type="button" @click="closeModal" class="btn-secondary">Отмена</button>
              <button type="submit" class="btn-primary">Сохранить</button>
            </div>
          </form>
        </div>
      </div>
  
      <!-- Таблица курсов -->
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Название</th>
              <th>Категория</th>
              <th>Длительность</th>
              <th>Стоимость</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="course in courses" :key="course.id">
              <td>{{ course.id }}</td>
              <td>{{ course.title }}</td>
              <td>{{ course.category }}</td>
              <td>{{ course.duration }}</td>
              <td>{{ course.price }}</td>
              <td class="actions">
                <button @click="openModal(course)" class="btn-icon" title="Редактировать">✏️</button>
                <button @click="deleteCourse(course.id)" class="btn-icon" title="Удалить">🗑️</button>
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
      return {
        courses: [],
        showModal: false,
        editingCourse: null,
        form: {
          title: '',
          description: '',
          duration: '',
          price: '',
          category: ''
        }
      }
    },
    async mounted() {
      await this.loadCourses();
    },
    methods: {
      async loadCourses() {
        try {
          const res = await axios.get('/admin/courses');
          this.courses = res.data;
        } catch (err) {
          console.error('Ошибка загрузки курсов:', err);
        }
      },
      openModal(course = null) {
        if (course) {
          this.editingCourse = course;
          this.form = { ...course };
        } else {
          this.editingCourse = null;
          this.form = { title: '', description: '', duration: '', price: '', category: '' };
        }
        this.showModal = true;
      },
      closeModal() {
        this.showModal = false;
        this.editingCourse = null;
      },
      async saveCourse() {
        try {
          if (this.editingCourse) {
            await axios.put(`/admin/courses/${this.editingCourse.id}`, this.form);
            alert('✅ Курс обновлен');
          } else {
            await axios.post('/admin/courses', this.form);
            alert('✅ Курс создан');
          }
          this.closeModal();
          await this.loadCourses();
        } catch (err) {
          alert('❌ Ошибка сохранения курса');
        }
      },
      async deleteCourse(id) {
        if (!confirm('Удалить курс? Это также удалит связанные заявки.')) return;
        try {
          await axios.delete(`/admin/courses/${id}`);
          alert('✅ Курс удален');
          await this.loadCourses();
        } catch (err) {
          alert('❌ Ошибка удаления курса');
        }
      }
    }
  }
  </script>
  
  <style scoped>
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30px;
    flex-wrap: wrap;
    gap: 20px;
  }
  
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(5px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
    padding: 20px;
  }
  
  .modal {
    background: white;
    border-radius: 24px;
    padding: 30px;
    max-width: 600px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
    animation: slideIn 0.3s ease;
  }
  
  .modal h3 {
    margin-bottom: 25px;
    color: #2d3748;
  }
  
  .modal form div {
    margin-bottom: 20px;
  }
  
  .modal label {
    display: block;
    margin-bottom: 8px;
    color: #4a5568;
    font-weight: 500;
  }
  
  .modal input,
  .modal textarea {
    width: 100%;
    padding: 12px 16px;
    border: 2px solid #e2e8f0;
    border-radius: 12px;
    font-size: 15px;
  }
  
  .modal-actions {
    display: flex;
    gap: 15px;
    margin-top: 30px;
  }
  
  .modal-actions button {
    flex: 1;
  }
  
  .actions {
    display: flex;
    gap: 10px;
  }
  
  .btn-icon {
    width: auto;
    padding: 8px 12px;
    background: transparent;
    box-shadow: none;
    font-size: 18px;
  }
  
  .btn-icon:hover {
    background: #f7fafc;
    transform: scale(1.1);
  }
  
  @media (max-width: 768px) {
    .page-header {
      flex-direction: column;
      align-items: stretch;
    }
    
    .page-header button {
      width: 100%;
    }
    
    .modal {
      padding: 20px;
    }
    
    .modal-actions {
      flex-direction: column;
    }
  }
  </style>