const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Ensure data directory exists
if (!fs.existsSync('data')) {
  fs.mkdirSync('data');
}

// Mock AI text generator (replace with real API like OpenAI if desired)
function generateBlogContent(topic, length = 'medium') {
  const lengths = {
    short: 2,
    medium: 4,
    long: 6
  };
  const sentences = [
    `Exploring ${topic} reveals fascinating insights into modern life.`,
    `Experts agree that ${topic} plays a crucial role in sustainable development.`,
    `Recent studies highlight the growing importance of ${topic} in everyday contexts.`,
    `From a practical standpoint, ${topic} offers simple yet powerful solutions.`,
    `Understanding ${topic} can transform how we approach common challenges.`,
    `The future of ${topic} looks promising with ongoing innovation and research.`
  ];
  const count = lengths[length] || 4;
  const selected = [];
  for (let i = 0; i < count && i < sentences.length; i++) {
    selected.push(sentences[i].replace('${topic}', topic));
  }
  return selected.join(' ');
}

// Helper: Read posts
function readPosts() {
  try {
    const data = fs.readFileSync(path.join(__dirname, 'data/posts.json'), 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

// Helper: Write posts
function writePosts(posts) {
  fs.writeFileSync(
    path.join(__dirname, 'data/posts.json'),
    JSON.stringify(posts, null, 2)
  );
}

// Routes
app.get('/posts', (req, res) => {
  const posts = readPosts();
  res.json(posts);
});

app.post('/generate', (req, res) => {
  const { title, length } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const posts = readPosts();
  const newPost = {
    id: String(Date.now()),
    title: title.trim(),
    content: generateBlogContent(title.trim(), length || 'medium'),
    date: new Date().toISOString()
  };

  posts.unshift(newPost); // Add to top
  writePosts(posts);
  res.json(newPost);
});

app.delete('/posts/:id', (req, res) => {
  const { id } = req.params;
  let posts = readPosts();
  const initialLength = posts.length;
  posts = posts.filter(post => post.id !== id);
  
  if (posts.length === initialLength) {
    return res.status(404).json({ error: 'Post not found' });
  }

  writePosts(posts);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});