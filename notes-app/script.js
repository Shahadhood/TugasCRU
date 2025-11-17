// تطبيق ملاحظاتي الخاص - JavaScript

// تخزين الملاحظات
let notes = JSON.parse(localStorage.getItem('notes')) || [];
let editingNoteId = null;

// العناصر
const noteForm = document.getElementById('note-form');
const notesContainer = document.getElementById('notes-container');
const searchInput = document.getElementById('search-input');
const filterButtons = document.querySelectorAll('.filter-btn');
const clearAllBtn = document.getElementById('clear-all');
const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-form');
const closeModalBtn = document.getElementById('close-modal');
const cancelEditBtn = document.getElementById('cancel-edit');

// إحصائيات
const totalNotesEl = document.getElementById('total-notes');
const importantNotesEl = document.getElementById('important-notes');
const categoriesCountEl = document.getElementById('categories-count');

// متغيرات الفلترة
let currentFilter = 'all';
let currentSearch = '';

// تهيئة التطبيق
function init() {
  renderNotes();
  updateStats();
  setupEventListeners();
}

// إعداد مستمعي الأحداث
function setupEventListeners() {
  // إرسال نموذج الملاحظة الجديدة
  noteForm.addEventListener('submit', handleNoteSubmit);
  
  // البحث
  searchInput.addEventListener('input', handleSearch);
  
  // الفلترة
  filterButtons.forEach(btn => {
    btn.addEventListener('click', handleFilter);
  });
  
  // حذف الكل
  clearAllBtn.addEventListener('click', handleClearAll);
  
  // النافذة المنبثقة
  closeModalBtn.addEventListener('click', closeModal);
  cancelEditBtn.addEventListener('click', closeModal);
  editModal.addEventListener('click', (e) => {
    if (e.target === editModal) closeModal();
  });
  
  // تعديل النموذج
  editForm.addEventListener('submit', handleEditSubmit);
}

// إنشاء ملاحظة جديدة
function handleNoteSubmit(e) {
  e.preventDefault();
  
  const title = document.getElementById('judul').value.trim();
  const content = document.getElementById('isi').value.trim();
  const category = document.getElementById('category').value;
  const important = document.getElementById('important').checked;
  const color = document.querySelector('input[name="color"]:checked').value;
  
  if (!title || !content) {
    showNotification('الرجاء ملء جميع الحقول!', 'error');
    return;
  }
  
  const note = {
    id: Date.now(),
    title,
    content,
    category,
    important,
    color,
    date: new Date().toISOString()
  };
  
  notes.unshift(note);
  saveNotes();
  renderNotes();
  updateStats();
  noteForm.reset();
  
  showNotification('تم حفظ الملاحظة بنجاح! ✅', 'success');
  
  // التمرير إلى قائمة الملاحظات
  document.getElementById('daftar-catatan').scrollIntoView({ behavior: 'smooth' });
}

