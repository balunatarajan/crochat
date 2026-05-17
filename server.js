const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Initialize SQLite database
const db = new sqlite3.Database('./crochet.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Create tables
function initializeDatabase() {
  // Patterns table
  db.run(`CREATE TABLE IF NOT EXISTS patterns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    difficulty TEXT,
    description TEXT,
    image TEXT,
    video_link TEXT,
    materials TEXT,
    tips TEXT
  )`);

  // Pattern steps table
  db.run(`CREATE TABLE IF NOT EXISTS pattern_steps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pattern_id INTEGER,
    step_number INTEGER,
    title TEXT,
    description TEXT,
    image TEXT,
    FOREIGN KEY (pattern_id) REFERENCES patterns (id)
  )`);

  // Needles table
  db.run(`CREATE TABLE IF NOT EXISTS needles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    sizes TEXT,
    best_for TEXT,
    image TEXT,
    material TEXT,
    pros TEXT,
    cons TEXT
  )`);

  // Threads table
  db.run(`CREATE TABLE IF NOT EXISTS threads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    weight TEXT,
    best_for TEXT,
    image TEXT,
    fiber TEXT,
    pros TEXT,
    cons TEXT
  )`);

  // Books table
  db.run(`CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT,
    year INTEGER,
    description TEXT,
    image TEXT,
    amazon_link TEXT,
    topics TEXT,
    rating REAL,
    pages INTEGER,
    isbn TEXT
  )`);

  console.log('Database tables created/verified');

  // Check if data exists, if not, populate it
  populateDatabase();
}

// Populate database with data from JS files
function populateDatabase() {
  // Check if patterns exist
  db.get('SELECT COUNT(*) as count FROM patterns', (err, row) => {
    if (err) {
      console.error('Error checking patterns:', err);
      return;
    }
    
    if (!row || row.count === 0) {
      console.log('Populating database with initial data...');
      const { patterns } = require('./src/patterns');
      const { needles } = require('./src/needles');
      const { threads } = require('./src/threads');
      const { books } = require('./src/books');

      // Insert patterns with steps
      let patternIndex = 0;
      function insertPattern() {
        if (patternIndex >= patterns.length) {
          // All patterns done, insert needles
          insertNeedles();
          return;
        }

        const pattern = patterns[patternIndex];
        const stmt = db.prepare(`INSERT INTO patterns (name, difficulty, description, image, video_link, materials, tips) VALUES (?, ?, ?, ?, ?, ?, ?)`);
        stmt.run(
          pattern.name,
          pattern.difficulty,
          pattern.description,
          pattern.image,
          pattern.videoLink || null,
          JSON.stringify(pattern.materials),
          JSON.stringify(pattern.tips),
          function(err) {
            if (err) {
              console.error('Error inserting pattern:', err);
              patternIndex++;
              insertPattern();
              return;
            }

            const patternId = this.lastID;
            
            // Insert steps for this pattern
            if (pattern.steps && pattern.steps.length > 0) {
              let stepIndex = 0;
              function insertStep() {
                if (stepIndex >= pattern.steps.length) {
                  patternIndex++;
                  insertPattern();
                  return;
                }

                const step = pattern.steps[stepIndex];
                const stepStmt = db.prepare(`INSERT INTO pattern_steps (pattern_id, step_number, title, description, image) VALUES (?, ?, ?, ?, ?)`);
                stepStmt.run(
                  patternId,
                  step.step,
                  step.title,
                  step.description,
                  step.image || null,
                  function(err) {
                    stepStmt.finalize();
                    if (err) {
                      console.error('Error inserting step:', err);
                    }
                    stepIndex++;
                    insertStep();
                  }
                );
              }
              insertStep();
            } else {
              patternIndex++;
              insertPattern();
            }
          }
        );
        stmt.finalize();
      }

      function insertNeedles() {
        needles.forEach(needle => {
          const stmt = db.prepare(`INSERT INTO needles (name, description, sizes, best_for, image, material, pros, cons) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
          stmt.run(
            needle.name,
            needle.description,
            JSON.stringify(needle.sizes),
            JSON.stringify(needle.bestFor),
            needle.image,
            needle.material,
            JSON.stringify(needle.pros),
            JSON.stringify(needle.cons)
          );
          stmt.finalize();
        });

        insertThreads();
      }

      function insertThreads() {
        threads.forEach(thread => {
          const stmt = db.prepare(`INSERT INTO threads (name, description, weight, best_for, image, fiber, pros, cons) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
          stmt.run(
            thread.name,
            thread.description,
            JSON.stringify(thread.weight),
            JSON.stringify(thread.bestFor),
            thread.image,
            thread.fiber,
            JSON.stringify(thread.pros),
            JSON.stringify(thread.cons)
          );
          stmt.finalize();
        });

        // Check if books exist before inserting initial books
        db.get('SELECT COUNT(*) as count FROM books', (err, bookRow) => {
          if (err) {
            console.error('Error checking books:', err);
            return;
          }
          
          if (!bookRow || bookRow.count === 0) {
            insertBooks();
          } else {
            console.log('Books already exist, skipping initial book population');
            console.log('Database populated with initial data');
          }
        });
      }

      function insertBooks() {
        books.forEach(book => {
          const stmt = db.prepare(`INSERT INTO books (title, author, year, description, image, amazon_link, topics, rating, pages, isbn) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
          stmt.run(
            book.title,
            book.author,
            book.year,
            book.description,
            book.image,
            book.amazonLink,
            JSON.stringify(book.topics),
            book.rating,
            book.pages,
            book.isbn
          );
          stmt.finalize();
        });

        console.log('Database populated with initial data');
      }

      insertPattern();
    } else {
      console.log('Database already contains data');
    }
  });
}

// API Routes

// Get all patterns with steps
app.get('/api/patterns', (req, res) => {
  db.all('SELECT * FROM patterns ORDER BY id', (err, patterns) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    // Get steps for each pattern
    Promise.all(patterns.map(pattern => {
      return new Promise((resolve, reject) => {
        db.all('SELECT * FROM pattern_steps WHERE pattern_id = ? ORDER BY step_number', [pattern.id], (err, steps) => {
          if (err) reject(err);
          else {
            resolve({
              ...pattern,
              materials: JSON.parse(pattern.materials),
              tips: JSON.parse(pattern.tips),
              videoLink: pattern.video_link,
              steps: steps.map(step => ({
                step: step.step_number,
                title: step.title,
                description: step.description,
                image: step.image
              }))
            });
          }
        });
      });
    })).then(patternsWithSteps => {
      res.json(patternsWithSteps);
    }).catch(err => {
      res.status(500).json({ error: err.message });
    });
  });
});

// Get single pattern with steps
app.get('/api/patterns/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM patterns WHERE id = ?', [id], (err, pattern) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!pattern) {
      res.status(404).json({ error: 'Pattern not found' });
      return;
    }

    db.all('SELECT * FROM pattern_steps WHERE pattern_id = ? ORDER BY step_number', [id], (err, steps) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }

      res.json({
        ...pattern,
        materials: JSON.parse(pattern.materials),
        tips: JSON.parse(pattern.tips),
        videoLink: pattern.video_link,
        steps: steps.map(step => ({
          step: step.step_number,
          title: step.title,
          description: step.description,
          image: step.image
        }))
      });
    });
  });
});

// Get all needles
app.get('/api/needles', (req, res) => {
  db.all('SELECT * FROM needles ORDER BY id', (err, needles) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    res.json(needles.map(needle => ({
      ...needle,
      sizes: JSON.parse(needle.sizes),
      bestFor: JSON.parse(needle.best_for),
      pros: JSON.parse(needle.pros),
      cons: JSON.parse(needle.cons)
    })));
  });
});

// Get all threads
app.get('/api/threads', (req, res) => {
  db.all('SELECT * FROM threads ORDER BY id', (err, threads) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    res.json(threads.map(thread => ({
      ...thread,
      weight: JSON.parse(thread.weight),
      bestFor: JSON.parse(thread.best_for),
      pros: JSON.parse(thread.pros),
      cons: JSON.parse(thread.cons)
    })));
  });
});

// Get all books
app.get('/api/books', (req, res) => {
  db.all('SELECT * FROM books ORDER BY id', (err, books) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    res.json(books.map(book => ({
      ...book,
      topics: JSON.parse(book.topics),
      amazonLink: book.amazon_link
    })));
  });
});

// Get single book
app.get('/api/books/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM books WHERE id = ?', [id], (err, book) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!book) {
      res.status(404).json({ error: 'Book not found' });
      return;
    }

    res.json({
      ...book,
      topics: JSON.parse(book.topics),
      amazonLink: book.amazon_link
    });
  });
});

// Create a new book
app.post('/api/books', (req, res) => {
  const { title, author, year, description, image, amazonLink, topics, rating, pages, isbn } = req.body;

  if (!title || !author) {
    res.status(400).json({ error: 'Title and author are required' });
    return;
  }

  const stmt = db.prepare(`INSERT INTO books (title, author, year, description, image, amazon_link, topics, rating, pages, isbn) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  stmt.run(
    title,
    author,
    year || null,
    description || null,
    image || null,
    amazonLink || null,
    JSON.stringify(topics || []),
    rating || null,
    pages || null,
    isbn || null,
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }

      res.status(201).json({
        id: this.lastID,
        title,
        author,
        year,
        description,
        image,
        amazonLink,
        topics,
        rating,
        pages,
        isbn
      });
    }
  );
  stmt.finalize();
});

// Update a book
app.put('/api/books/:id', (req, res) => {
  const id = req.params.id;
  const { title, author, year, description, image, amazonLink, topics, rating, pages, isbn } = req.body;

  if (!title || !author) {
    res.status(400).json({ error: 'Title and author are required' });
    return;
  }

  const stmt = db.prepare(`UPDATE books SET title = ?, author = ?, year = ?, description = ?, image = ?, amazon_link = ?, topics = ?, rating = ?, pages = ?, isbn = ? WHERE id = ?`);
  stmt.run(
    title,
    author,
    year || null,
    description || null,
    image || null,
    amazonLink || null,
    JSON.stringify(topics || []),
    rating || null,
    pages || null,
    isbn || null,
    id,
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }

      if (this.changes === 0) {
        res.status(404).json({ error: 'Book not found' });
        return;
      }

      res.json({
        id: parseInt(id),
        title,
        author,
        year,
        description,
        image,
        amazonLink,
        topics,
        rating,
        pages,
        isbn
      });
    }
  );
  stmt.finalize();
});

// Delete a book
app.delete('/api/books/:id', (req, res) => {
  const id = req.params.id;

  const stmt = db.prepare(`DELETE FROM books WHERE id = ?`);
  stmt.run(id, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (this.changes === 0) {
      res.status(404).json({ error: 'Book not found' });
      return;
    }

    res.json({ message: 'Book deleted successfully' });
  });
  stmt.finalize();
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
