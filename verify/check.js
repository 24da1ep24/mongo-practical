// Автопроверка итогового состояния базы после practical.js.
// Запускается из workflow: mongosh --quiet <URI> --eval "... load('/work/verify/check.js')"
// Ожидаемые значения описаны в README.md, раздел «Автоматическая проверка».

const cinema = db.getSiblingDB("cinema");
const variant = String(globalThis.VARIANT || "").trim();
const userDir = String(globalThis.CHECK_USER || "");

let failed = 0;

function check(condition, message) {
  if (condition) {
    print("PASS  " + message);
  } else {
    failed += 1;
    print("FAIL  " + message);
  }
}

print("Проверяется работа: " + userDir + ", вариант " + variant);
print("");

check(cinema.movies.countDocuments() === 10,
  "в коллекции 10 документов (сейчас " + cinema.movies.countDocuments() + ")");

check(cinema.movies.countDocuments({ title: "Дюна" }) === 1,
  "фильм «Дюна» добавлен через upsert");

check(cinema.movies.countDocuments({ title: "Отель Гранд Будапешт" }) === 0,
  "«Отель Гранд Будапешт» удалён");

const matrix = cinema.movies.findOne({ title: "Матрица" });
check(!!matrix && Math.abs(matrix.rating - 8.8) < 1e-9,
  "рейтинг «Матрицы» равен 8.8 (сейчас " + (matrix ? matrix.rating : "нет документа") + ")");

check(cinema.movies.countDocuments({ available: true }) === 7,
  "доступных фильмов 7 (сейчас " + cinema.movies.countDocuments({ available: true }) + ")");

check(cinema.movies.countDocuments({ tags: "классика" }) === 5,
  "тег «классика» у 5 фильмов (сейчас " + cinema.movies.countDocuments({ tags: "классика" }) + ")");

print("");

if (variant === "1") {
  const count = cinema.movies.countDocuments({ genres: "боевик", ageRating: "16+" });
  check(count === 3, "ageRating \"16+\" у 3 фильмов жанра «боевик» (сейчас " + count + ")");
} else if (variant === "2") {
  const shawshank = cinema.movies.findOne({ title: "Побег из Шоушенка" });
  check(!!shawshank && Math.abs(shawshank.views - 1375000) < 1,
    "просмотры «Шоушенка» равны 1 375 000 (сейчас " + (shawshank ? shawshank.views : "нет документа") + ")");
  const inception = cinema.movies.findOne({ title: "Начало" });
  check(!!inception && Math.abs(inception.views - 3410000) < 1,
    "просмотры «Начала» равны 3 410 000 (сейчас " + (inception ? inception.views : "нет документа") + ")");
} else if (variant === "3") {
  const count = cinema.movies.countDocuments({ tags: "топ" });
  check(count === 5, "тег «топ» у 5 фильмов (сейчас " + count + ")");
} else if (variant === "4") {
  const parasite = cinema.movies.findOne({ title: "Паразиты" });
  check(!!parasite && parasite.awards === 4,
    "у «Паразитов» поле awards равно 4 (сейчас " + (parasite ? parasite.awards : "нет документа") + ")");
  check(!!parasite && Math.abs(parasite.rating - 8.6) < 1e-9,
    "рейтинг «Паразитов» равен 8.6 (сейчас " + (parasite ? parasite.rating : "нет документа") + ")");
} else {
  check(false, "неизвестный вариант: " + variant);
}

print("");
if (failed > 0) {
  print("Не пройдено проверок: " + failed);
  quit(1);
}
print("Все проверки пройдены.");
