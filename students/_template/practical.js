// Иванов Иван, группа БИ-21
// Практическая работа: каталог онлайн-кинотеатра
// Запуск: mongosh "mongodb://localhost:27017/cinema" students/<логин>/practical.js
// Команду use в файле не используйте: база задана строкой подключения.

// Повторный запуск должен давать тот же результат
db.movies.drop()

// A1. Загрузите 7 фильмов одним insertMany
// db.movies.insertMany([ ... ])

// A2. Добавьте три фильма из таблицы через insertOne

// A3. Проверьте количество документов
// db.movies.countDocuments()

// B1–B7. Поисковые запросы ($gte, $regex, $all, проекция, sort, limit)

// C1–C4. Обновление данных (updateOne, updateMany, upsert, $inc, $push)

// D1–D3. Проверка состояния и удаление (countDocuments, find, deleteMany)
