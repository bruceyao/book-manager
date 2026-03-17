const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'books.db');
const db = new sqlite3.Database(dbPath);

// 中文书籍数据
const chineseBooks = [
  // 文学类 - 科幻
  { isbn: '9787536692930', title: '三体', authors: '刘慈欣', publisher: '重庆出版社', publish_date: '2008-01', page_count: 302, category: '文学', description: '文化大革命如火如荼进行的同时，军方探寻外星文明的绝秘计划"红岸工程"取得了突破性进展。但在按下发射键的那一刻，历经劫难的叶文洁没有意识到，她彻底改变了人类的命运。' },
  { isbn: '9787536692931', title: '三体Ⅱ·黑暗森林', authors: '刘慈欣', publisher: '重庆出版社', publish_date: '2008-05', page_count: 470, category: '文学', description: '三体人在利用科技锁死了地球人的科学之后，出动庞大的宇宙舰队直扑太阳系，面对地球文明前所未有的危局，人类组建起同样庞大的太空舰队。' },
  { isbn: '9787536692932', title: '三体Ⅲ·死神永生', authors: '刘慈欣', publisher: '重庆出版社', publish_date: '2010-11', page_count: 513, category: '文学', description: '与三体文明的战争使人类第一次看到了宇宙黑暗的真相，地球文明像一个恐惧的孩子，熄灭了寻友的篝火，在暗夜中发抖。' },
  
  // 文学类 - 经典
  { isbn: '9787506365437', title: '活着', authors: '余华', publisher: '作家出版社', publish_date: '2012-08', page_count: 191, category: '文学', description: '《活着》讲述了农村人福贵悲惨的人生遭遇。福贵原是阔少爷，输尽家产，父亲被气死，母亲也得了重病。' },
  { isbn: '9787544253994', title: '百年孤独', authors: '加西亚·马尔克斯', publisher: '南海出版公司', publish_date: '2011-06', page_count: 360, category: '文学', description: '《百年孤独》是魔幻现实主义文学的代表作，描写了布恩迪亚家族七代人的传奇故事，以及加勒比海沿岸小镇马孔多的百年兴衰。' },
  { isbn: '9787020044529', title: '红楼梦', authors: '曹雪芹', publisher: '人民文学出版社', publish_date: '1996-12', page_count: 1584, category: '文学', description: '中国古典四大名著之首，以贾宝玉、林黛玉的爱情悲剧为主线，描写了贾、王、史、薛四大家族的兴衰。' },
  { isbn: '9787020044512', title: '西游记', authors: '吴承恩', publisher: '人民文学出版社', publish_date: '2001-12', page_count: 1250, category: '文学', description: '中国古典四大名著之一，讲述唐僧师徒四人西天取经的神话故事。' },
  { isbn: '9787020044536', title: '水浒传', authors: '施耐庵', publisher: '人民文学出版社', publish_date: '1997-01', page_count: 986, category: '文学', description: '中国古典四大名著之一，描写北宋末年以宋江为首的108位好汉在梁山聚义的故事。' },
  { isbn: '9787020044543', title: '三国演义', authors: '罗贯中', publisher: '人民文学出版社', publish_date: '1998-05', page_count: 1054, category: '文学', description: '中国古典四大名著之一，描写东汉末年到西晋初年的政治军事斗争。' },
  
  // 文学类 - 现代
  { isbn: '9787544270878', title: '解忧杂货店', authors: '东野圭吾', publisher: '南海出版公司', publish_date: '2014-05', page_count: 291, category: '文学', description: '僻静的街道旁有一家杂货店，只要写下烦恼投进卷帘门的投信口，第二天就会在店后的牛奶箱里得到回答。' },
  { isbn: '9787532770714', title: '追风筝的人', authors: '卡勒德·胡赛尼', publisher: '上海译文出版社', publish_date: '2016-01', page_count: 372, category: '文学', description: '12岁的阿富汗富家少爷阿米尔与仆人哈桑情同手足。然而，在一场风筝比赛后，发生了一件悲惨不堪的事。' },
  { isbn: '9787533947750', title: '白夜行', authors: '东野圭吾', publisher: '南海出版公司', publish_date: '2017-07', page_count: 538, category: '文学', description: '1973年，大阪的一栋废弃建筑内发现了一具男尸，此后19年，嫌疑人之女雪穗与被害者之子桐原亮司走上截然不同的人生道路。' },
  
  // 技术类 - 编程
  { isbn: '9787115428028', title: 'JavaScript高级程序设计（第3版）', authors: '马特·弗里斯比', publisher: '人民邮电出版社', publish_date: '2016-07', page_count: 848, category: '技术', description: '本书是JavaScript开发者必备的经典教程，全面深入地介绍了JavaScript语言的核心概念和最佳实践。' },
  { isbn: '9787111545682', title: 'Java编程思想（第4版）', authors: '布鲁斯·埃克尔', publisher: '机械工业出版社', publish_date: '2017-05', page_count: 880, category: '技术', description: '本书赢得了全球程序员的广泛赞誉，即使是最晦涩的概念，在Bruce Eckel的文字亲和力和小而直接的编程示例面前也会迎刃而解。' },
  { isbn: '9787111544937', title: 'Python编程：从入门到实践', authors: '埃里克·马瑟斯', publisher: '人民邮电出版社', publish_date: '2016-07', page_count: 476, category: '技术', description: '本书是一本针对所有层次的Python读者而作的Python入门书。全书分两部分：第一部分介绍用Python编程所必须了解的基本概念。' },
  { isbn: '9787115420268', title: '深入理解计算机系统（原书第3版）', authors: '兰德尔·E·布莱恩特', publisher: '机械工业出版社', publish_date: '2016-11', page_count: 737, category: '技术', description: '本书是一本将计算机软件和硬件理论结合讲述的经典教程，内容覆盖计算机导论、体系结构和处理器设计等多门课程。' },
  { isbn: '9787115428028', title: '算法导论（原书第3版）', authors: '托马斯·科尔曼', publisher: '机械工业出版社', publish_date: '2013-01', page_count: 780, category: '技术', description: '本书深入浅出，全面地介绍了计算机算法。对每一个算法的分析既易于理解又十分有趣，并保持了数学严谨性。' },
  { isbn: '9787115476227', title: 'Clean Code：代码整洁之道', authors: '罗伯特·C·马丁', publisher: '人民邮电出版社', publish_date: '2017-01', page_count: 388, category: '技术', description: '本书是编程大师"Bob大叔"40余年编程生涯的心得体会的总结，讲解成为优秀程序员所需的编程思想和技巧。' },
  { isbn: '9787115381864', title: 'C程序设计语言（第2版）', authors: '布莱恩·W·克尼汉', publisher: '机械工业出版社', publish_date: '2019-04', page_count: 232, category: '技术', description: '本书是由C语言设计者Dennis M. Ritchie和著名计算机科学家Brian W. Kernighan合著的介绍C语言的权威经典著作。' },
  { isbn: '9787115355100', title: '鸟哥的Linux私房菜：基础学习篇', authors: '鸟哥', publisher: '人民邮电出版社', publish_date: '2018-10', page_count: 732, category: '技术', description: '本书是最具知名度的Linux入门书《鸟哥的Linux私房菜基础学习篇》的最新版，全面而详细地介绍了Linux操作系统。' },
  { isbn: '9787115498502', title: '数据结构与算法分析：C语言描述', authors: '马克·艾伦·维斯', publisher: '机械工业出版社', publish_date: '2019-05', page_count: 392, category: '技术', description: '本书是国外数据结构与算法分析方面的标准教材，介绍了数据结构（大量数据的组织方法）以及算法分析。' },
  
  // 技术类 - 前端/移动
  { isbn: '9787115489470', title: 'Vue.js实战', authors: '梁灏', publisher: '人民邮电出版社', publish_date: '2018-12', page_count: 312, category: '技术', description: '本书以Vue.js 2为基础，以项目实战的方式来引导读者学习Vue.js，帮助读者全面掌握Vue.js的开发技巧。' },
  { isbn: '9787115486998', title: 'React进阶之路', authors: '徐超', publisher: '人民邮电出版社', publish_date: '2018-08', page_count: 384, category: '技术', description: '本书详细介绍了React技术栈，包括React、Redux、React Router等，适合有一定基础的React开发者阅读。' },
  
  // 经济类
  { isbn: '9787508647357', title: '经济学原理（第7版）', authors: '曼昆', publisher: '中信出版社', publish_date: '2015-05', page_count: 896, category: '经济', description: '本书是世界上最流行的初级经济学教材，已被哈佛大学、耶鲁大学等600多所大学用作经济学原理课程的教材。' },
  { isbn: '9787508653594', title: '穷查理宝典：查理·芒格智慧箴言录', authors: '查理·芒格', publisher: '中信出版社', publish_date: '2016-08', page_count: 528, category: '经济', description: '本书收录了查理·芒格的公开演讲和文章，全面展现了这个传奇投资人的聪明才智和价值理念。' },
  { isbn: '9787508641669', title: '从0到1：开启商业与未来的秘密', authors: '彼得·蒂尔', publisher: '中信出版社', publish_date: '2015-01', page_count: 260, category: '经济', description: 'PayPal公司创始人、Facebook首位外部投资者彼得·蒂尔在本书中详细阐述了自己的创业历程与心得。' },
  { isbn: '9787508654287', title: '思考，快与慢', authors: '丹尼尔·卡尼曼', publisher: '中信出版社', publish_date: '2016-07', page_count: 499, category: '经济', description: '诺贝尔经济学奖得主丹尼尔·卡尼曼十年磨一剑之作，彻底改变了我们对思考的看法。' },
  { isbn: '9787508664354', title: '原则', authors: '瑞·达利欧', publisher: '中信出版社', publish_date: '2018-01', page_count: 576, category: '经济', description: '华尔街投资大神瑞·达利欧白手起家40多年的生活与工作原则，比尔·盖茨推荐。' },
  { isbn: '9787508695525', title: '贫穷的本质：我们为什么摆脱不了贫穷', authors: '阿比吉特·班纳吉', publisher: '中信出版社', publish_date: '2018-09', page_count: 312, category: '经济', description: '2019年诺贝尔经济学奖得主代表作，深入剖析贫穷的本质，探寻贫穷真正的根源。' },
  { isbn: '9787508688565', title: '大败局（套装共2册）', authors: '吴晓波', publisher: '中信出版社', publish_date: '2017-11', page_count: 656, category: '经济', description: '本书记录了改革开放以来中国企业的失败案例，包括秦池、巨人、爱多等企业的兴衰史。' },
  { isbn: '9787508648484', title: '激荡三十年：中国企业1978-2008（上）', authors: '吴晓波', publisher: '中信出版社', publish_date: '2014-11', page_count: 328, category: '经济', description: '本书记录了1978年至2008年间中国企业的成长史，是一部中国企业的浓缩发展史。' },
  { isbn: '9787508681093', title: '腾讯传：1998-2016：中国互联网公司进化论', authors: '吴晓波', publisher: '中信出版社', publish_date: '2017-01', page_count: 296, category: '经济', description: '本书全景式地记录了腾讯崛起的经历，并以互联网的视角重新诠释了中国在融入全球化进程中的曲折与独特性。' },
  { isbn: '9787508693132', title: '智能时代：大数据与智能革命重新定义未来', authors: '吴军', publisher: '中信出版社', publish_date: '2018-11', page_count: 376, category: '经济', description: '本书揭示了大数据和机器智能对未来社会的影响，以及我们在智能时代应该如何应对。' }
];

