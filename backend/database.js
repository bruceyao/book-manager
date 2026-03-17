const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'books.db');
const db = new sqlite3.Database(dbPath);

// 初始化数据库表
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    isbn TEXT UNIQUE,
    title TEXT NOT NULL,
    authors TEXT,
    publisher TEXT,
    publish_date TEXT,
    description TEXT,
    cover_url TEXT,
    page_count INTEGER,
    categories TEXT,
    purchase_price REAL,
    purchase_date TEXT,
    reading_status TEXT DEFAULT '未读',
    location TEXT,
    rating INTEGER,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

// 获取所有书籍
const getAllBooks = (filters = {}) => {
  return new Promise((resolve, reject) => {
    let sql = 'SELECT * FROM books WHERE 1=1';
    const params = [];
    
    if (filters.status) {
      sql += ' AND reading_status = ?';
      params.push(filters.status);
    }
    if (filters.location) {
      sql += ' AND location = ?';
      params.push(filters.location);
    }
    if (filters.search) {
      sql += ' AND (title LIKE ? OR authors LIKE ? OR isbn LIKE ?)';
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }
    
    sql += ' ORDER BY created_at DESC';
    
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// 获取单本书籍
const getBookById = (id) => {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM books WHERE id = ?', [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

// 根据ISBN获取书籍
const getBookByIsbn = (isbn) => {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM books WHERE isbn = ?', [isbn], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

// 添加书籍
const addBook = (book) => {
  return new Promise((resolve, reject) => {
    const sql = `INSERT INTO books 
      (isbn, title, authors, publisher, publish_date, description, cover_url, page_count, categories,
       purchase_price, purchase_date, reading_status, location, rating, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    
    const params = [
      book.isbn || null,
      book.title,
      book.authors || null,
      book.publisher || null,
      book.publish_date || null,
      book.description || null,
      book.cover_url || null,
      book.page_count || null,
      book.categories || null,
      book.purchase_price || null,
      book.purchase_date || null,
      book.reading_status || '未读',
      book.location || null,
      book.rating || null,
      book.notes || null
    ];
    
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, ...book });
    });
  });
};

// 更新书籍
const updateBook = (id, book) => {
  return new Promise((resolve, reject) => {
    const sql = `UPDATE books SET 
      isbn = ?, title = ?, authors = ?, publisher = ?, publish_date = ?, 
      description = ?, cover_url = ?, page_count = ?, categories = ?,
      purchase_price = ?, purchase_date = ?, reading_status = ?, 
      location = ?, rating = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`;
    
    const params = [
      book.isbn || null,
      book.title,
      book.authors || null,
      book.publisher || null,
      book.publish_date || null,
      book.description || null,
      book.cover_url || null,
      book.page_count || null,
      book.categories || null,
      book.purchase_price || null,
      book.purchase_date || null,
      book.reading_status || '未读',
      book.location || null,
      book.rating || null,
      book.notes || null,
      id
    ];
    
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id, ...book });
    });
  });
};

// 删除书籍
const deleteBook = (id) => {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM books WHERE id = ?', [id], function(err) {
      if (err) reject(err);
      else resolve({ deleted: this.changes > 0 });
    });
  });
};

// 获取统计数据
const getStats = () => {
  return new Promise((resolve, reject) => {
    const queries = {
      total: 'SELECT COUNT(*) as count FROM books',
      byStatus: 'SELECT reading_status, COUNT(*) as count FROM books GROUP BY reading_status',
      byLocation: 'SELECT location, COUNT(*) as count FROM books WHERE location IS NOT NULL GROUP BY location',
      totalValue: 'SELECT SUM(purchase_price) as total FROM books WHERE purchase_price IS NOT NULL'
    };
    
    const results = {};
    let completed = 0;
    const total = Object.keys(queries).length;
    
    for (const [key, sql] of Object.entries(queries)) {
      db.all(sql, [], (err, rows) => {
        if (err) reject(err);
        else {
          results[key] = rows;
          completed++;
          if (completed === total) resolve(results);
        }
      });
    }
  });
};

module.exports = {
  db,
  getAllBooks,
  getBookById,
  getBookByIsbn,
  addBook,
  updateBook,
  deleteBook,
  getStats
};
