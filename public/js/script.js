// DOM Elements
const generateBtn = document.getElementById('generateBtn');
const modal = document.getElementById('modal');
const closeBtn = document.querySelector('.close');
const generateForm = document.getElementById('generateForm');
const postsContainer = document.getElementById('postsContainer');
const darkModeToggle = document.getElementById('darkModeToggle');
const toast = document.getElementById('toast');
const footerText = document.getElementById('footerText');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadPosts();
  setupDarkMode();
  updateFooter();
});

// Load all posts
async function loadPosts() {
  try {
    const res = await fetch('/posts');
    const posts = await res.json();
    renderPosts(posts);
  } catch (err) {
    showToast('Failed to load posts.', true);
  }
}

// Render posts
function renderPosts(posts) {
  postsContainer.innerHTML = '';
  posts.forEach(post => {
    const date = new Date(post.date).toLocaleDateString();
    const postEl = document.createElement('div');
    postEl.className = 'post-card';
    postEl.innerHTML = `
      <h3 class="post-title">${post.title}</h3>
      <span class="post-date">${date}</span>
      <p class="post-content">${post.content}</p>
      <button class="delete-btn" data-id="${post.id}">🗑️ Delete</button>
    `;
    postsContainer.appendChild(postEl);
  });

  // Attach delete listeners
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.dataset.id;
      deletePost(id);
    });
  });
}

// Generate form submit
generateForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('topic').value.trim();
  const length = document.getElementById('length').value;

  try {
    const res = await fetch('/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, length })
    });

    if (res.ok) {
      const newPost = await res.json();
      // Add to top of UI
      const posts = [newPost, ...JSON.parse(localStorage.getItem('cachedPosts') || '[]')];
      localStorage.setItem('cachedPosts', JSON.stringify(posts));
      renderPosts(posts);
      showToast('Blog post generated!');
      modal.classList.add('hidden');
      generateForm.reset();
    } else {
      const err = await res.json();
      showToast(err.error || 'Generation failed.', true);
    }
  } catch (err) {
    showToast('Network error.', true);
  }
});

// Delete post
async function deletePost(id) {
  try {
    const res = await fetch(`/posts/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Post deleted.');
      loadPosts(); // Refresh
    } else {
      showToast('Failed to delete post.', true);
    }
  } catch (err) {
    showToast('Network error.', true);
  }
}

// Modal controls
generateBtn.addEventListener('click', () => modal.classList.remove('hidden'));
closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
window.addEventListener('click', (e) => {
  if (e.target === modal) modal.classList.add('hidden');
});

// Dark mode
function setupDarkMode() {
  const isDark = localStorage.getItem('darkMode') === 'true';
  document.body.classList.toggle('dark-mode', isDark);
  document.body.classList.toggle('light-mode', !isDark);
  darkModeToggle.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';

  darkModeToggle.addEventListener('click', () => {
    const isNowDark = !isDark;
    localStorage.setItem('darkMode', isNowDark);
    document.body.classList.toggle('dark-mode', isNowDark);
    document.body.classList.toggle('light-mode', !isNowDark);
    darkModeToggle.textContent = isNowDark ? '☀️ Light Mode' : '🌙 Dark Mode';
  });
}

// Toast
function showToast(message, isError = false) {
  toast.textContent = message;
  toast.style.backgroundColor = isError ? '#dc3545' : '#28a745';
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// Footer
function updateFooter() {
  const currentYear = new Date().getFullYear();
  fetch('/posts')
    .then(res => res.json())
    .then(posts => {
      const count = posts.length;
      footerText.textContent = `${count} blog post${count !== 1 ? 's' : ''} • © ${currentYear} AI Blog Studio`;
    })
    .catch(() => {
      footerText.textContent = `0 blog posts • © ${currentYear} AI Blog Studio`;
    });
}