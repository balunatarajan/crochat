import { useState, useEffect, useRef, memo, useCallback } from 'react';
import { Search, ArrowLeft, Play, Scissors, Lightbulb, Star, Book, Menu, X, Phone, MapPin, Mail, Plus, Edit, Trash2 } from 'lucide-react';

const BookForm = memo(({ editingBook, onSubmit, onCancel }) => {
  const formRef = useRef(null);

  // Populate form when editing - only on mount or when editingBook changes
  useEffect(() => {
    if (editingBook && formRef.current) {
      const form = formRef.current;
      form.title.value = editingBook.title || '';
      form.author.value = editingBook.author || '';
      form.year.value = editingBook.year || '';
      form.rating.value = editingBook.rating || '';
      form.pages.value = editingBook.pages || '';
      form.description.value = editingBook.description || '';
      form.image.value = editingBook.image || '';
      form.amazonLink.value = editingBook.amazonLink || '';
      form.topics.value = editingBook.topics ? editingBook.topics.join(', ') : '';
      form.isbn.value = editingBook.isbn || '';
    }
  }, [editingBook]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(formRef.current);
    const bookData = {
      title: formData.get('title'),
      author: formData.get('author'),
      year: formData.get('year') ? parseInt(formData.get('year')) : null,
      description: formData.get('description'),
      image: formData.get('image'),
      amazonLink: formData.get('amazonLink'),
      topics: formData.get('topics') ? formData.get('topics').split(',').map(t => t.trim()) : [],
      rating: formData.get('rating') ? parseFloat(formData.get('rating')) : null,
      pages: formData.get('pages') ? parseInt(formData.get('pages')) : null,
      isbn: formData.get('isbn')
    };
    onSubmit(bookData);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {editingBook ? 'Edit Book' : 'Add New Book'}
      </h2>
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input
              name="title"
              type="text"
              required
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Author *</label>
            <input
              name="author"
              type="text"
              required
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
            <input
              name="year"
              type="number"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
            <input
              name="rating"
              type="number"
              step="0.1"
              min="0"
              max="5"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Pages</label>
            <input
              name="pages"
              type="number"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            name="description"
            rows="3"
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
            <input
              name="image"
              type="text"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amazon Link</label>
            <input
              name="amazonLink"
              type="text"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Topics (comma-separated)</label>
            <input
              name="topics"
              type="text"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ISBN</label>
            <input
              name="isbn"
              type="text"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>
        <div className="flex gap-4">
          <button
            type="submit"
            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            {editingBook ? 'Update Book' : 'Add Book'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function for memo
  return prevProps.editingBook === nextProps.editingBook;
});

function App() {
  const [selectedPattern, setSelectedPattern] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(() => {
    // Restore current page from localStorage on mount
    return localStorage.getItem('currentPage') || 'patterns';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const [patterns, setPatterns] = useState([]);
  const [needles, setNeedles] = useState([]);
  const [threads, setThreads] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Book CRUD state
  const [showBookForm, setShowBookForm] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [bookFormData, setBookFormData] = useState({
    title: '',
    author: '',
    year: '',
    description: '',
    image: '',
    amazonLink: '',
    topics: '',
    rating: '',
    pages: '',
    isbn: ''
  });

  // Persist currentPage to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('currentPage', currentPage);
  }, [currentPage]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [patternsRes, needlesRes, threadsRes, booksRes] = await Promise.all([
        fetch('/api/patterns'),
        fetch('/api/needles'),
        fetch('/api/threads'),
        fetch('/api/books')
      ]);

      const patternsData = await patternsRes.json();
      const needlesData = await needlesRes.json();
      const threadsData = await threadsRes.json();
      const booksData = await booksRes.json();

      setPatterns(patternsData);
      setNeedles(needlesData);
      setThreads(threadsData);
      setBooks(booksData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  // Book CRUD functions
  const handleBookSubmit = useCallback(async (bookData) => {
    try {
      if (editingBook) {
        // Update existing book
        const response = await fetch(`/api/books/${editingBook.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bookData)
        });
        
        if (response.ok) {
          const updatedBook = await response.json();
          setBooks(books.map(b => b.id === editingBook.id ? updatedBook : b));
          setShowBookForm(false);
          setEditingBook(null);
          resetBookForm();
          alert('Book updated successfully!');
        } else {
          const error = await response.json();
          alert(`Error updating book: ${error.error}`);
        }
      } else {
        // Create new book
        const response = await fetch('/api/books', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bookData)
        });
        
        if (response.ok) {
          const newBook = await response.json();
          setBooks([...books, newBook]);
          setShowBookForm(false);
          resetBookForm();
          alert('Book added successfully!');
        } else {
          const error = await response.json();
          alert(`Error adding book: ${error.error}`);
        }
      }
    } catch (error) {
      console.error('Error saving book:', error);
      alert('Error saving book. Please check console for details.');
    }
  }, [editingBook, books]);

  const handleEditBook = useCallback((book) => {
    setEditingBook(book);
    setBookFormData({
      title: book.title,
      author: book.author,
      year: book.year || '',
      description: book.description || '',
      image: book.image || '',
      amazonLink: book.amazonLink || '',
      topics: book.topics ? book.topics.join(', ') : '',
      rating: book.rating || '',
      pages: book.pages || '',
      isbn: book.isbn || ''
    });
    setShowBookForm(true);
  }, []);

  const handleDeleteBook = useCallback(async (bookId) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    
    try {
      const response = await fetch(`/api/books/${bookId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        setBooks(books.filter(b => b.id !== bookId));
      }
    } catch (error) {
      console.error('Error deleting book:', error);
    }
  }, [books]);

  const resetBookForm = useCallback(() => {
    setBookFormData({
      title: '',
      author: '',
      year: '',
      description: '',
      image: '',
      amazonLink: '',
      topics: '',
      rating: '',
      pages: '',
      isbn: ''
    });
    setEditingBook(null);
  }, []);

  const handleCancelForm = useCallback(() => {
    setShowBookForm(false);
    resetBookForm();
  }, [resetBookForm]);

  const filteredPatterns = patterns.filter(pattern => {
    const matchesSearch = pattern.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pattern.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDifficulty = difficultyFilter === 'All' || pattern.difficulty === difficultyFilter;
    return matchesSearch && matchesDifficulty;
  });

  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  const Navigation = () => (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🧶</span>
            <span className="font-bold text-gray-900 text-lg">Crochet Hub</span>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
            <button
              onClick={() => setCurrentPage('patterns')}
              className={`font-medium transition-colors ${
                currentPage === 'patterns' ? 'text-purple-600' : 'text-gray-600 hover:text-purple-600'
              }`}
            >
              Patterns
            </button>
            <button
              onClick={() => setCurrentPage('needles')}
              className={`font-medium transition-colors ${
                currentPage === 'needles' ? 'text-purple-600' : 'text-gray-600 hover:text-purple-600'
              }`}
            >
              Needles
            </button>
            <button
              onClick={() => setCurrentPage('threads')}
              className={`font-medium transition-colors ${
                currentPage === 'threads' ? 'text-purple-600' : 'text-gray-600 hover:text-purple-600'
              }`}
            >
              Threads
            </button>
            <button
              onClick={() => setCurrentPage('books')}
              className={`font-medium transition-colors ${
                currentPage === 'books' ? 'text-purple-600' : 'text-gray-600 hover:text-purple-600'
              }`}
            >
              Books
            </button>
            <button
              onClick={() => setCurrentPage('contact')}
              className={`font-medium transition-colors ${
                currentPage === 'contact' ? 'text-purple-600' : 'text-gray-600 hover:text-purple-600'
              }`}
            >
              Contact
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <button
              onClick={() => { setCurrentPage('patterns'); setMobileMenuOpen(false); }}
              className={`block w-full text-left py-2 px-4 font-medium ${
                currentPage === 'patterns' ? 'text-purple-600 bg-purple-50' : 'text-gray-600'
              }`}
            >
              Patterns
            </button>
            <button
              onClick={() => { setCurrentPage('needles'); setMobileMenuOpen(false); }}
              className={`block w-full text-left py-2 px-4 font-medium ${
                currentPage === 'needles' ? 'text-purple-600 bg-purple-50' : 'text-gray-600'
              }`}
            >
              Needles
            </button>
            <button
              onClick={() => { setCurrentPage('threads'); setMobileMenuOpen(false); }}
              className={`block w-full text-left py-2 px-4 font-medium ${
                currentPage === 'threads' ? 'text-purple-600 bg-purple-50' : 'text-gray-600'
              }`}
            >
              Threads
            </button>
            <button
              onClick={() => { setCurrentPage('books'); setMobileMenuOpen(false); }}
              className={`block w-full text-left py-2 px-4 font-medium ${
                currentPage === 'books' ? 'text-purple-600 bg-purple-50' : 'text-gray-600'
              }`}
            >
              Books
            </button>
            <button
              onClick={() => { setCurrentPage('contact'); setMobileMenuOpen(false); }}
              className={`block w-full text-left py-2 px-4 font-medium ${
                currentPage === 'contact' ? 'text-purple-600 bg-purple-50' : 'text-gray-600'
              }`}
            >
              Contact
            </button>
          </div>
        )}
      </div>
    </nav>
  );

  const NeedlesPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <Navigation />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            🪡 Crochet Needles
          </h1>
          <p className="text-gray-600 text-lg">
            Explore different types of crochet hooks and their uses
          </p>
        </header>

        <div className="grid md:grid-cols-2 gap-6">
          {needles.map((needle) => (
            <div key={needle.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all">
              <div className="relative h-48">
                <img
                  src={needle.image}
                  alt={needle.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1 bg-blue-500 text-white rounded-full text-sm font-medium">
                    {needle.material}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{needle.name}</h3>
                <p className="text-gray-600 mb-4">{needle.description}</p>
                
                <div className="mb-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Available Sizes:</h4>
                  <div className="flex flex-wrap gap-2">
                    {needle.sizes.slice(0, 6).map((size, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm">
                        {size}
                      </span>
                    ))}
                    {needle.sizes.length > 6 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm">
                        +{needle.sizes.length - 6} more
                      </span>
                    )}
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Best For:</h4>
                  <div className="flex flex-wrap gap-2">
                    {needle.bestFor.map((use, index) => (
                      <span key={index} className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-sm">
                        {use}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <h4 className="font-semibold text-green-700 mb-2">Pros:</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {needle.pros.map((pro, index) => (
                        <li key={index}>✓ {pro}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-red-700 mb-2">Cons:</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {needle.cons.map((con, index) => (
                        <li key={index}>✗ {con}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const ThreadsPage = () => {
    const [threadSearch, setThreadSearch] = useState('');
    
    const filteredThreads = threads.filter(thread =>
      thread.name.toLowerCase().includes(threadSearch.toLowerCase()) ||
      thread.fiber.toLowerCase().includes(threadSearch.toLowerCase())
    );

    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
        <Navigation />
        <div className="max-w-6xl mx-auto px-4 py-8">
          <header className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              🧵 Threads & Yarn
            </h1>
            <p className="text-gray-600 text-lg">
              Discover different types of threads and yarns for your projects
            </p>
          </header>

          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search threads and yarns..."
                value={threadSearch}
                onChange={(e) => setThreadSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {filteredThreads.map((thread) => (
              <div key={thread.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all">
                <div className="relative h-48">
                  <img
                    src={thread.image}
                    alt={thread.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 bg-green-500 text-white rounded-full text-sm font-medium">
                      {thread.fiber}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{thread.name}</h3>
                  <p className="text-gray-600 mb-4">{thread.description}</p>
                  
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-900 mb-2">Available Weights:</h4>
                    <div className="flex flex-wrap gap-2">
                      {thread.weight.map((w, index) => (
                        <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm">
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-900 mb-2">Best For:</h4>
                    <div className="flex flex-wrap gap-2">
                      {thread.bestFor.map((use, index) => (
                        <span key={index} className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">
                          {use}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <h4 className="font-semibold text-green-700 mb-2">Pros:</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {thread.pros.map((pro, index) => (
                          <li key={index}>✓ {pro}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-red-700 mb-2">Cons:</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {thread.cons.map((con, index) => (
                          <li key={index}>✗ {con}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredThreads.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No threads found matching your search.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const BooksPage = () => {
    const [bookSearch, setBookSearch] = useState('');
    
    const filteredBooks = books.filter(book =>
      book.title.toLowerCase().includes(bookSearch.toLowerCase()) ||
      book.author.toLowerCase().includes(bookSearch.toLowerCase()) ||
      book.topics.some(topic => topic.toLowerCase().includes(bookSearch.toLowerCase()))
    );

    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-pink-50">
        <Navigation />
        <div className="max-w-6xl mx-auto px-4 py-8">
          <header className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              📚 Crochet Books
            </h1>
            <p className="text-gray-600 text-lg">
              Explore famous crochet books to enhance your skills
            </p>
          </header>

          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search books by title, author, or topic..."
                  value={bookSearch}
                  onChange={(e) => setBookSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <button
                onClick={() => { setShowBookForm(true); resetBookForm(); }}
                className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Book
              </button>
            </div>
          </div>

          {showBookForm && (
            <BookForm
              key={editingBook ? `edit-${editingBook.id}` : 'add-new'}
              editingBook={editingBook}
              onSubmit={handleBookSubmit}
              onCancel={handleCancelForm}
            />
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBooks.map((book) => (
              <div key={book.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all">
                <div className="relative h-56">
                  <img
                    src={book.image}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button
                      onClick={() => handleEditBook(book)}
                      className="p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteBook(book.id)}
                      className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-orange-500 text-white rounded-full text-sm font-medium flex items-center gap-1">
                      <Star className="w-4 h-4" />
                      {book.rating}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{book.title}</h3>
                  <p className="text-purple-600 font-medium mb-2">by {book.author}</p>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">{book.description}</p>
                  
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-2">
                      {book.topics.slice(0, 3).map((topic, index) => (
                        <span key={index} className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-sm">
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <span>{book.pages} pages</span>
                    <span>{book.year}</span>
                  </div>

                  <a
                    href={book.amazonLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 w-full justify-center bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    <Book className="w-4 h-4" />
                    View on Amazon
                  </a>
                </div>
              </div>
            ))}
          </div>

          {filteredBooks.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No books found matching your search.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const ContactPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50">
      <Navigation />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            📞 Contact Us
          </h1>
          <p className="text-gray-600 text-lg">
            Get in touch with us for any queries or support
          </p>
        </header>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-teal-500 to-cyan-500 p-8 text-center">
            <div className="w-24 h-24 bg-white rounded-full mx-auto mb-4 flex items-center justify-center">
              <span className="text-4xl">👤</span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Saritha</h2>
            <p className="text-teal-100">Crochet Enthusiast & Instructor</p>
          </div>

          <div className="p-8">
            <div className="space-y-6">
              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="flex-shrink-0 w-12 h-12 bg-teal-500 rounded-full flex items-center justify-center">
                  <Phone className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-1">Phone</h3>
                  <a href="tel:9008733244" className="text-teal-600 hover:text-teal-800 font-medium text-lg">
                    9008733244
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="flex-shrink-0 w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-1">Location</h3>
                  <p className="text-gray-600 text-lg">
                    Bangalore, India
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="flex-shrink-0 w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                  <Mail className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-1">Email</h3>
                  <a href="mailto:saritha@crochethub.com" className="text-blue-600 hover:text-blue-800 font-medium">
                    saritha@crochethub.com
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-8 p-6 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl">
              <h3 className="font-bold text-gray-900 mb-3 text-center">Business Hours</h3>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-gray-600">Monday - Friday</p>
                  <p className="font-semibold text-gray-900">9:00 AM - 6:00 PM</p>
                </div>
                <div>
                  <p className="text-gray-600">Saturday</p>
                  <p className="font-semibold text-gray-900">10:00 AM - 4:00 PM</p>
                </div>
              </div>
              <p className="text-center text-gray-500 mt-3">Sunday: Closed</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading crochet data...</p>
        </div>
      </div>
    );
  }

  if (currentPage === 'needles') return <NeedlesPage />;
  if (currentPage === 'threads') return <ThreadsPage />;
  if (currentPage === 'books') return <BooksPage />;
  if (currentPage === 'contact') return <ContactPage />;

  if (selectedPattern) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
        <Navigation />
        <div className="max-w-6xl mx-auto px-4 py-8">
          <button
            onClick={() => setSelectedPattern(null)}
            className="flex items-center gap-2 text-purple-600 hover:text-purple-800 font-medium mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Patterns
          </button>

          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="relative h-64 md:h-80">
              <img
                src={selectedPattern.image}
                alt={selectedPattern.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {selectedPattern.name}
                </h1>
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    selectedPattern.difficulty === 'Beginner' ? 'bg-green-500 text-white' :
                    selectedPattern.difficulty === 'Intermediate' ? 'bg-yellow-500 text-white' :
                    'bg-red-500 text-white'
                  }`}>
                    {selectedPattern.difficulty}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6 md:p-8">
              <p className="text-gray-600 text-lg mb-8">{selectedPattern.description}</p>

              {selectedPattern.videoLink && (
                <a
                  href={selectedPattern.videoLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg font-medium transition-colors mb-8"
                >
                  <Play className="w-5 h-5" />
                  Watch Video Tutorial
                </a>
              )}

              <div className="grid md:grid-cols-2 gap-8 mb-8">
                <div className="bg-purple-50 rounded-xl p-6">
                  <h3 className="font-bold text-purple-900 mb-4 flex items-center gap-2">
                    <Scissors className="w-5 h-5" />
                    Materials Needed
                  </h3>
                  <ul className="space-y-2">
                    {selectedPattern.materials.map((material, index) => (
                      <li key={index} className="text-purple-800 flex items-start gap-2">
                        <span className="text-purple-400 mt-1">•</span>
                        {material}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-yellow-50 rounded-xl p-6">
                  <h3 className="font-bold text-yellow-900 mb-4 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    Pro Tips
                  </h3>
                  <ul className="space-y-2">
                    {selectedPattern.tips.map((tip, index) => (
                      <li key={index} className="text-yellow-800 flex items-start gap-2">
                        <Star className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">Step-by-Step Instructions</h2>
              <div className="space-y-8">
                {selectedPattern.steps.map((step, index) => (
                  <div key={step.step} className="flex gap-6">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                        {step.step}
                      </div>
                    </div>
                    <div className="flex-1 bg-gray-50 rounded-xl p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                      <p className="text-gray-600 mb-4">{step.description}</p>
                      {step.image && (
                        <img
                          src={step.image}
                          alt={step.title}
                          className="w-full h-48 object-cover rounded-lg"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      <Navigation />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            🧶 Crochet Patterns
          </h1>
          <p className="text-gray-600 text-lg">
            Discover beautiful crochet patterns with step-by-step instructions
          </p>
        </header>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search patterns..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {difficulties.map((difficulty) => (
                <button
                  key={difficulty}
                  onClick={() => setDifficultyFilter(difficulty)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    difficultyFilter === difficulty
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {difficulty}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPatterns.map((pattern) => (
            <div
              key={pattern.id}
              onClick={() => setSelectedPattern(pattern)}
              className="bg-white rounded-2xl shadow-lg overflow-hidden cursor-pointer hover:shadow-xl transition-all hover:-translate-y-1"
            >
              <div className="relative h-48">
                <img
                  src={pattern.image}
                  alt={pattern.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 right-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    pattern.difficulty === 'Beginner' ? 'bg-green-500 text-white' :
                    pattern.difficulty === 'Intermediate' ? 'bg-yellow-500 text-white' :
                    'bg-red-500 text-white'
                  }`}>
                    {pattern.difficulty}
                  </span>
                </div>
              </div>
              <div className="p-5">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{pattern.name}</h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{pattern.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-purple-600 font-medium text-sm">
                    {pattern.steps.length} steps
                  </span>
                  {pattern.videoLink && (
                    <span className="flex items-center gap-1 text-red-500 text-sm">
                      <Play className="w-4 h-4" />
                      Video
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredPatterns.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No patterns found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