// عرض الملاحظات
function renderNotes() {
  let filteredNotes = notes;
  
  // تطبيق الفلتر
  if (currentFilter !== 'all') {
    if (currentFilter === 'important') {
      filteredNotes = notes.filter(note => note.important);
    } else {
      filteredNotes = notes.filter(note => note.category === currentFilter);
    }
  }
  
  // تطبيق البحث
  if (currentSearch) {
    filteredNotes = filteredNotes.filter(note => 
      note.title.toLowerCase().includes(currentSearch.toLowerCase()) ||
      note.content.toLowerCase().includes(currentSearch.toLowerCase())
    );
  }
  
  if (filteredNotes.length === 0) {
    notesContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📝</div>
        <h3>لا توجد ملاحظات</h3>
        <p>${currentSearch ? 'لم يتم العثور على نتائج للبحث' : 'ابدأ بإنشاء ملاحظتك الأولى!'}</p>
      </div>
    `;
    return;
  }
  
  notesContainer.innerHTML = filteredNotes.map(note => createNoteCard(note)).join('');
  
  // إضافة مستمعي الأحداث للأزرار
  document.querySelectorAll('.note-btn-edit').forEach(btn => {
    btn.addEventListener('click', () => openEditModal(btn.dataset.id));
  });
  
  document.querySelectorAll('.note-btn-delete').forEach(btn => {
    btn.addEventListener('click', () => deleteNote(btn.dataset.id));
  });
}

// إنشاء بطاقة ملاحظة
function createNoteCard(note) {
  const date = new Date(note.date);
  const formattedDate = date.toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  return `
    <article class="note" style="border-right-color: ${note.color}">
      <div class="note-header">
        <h3 class="note-title">${escapeHtml(note.title)}</h3>
        ${note.important ? '<span class="note-important">⭐</span>' : ''}
      </div>
      <div class="note-meta">
        <span class="note-category">${note.category}</span>
        <span class="note-date">📅 ${formattedDate}</span>
      </div>
      <p class="note-content">${escapeHtml(note.content)}</p>
      <div class="note-actions">
        <button class="note-btn note-btn-edit" data-id="${note.id}">
          ✏️ تعديل
        </button>
        <button class="note-btn note-btn-delete" data-id="${note.id}">
          🗑️ حذف
        </button>
      </div>
    </article>
  `;
}

// فتح نافذة التعديل
function openEditModal(id) {
  const note = notes.find(n => n.id === parseInt(id));
  if (!note) return;
  
  editingNoteId = note.id;
  document.getElementById('edit-id').value = note.id;
  document.getElementById('edit-judul').value = note.title;
  document.getElementById('edit-category').value = note.category;
  document.getElementById('edit-isi').value = note.content;
  document.getElementById('edit-important').checked = note.important;
  
  editModal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

// إغلاق نافذة التعديل
function closeModal() {
  editModal.classList.remove('active');
  document.body.style.overflow = 'auto';
  editingNoteId = null;
  editForm.reset();
}

// حفظ التعديلات
function handleEditSubmit(e) {
  e.preventDefault();
  
  const id = parseInt(document.getElementById('edit-id').value);
  const title = document.getElementById('edit-judul').value.trim();
  const content = document.getElementById('edit-isi').value.trim();
  const category = document.getElementById('edit-category').value;
  const important = document.getElementById('edit-important').checked;
  
  if (!title || !content) {
    showNotification('الرجاء ملء جميع الحقول!', 'error');
    return;
  }
  
  const noteIndex = notes.findIndex(n => n.id === id);
  if (noteIndex !== -1) {
    notes[noteIndex] = {
      ...notes[noteIndex],
      title,
      content,
      category,
      important
    };
    
    saveNotes();
    renderNotes();
    updateStats();
    closeModal();
    
    showNotification('تم تحديث الملاحظة بنجاح! ✅', 'success');
  }
}

// حذف ملاحظة
function deleteNote(id) {
  if (!confirm('هل أنت متأكد من حذف هذه الملاحظة؟')) return;
  
  const noteElement = document.querySelector(`[data-id="${id}"]`).closest('.note');
  noteElement.classList.add('deleting');
  
  setTimeout(() => {
    notes = notes.filter(note => note.id !== parseInt(id));
    saveNotes();
    renderNotes();
    updateStats();
    showNotification('تم حذف الملاحظة بنجاح! 🗑️', 'success');
  }, 300);
}

// حذف جميع الملاحظات
function handleClearAll() {
  if (notes.length === 0) {
    showNotification('لا توجد ملاحظات لحذفها!', 'error');
    return;
  }
  
  if (!confirm(`هل أنت متأكد من حذف جميع الملاحظات (${notes.length} ملاحظة)؟`)) return;
  
  notes = [];
  saveNotes();
  renderNotes();
  updateStats();
  showNotification('تم حذف جميع الملاحظات! 🗑️', 'success');
}

// البحث
function handleSearch(e) {
  currentSearch = e.target.value.trim();
  renderNotes();
}

// الفلترة
function handleFilter(e) {
  filterButtons.forEach(btn => btn.classList.remove('active'));
  e.target.classList.add('active');
  currentFilter = e.target.dataset.filter;
  renderNotes();
}

// تحديث الإحصائيات
function updateStats() {
  totalNotesEl.textContent = notes.length;
  importantNotesEl.textContent = notes.filter(n => n.important).length;
  
  const uniqueCategories = [...new Set(notes.map(n => n.category))];
  categoriesCountEl.textContent = uniqueCategories.length;
}

// حفظ الملاحظات في التخزين المحلي
function saveNotes() {
  localStorage.setItem('notes', JSON.stringify(notes));
}

// إظهار إشعار
function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  
  notification.style.cssText = `
    position: fixed;
    top: 100px;
    right: 20px;
    background: ${type === 'success' ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'};
    color: white;
    padding: 1rem 1.5rem;
    border-radius: 10px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
    z-index: 10000;
    font-weight: 600;
    animation: slideInRight 0.3s ease-out;
    max-width: 300px;
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// تنظيف HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// إضافة أنيميشن CSS للإشعارات
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOutRight {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

// بدء التطبيق
init();

// إضافة ملاحظات تجريبية إذا كانت القائمة فارغة
if (notes.length === 0) {
  notes = [
    {
      id: Date.now() + 1,
      title: 'مرحباً بك في تطبيق ملاحظاتي! 👋',
      content: 'هذا تطبيق متطور لإدارة ملاحظاتك اليومية. يمكنك إنشاء، تعديل، حذف، والبحث في ملاحظاتك بسهولة. جرب الميزات المختلفة!',
      category: 'عام',
      important: true,
      color: '#3b82f6',
      date: new Date().toISOString()
    },
    {
      id: Date.now() + 2,
      title: 'تعلم البرمجة 💻',
      content: 'مراجعة أساسيات HTML, CSS, و JavaScript. التركيز على المشاريع العملية وبناء تطبيقات تفاعلية.',
      category: 'دراسة',
      important: false,
      color: '#8b5cf6',
      date: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: Date.now() + 3,
      title: 'قائمة المهام اليومية ✅',
      content: 'إنهاء المشروع، مراجعة الكود، كتابة الوثائق، اجتماع الفريق في الساعة 3 مساءً.',
      category: 'عمل',
      important: true,
      color: '#10b981',
      date: new Date(Date.now() - 172800000).toISOString()
    }
  ];
  saveNotes();
  renderNotes();
  updateStats();
}
