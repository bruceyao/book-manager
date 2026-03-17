const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');
const db = require('./database');
const { db: dbInstance } = require('./database');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

// ===== API路由 =====

// 获取所有书籍
app.get('/api/books', async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      location: req.query.location,
      search: req.query.search
    };
    const books = await db.getAllBooks(filters);
    res.json({ success: true, data: books });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 获取单本书籍
app.get('/api/books/:id', async (req, res) => {
  try {
    const book = await db.getBookById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, error: '书籍不存在' });
    }
    res.json({ success: true, data: book });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 添加书籍
app.post('/api/books', async (req, res) => {
  try {
    const book = await db.addBook(req.body);
    res.json({ success: true, data: book });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ success: false, error: '该ISBN已存在' });
    }
    res.status(500).json({ success: false, error: err.message });
  }
});

// 更新书籍
app.put('/api/books/:id', async (req, res) => {
  try {
    const book = await db.updateBook(req.params.id, req.body);
    res.json({ success: true, data: book });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 删除书籍
app.delete('/api/books/:id', async (req, res) => {
  try {
    const result = await db.deleteBook(req.params.id);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 通过ISBN搜索外部数据源
app.get('/api/search/isbn/:isbn', async (req, res) => {
  try {
    const { isbn } = req.params;
    
    // 优先查询本地中文书籍数据库
    try {
      const localBook = await new Promise((resolve, reject) => {
        dbInstance.get('SELECT * FROM chinese_books WHERE isbn = ?', [isbn], (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      });
      
      if (localBook) {
        return res.json({
          success: true,
          source: 'chinese_db',
          data: {
            isbn: localBook.isbn,
            title: localBook.title,
            authors: localBook.authors,
            publisher: localBook.publisher,
            publish_date: localBook.publish_date,
            description: localBook.description,
            cover_url: localBook.cover_url || '',
            page_count: localBook.page_count || 0,
            categories: localBook.category
          }
        });
      }
    } catch (e) {
      console.log('Local Chinese DB query failed:', e.message);
    }
    
    // 本地没有，再尝试 Google Books API
    try {
      const googleResponse = await axios.get(
        `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`
      );
      
      if (googleResponse.data.items && googleResponse.data.items.length > 0) {
        const item = googleResponse.data.items[0];
        const volumeInfo = item.volumeInfo;
        
        return res.json({
          success: true,
          source: 'google',
          data: {
            isbn: isbn,
            title: volumeInfo.title,
            authors: volumeInfo.authors?.join(', ') || '',
            publisher: volumeInfo.publisher || '',
            publish_date: volumeInfo.publishedDate || '',
            description: volumeInfo.description || '',
            cover_url: volumeInfo.imageLinks?.thumbnail || volumeInfo.imageLinks?.smallThumbnail || '',
            page_count: volumeInfo.pageCount || 0,
            categories: volumeInfo.categories?.join(', ') || ''
          }
        });
      }
    } catch (e) {
      console.log('Google Books API failed:', e.message);
    }
    
    // 尝试 Open Library API
    try {
      const olResponse = await axios.get(
        `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`
      );
      
      const key = `ISBN:${isbn}`;
      if (olResponse.data[key]) {
        const book = olResponse.data[key];
        
        return res.json({
          success: true,
          source: 'openlibrary',
          data: {
            isbn: isbn,
            title: book.title,
            authors: book.authors?.map(a => a.name).join(', ') || '',
            publisher: book.publishers?.[0]?.name || '',
            publish_date: book.publish_date || '',
            description: '',
            cover_url: book.cover?.medium || book.cover?.small || '',
            page_count: book.number_of_pages || 0,
            categories: book.subjects?.map(s => s.name).join(', ') || ''
          }
        });
      }
    } catch (e) {
      console.log('Open Library API failed:', e.message);
    }
    
    res.status(404).json({ success: false, error: '未找到该ISBN对应的书籍' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 通过书名搜索 - 改进版：先搜书名获取ISBN，再用ISBN获取详细信息
app.get('/api/search/title', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ success: false, error: '请提供搜索关键词' });
    }
    
    const allBooks = [];
    
    // 尝试 Open Library API (对中文书名支持更好)
    try {
      const olResponse = await axios.get(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=10`,
        { timeout: 8000, headers: { 'Accept': 'application/json' } }
      );
      
      if (olResponse.data.docs && olResponse.data.docs.length > 0) {
        const olBooks = olResponse.data.docs.slice(0, 10).map(doc => {
          const coverUrl = doc.cover_i 
            ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
            : '';
          
          return {
            isbn: doc.isbn?.[0] || doc.isbn?.[1] || '',
            title: doc.title,
            authors: doc.author_name?.join(', ') || '',
            publisher: doc.publisher?.[0] || '',
            publish_date: doc.first_publish_year?.toString() || '',
            description: '',
            cover_url: coverUrl,
            page_count: doc.number_of_pages_median || 0,
            categories: doc.subject?.slice(0, 3).join(', ') || ''
          };
        });
        allBooks.push(...olBooks);
      }
    } catch (e) {
      console.log('Open Library API failed:', e.message);
    }
    
    // 尝试 Google Books API - 先不带语言限制试一次
    try {
      const googleResponse = await axios.get(
        `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=10`,
        { timeout: 8000 }
      );
      
      if (googleResponse.data.items && googleResponse.data.items.length > 0) {
        const googleBooks = googleResponse.data.items.map(item => {
          const volumeInfo = item.volumeInfo;
          const identifiers = volumeInfo.industryIdentifiers || [];
          const isbn13 = identifiers.find(id => id.type === 'ISBN_13')?.identifier;
          const isbn10 = identifiers.find(id => id.type === 'ISBN_10')?.identifier;
          
          return {
            isbn: isbn13 || isbn10 || '',
            title: volumeInfo.title,
            authors: volumeInfo.authors?.join(', ') || '',
            publisher: volumeInfo.publisher || '',
            publish_date: volumeInfo.publishedDate || '',
            description: volumeInfo.description || '',
            cover_url: volumeInfo.imageLinks?.thumbnail || volumeInfo.imageLinks?.smallThumbnail || '',
            page_count: volumeInfo.pageCount || 0,
            categories: volumeInfo.categories?.join(', ') || ''
          };
        });
        allBooks.push(...googleBooks);
      }
    } catch (e) {
      console.log('Google Books API (no lang) failed:', e.message);
    }
    
    // 去重：根据 ISBN 或标题去重
    const seen = new Set();
    const uniqueBooks = allBooks.filter(book => {
      const key = book.isbn || book.title;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    
    if (uniqueBooks.length > 0) {
      return res.json({ success: true, source: 'combined', data: uniqueBooks });
    }
    
    res.status(404).json({ success: false, error: '未找到相关书籍' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 获取统计数据
app.get('/api/stats', async (req, res) => {
  try {
    const stats = await db.getStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 导出CSV
app.get('/api/export/csv', async (req, res) => {
  try {
    const books = await db.getAllBooks();
    
    const headers = ['ISBN', '书名', '作者', '出版社', '出版日期', '页数', '分类', 
                     '购买价格', '购买日期', '阅读状态', '存放位置', '评分', '笔记'];
    
    const rows = books.map(b => [
      b.isbn || '',
      b.title || '',
      b.authors || '',
      b.publisher || '',
      b.publish_date || '',
      b.page_count || '',
      b.categories || '',
      b.purchase_price || '',
      b.purchase_date || '',
      b.reading_status || '',
      b.location || '',
      b.rating || '',
      b.notes || ''
    ].map(field => `"${String(field).replace(/"/g, '""')}"`));
    
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=books.csv');
    res.send('\uFEFF' + csv); // BOM for Excel
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ===== 前端静态文件服务 =====
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// 所有其他路由返回前端应用
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

// ===== 启动服务器 =====
app.listen(PORT, '0.0.0.0', () => {
  console.log(`图书管理系统运行在端口 ${PORT}`);
  console.log(`访问地址: http://74.207.228.221:${PORT}`);
});
