# PDR V1: Semantic Feed (Obsidian Plugin)

## 1. Контекст и идея

Плагин добавляет **отдельный View с бесконечной лентой заметок**, где порядок формируется по **семантической близости**.
Старт — **случайная заметка**, далее цепочка подгружается по мере скролла.

Эмбеддинги считаются через внешний API.
Все вычисления и индексы хранятся локально.

---

## 2. Цели V1

1. Отдельный View “Semantic Feed”.
2. Старт со случайной заметки.
3. Infinite scroll (подгрузка по мере прокрутки).
4. Семантическая цепочка (каждая следующая заметка выбирается по сходству).
5. Использование внешнего API для эмбеддингов.
6. Кэширование эмбеддингов локально.
7. Никаких изменений файлов заметок (frontmatter не модифицируется).

---

## 3. Не-цели V1

* Нет генерации текста
* Нет локальных моделей
* Нет сложных графов
* Нет синхронизации/облака
* Нет полного индексирования “сразу всего vault”
* Нет изменения содержимого заметок

---

## 4. Пользовательские сценарии

### 4.1 Просмотр ленты

* Пользователь открывает Semantic Feed.
* Плагин выбирает случайную заметку S0.
* Лента строится как цепочка похожих.

### 4.2 Клик по карточке

* Открывает заметку в редакторе.
* Опционально: становится новым seed (настройка).

### 4.3 Перезапуск

* Кнопка Random → новая цепочка.

---

## 5. UX

### View “Semantic Feed”

Header:

* Title
* Random button
* Status indicator

Feed:

* Card:

  * Title
  * Excerpt
  * Path (optional)
  * Updated time (optional)

Infinite scroll: подгрузка при достижении ~80%.

---

## 6. Данные и модель

### 6.1 Индекс заметки

* path
* mtime
* contentHash
* embedding
* dim
* modelId
* indexedAt

---

## 6.2 Нормализация текста

Эмбеддинг формируется из:

1️⃣ Заголовка (filename или H1)
2️⃣ Тела заметки (первые N символов, без code blocks)
3️⃣ Frontmatter (в зависимости от настроек)

### Обработка frontmatter

Настройка: **Frontmatter handling**

Варианты:

1. **Include**

   * весь frontmatter сериализуется в текст (`key: value` построчно)

2. **Exclude**

   * frontmatter игнорируется

3. **Include selected keys**

   * используется только указанный список ключей

Дополнительные параметры:

* `Max frontmatter chars`
* `Selected keys list`

### Важно

Frontmatter считается частью смыслового контекста, поэтому:

👉 `contentHash` вычисляется с учётом выбранного режима обработки frontmatter.

---

## 7. Эмбеддинг API

Настройки:

* Base URL
* API Key
* Model ID
* Timeout
* Max chars per note
* Rate limit / concurrency

Ошибки:

* 401 → Invalid key
* 429 → retry with backoff
* 5xx → retry
* fallback: работать только с уже индексированными заметками

---

## 8. Индексация

### Стратегия V1

Lazy + on-demand:

* при необходимости эмбеддинг вычисляется
* idle indexing — мягко индексирует в фоне

### Хранилище

JSON через plugin data storage.

---

## 9. Алгоритм ленты

### Seed

Случайная заметка, исключая:

* exclude folders
* слишком короткие заметки

### Next

Выбирается по максимальному cosine similarity:

Исключения:

* уже показанные
* сама заметка

Fallback:

* случайная заметка с эмбеддингом

### Подгрузка

Порциями (например 10 карточек).

---

## 10. Производительность

Требования:

* UI не блокируется
* ограничение API-запросов
* кеш обязателен

V1 ограничение:

* candidate pool = индексированные заметки
* постепенное расширение

---

## 11. Приватность

* текст отправляется только в API
* ключ хранится локально
* нет телеметрии

---

## 12. Настройки (обновлено)

### API

* Base URL
* Key
* Model

### Indexing

* Max chars per note
* Enable idle indexing
* Exclude folders

### Frontmatter (новый блок)

* Handling mode:

  * Include
  * Exclude
  * Include selected keys
* Selected keys list
* Max frontmatter chars

### Feed

* Rebuild chain on click
* Batch size

---

## 13. Acceptance Criteria

1. View отображает ленту
2. Random работает
3. Infinite scroll подгружает
4. Клик открывает заметку
5. Эмбеддинги кешируются
6. Frontmatter учитывается согласно настройкам
7. Ошибки API обрабатываются

---

## 14. Риски

### Большие vault

Решение: lazy index + candidate pool

### Дорогой API

Решение: лимиты + кеш

### Медленный mobile

Решение: меньше батчи

---

## 15. План реализации

1. View skeleton
2. File list + filters
3. Normalization (с frontmatter режимами)
4. Cache
5. API provider
6. Chain algorithm
7. Infinite scroll
8. Settings UI
9. Полировка