// 检查表是否存在并插入数据
db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='chinese_books'", (err, row) => {
  if (err) {
    console.error('检查表失败:', err);
    db.close();
    return;
  }
  
  if (!row) {
    // 创建表
    db.run(`CREATE TABLE chinese_books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      isbn TEXT UNIQUE,
      title TEXT NOT NULL,
      authors TEXT,
      publisher TEXT,
      publish_date TEXT,
      description TEXT,
      cover_url TEXT,
      page_count INTEGER,
      category TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) {
        console.error('创建表失败:', err);
        db.close();
        return;
      }
      console.log('创建 chinese_books 表成功');
      insertBooks();
    });
  } else {
    console.log('chinese_books 表已存在');
    // 检查是否有数据
    db.get("SELECT COUNT(*) as count FROM chinese_books", (err, row) => {
      if (err) {
        console.error('检查数据失败:', err);
        db.close();
        return;
      }
      if (row.count === 0) {
        console.log('表为空，插入数据...');
        insertBooks();
      } else {
        console.log(`表中有 ${row.count} 条数据，跳过初始化`);
        db.close();
      }
    });
  }
});

function insertBooks() {
  const stmt = db.prepare(`INSERT OR IGNORE INTO chinese_books 
    (isbn, title, authors, publisher, publish_date, page_count, category, description) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
  
  let count = 0;
  chineseBooks.forEach(book => {
    stmt.run(book.isbn, book.title, book.authors, book.publisher, book.publish_date, 
             book.page_count, book.category, book.description, (err) => {
      if (err) {
        console.error('插入失败:', err.message);
      } else {
        count++;
      }
    });
  });
  
  stmt.finalize(() => {
    console.log(`成功插入 ${count} 条中文书籍数据`);
    db.close();
  });
}
