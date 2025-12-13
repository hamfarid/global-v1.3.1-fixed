# 📚 لماذا نحتاج Mock Database في الاختبارات؟

## 🎯 المقدمة

في الاختبارات، نستخدم **Mock Database** بدلاً من قاعدة بيانات حقيقية لعدة أسباب مهمة جداً.

---

## 1️⃣ السرعة (Speed) ⚡

### ❌ بدون Mock:
```javascript
// كل اختبار يحتاج:
- اتصال حقيقي بقاعدة البيانات
- إنشاء/حذف/تحديث بيانات
- انتظار استجابة قاعدة البيانات
// الوقت: 5-10 ثواني لكل اختبار
```

### ✅ مع Mock:
```javascript
// الاختبار يعمل فوراً:
const mockQuery = vi.fn().mockResolvedValue({ rows: [] });
// الوقت: أقل من 1 ثانية
```

**الفرق:** من 5-10 ثواني إلى أقل من 1 ثانية لكل اختبار!

---

## 2️⃣ الاستقلالية (Isolation) 🔒

### ❌ بدون Mock:
```javascript
// المشكلة: الاختبارات تعتمد على بعضها
test('create user', async () => {
  await User.create({ email: 'test@example.com' });
  // إذا فشل هذا الاختبار، الاختبارات التالية ستفشل أيضاً
});

test('find user', async () => {
  const user = await User.findByEmail('test@example.com');
  // يعتمد على الاختبار السابق!
});
```

### ✅ مع Mock:
```javascript
// كل اختبار مستقل تماماً
test('create user', async () => {
  mockQuery.mockResolvedValueOnce({ lastID: 1 });
  // لا يعتمد على أي شيء
});

test('find user', async () => {
  mockQuery.mockResolvedValueOnce({ rows: [{ id: 1 }] });
  // مستقل تماماً
});
```

**الفائدة:** لا تؤثر الاختبارات على بعضها البعض!

---

## 3️⃣ التكرار (Reproducibility) 🔄

### ❌ بدون Mock:
```javascript
// النتائج قد تختلف:
test('get users', async () => {
  const users = await User.findAll();
  // النتيجة تعتمد على البيانات الموجودة في قاعدة البيانات
  // قد تكون 0، 5، 100... حسب الحالة
});
```

### ✅ مع Mock:
```javascript
// نفس النتائج دائماً:
test('get users', async () => {
  mockQuery.mockResolvedValue({ rows: [{ id: 1 }, { id: 2 }] });
  const users = await User.findAll();
  // دائماً نفس النتيجة: 2 users
});
```

**الفائدة:** يمكن إعادة الاختبار بنفس النتائج في أي وقت!

---

## 4️⃣ البساطة (Simplicity) 🎯

### ❌ بدون Mock:
```javascript
// تحتاج إعداد معقد:
beforeEach(async () => {
  await initDatabase();        // إعداد قاعدة البيانات
  await clearAllTables();      // تنظيف الجداول
  await seedTestData();        // إضافة بيانات تجريبية
});

afterEach(async () => {
  await cleanupDatabase();     // تنظيف بعد الاختبار
});
```

### ✅ مع Mock:
```javascript
// بسيط جداً:
beforeEach(() => {
  vi.clearAllMocks();          // تنظيف الـ mocks فقط
});
```

**الفائدة:** اختبارات أبسط وأسهل في الكتابة والصيانة!

---

## 5️⃣ الأمان (Safety) 🛡️

### ❌ بدون Mock:
```javascript
// خطر على البيانات الحقيقية:
test('delete user', async () => {
  await User.delete(1);
  // قد يحذف بيانات حقيقية! 😱
});
```

### ✅ مع Mock:
```javascript
// آمن 100%:
test('delete user', async () => {
  mockQuery.mockResolvedValue({ rows: [] });
  await User.delete(1);
  // لا خطر على البيانات الحقيقية! ✅
});
```

**الفائدة:** آمن 100% - لا خطر على البيانات الحقيقية!

---

## 6️⃣ اختبار الحالات الخاصة (Edge Cases) 🎲

### ❌ بدون Mock:
```javascript
// صعب اختبار حالات الخطأ:
test('handle database error', async () => {
  // كيف تحاكي خطأ في قاعدة البيانات؟
  // صعب جداً!
});
```

### ✅ مع Mock:
```javascript
// سهل جداً:
test('handle database error', async () => {
  mockQuery.mockRejectedValueOnce(new Error('Database connection failed'));
  // يمكن محاكاة أي خطأ بسهولة! ✅
});
```

**الفائدة:** تغطية أفضل للاختبارات - يمكن اختبار جميع الحالات!

---

## 📊 مقارنة سريعة

| الميزة | بدون Mock | مع Mock |
|--------|-----------|---------|
| **السرعة** | 5-10 ثواني | < 1 ثانية |
| **الاستقلالية** | ❌ | ✅ |
| **التكرار** | ❌ | ✅ |
| **البساطة** | ❌ | ✅ |
| **الأمان** | ❌ | ✅ |
| **الحالات الخاصة** | ❌ | ✅ |

---

## 💡 مثال عملي من الكود

### الكود الحقيقي:
```javascript
// backend/database/db-factory.js
async function query(sql, params = []) {
  if (!db) {
    throw new Error('Database not initialized')
  }
  // ... استعلام حقيقي
}
```

### في الاختبار:
```javascript
// backend/tests/models/User.spec.js
vi.mock('../../database/db-factory.js', () => ({
  query: vi.fn().mockResolvedValue({ rows: [] }),
  // ... mock functions
}));

test('create user', async () => {
  const dbFactory = await import('../../database/db-factory.js');
  dbFactory.query.mockResolvedValueOnce({ 
    lastID: 1 
  });
  
  const result = await User.create(userData);
  // يعمل بدون قاعدة بيانات حقيقية! ✅
});
```

---

## 🎯 الخلاصة

**Mock Database ضروري لأن:**
1. ⚡ **أسرع** - الاختبارات تعمل فوراً
2. 🔒 **مستقل** - لا تعتمد على بعضها
3. 🔄 **قابل للتكرار** - نفس النتائج دائماً
4. 🎯 **بسيط** - أسهل في الكتابة والصيانة
5. 🛡️ **آمن** - لا خطر على البيانات الحقيقية
6. 🎲 **مرن** - يمكن محاكاة أي حالة

**النتيجة:** اختبارات أفضل، أسرع، وأكثر موثوقية! ✅

