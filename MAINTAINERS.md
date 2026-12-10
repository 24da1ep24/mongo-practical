# Памятка преподавателю

## Настройка репозитория

1. **Actions.** Settings → Actions → General → *Allow all actions and reusable workflows*.
2. **Проверка форков.** Settings → Actions → General → *Require approval for first-time contributors* — первый PR студента запускается после подтверждения.
3. **Защита ветки `main`.** Settings → Branches → Add rule:
   - require a pull request before merging;
   - require approvals: 1;
   - require status checks: `check`;
   - запретить прямые push.
4. **Шаблон PR** подхватывается автоматически из `.github/pull_request_template.md`.

## Как работает проверка

Workflow `.github/workflows/check.yml` запускается на PR, затрагивающий `students/**`:

1. проверяет, что изменены файлы только в `students/<логин автора>/`;
2. проверяет наличие `practical.js`, `variant.txt` (1–4) и `report.md`;
3. ищет в скрипте ключевые операции (`insertMany`, `insertOne`, `updateMany`, `deleteMany`, `upsert`, `$inc`, `$push`);
4. поднимает сервис `mongo:9` и ждёт порт 27017;
5. выполняет `practical.js` в контейнере `mongo:9` с таймаутом 5 минут;
6. запускает `verify/check.js`, который сверяет итоговое состояние базы.

Скрипты выполняются в режиме файла: `mongosh "<URI>/cinema" practical.js`. В этом режиме команда `use` не работает и молча прерывает выполнение, поэтому workflow отдельно отклоняет файлы, где она встречается.

Ожидаемые значения собраны в двух местах: `verify/check.js` (фактическая проверка) и README, раздел «Автоматическая проверка» (то, что видят студенты). При изменении задания правьте оба.

## Ограничения

- Статические проверки операций ищут подстроки в тексте: их можно обойти комментариями. Основной критерий — состояние базы после выполнения скрипта.
- Скрипт студента исполняется в изолированном runner без секретов. Для PR из форков токен доступен только на чтение.
- PR, меняющий `.github/`, `verify/` или чужие папки, отклоняется: это видно в diff и в логе проверки.
- Скриншоты автоматически не проверяются, их смотрит преподаватель.

## Ручная проверка PR

```bash
git fetch origin pull/<номер>/head:pr-<номер>
git checkout pr-<номер>

docker run --rm -d --name mongo-review -p 27018:27017 mongo:9
mongosh "mongodb://localhost:27018/cinema" students/<логин>/practical.js
mongosh "mongodb://localhost:27018" --eval 'db.getSiblingDB("cinema").movies.countDocuments()'

VARIANT=<номер> CHECK_USER=students/<логин> \
  mongosh --quiet "mongodb://localhost:27018" verify/check.js

docker stop mongo-review
```

## Как добавить вариант

1. Дописать проверки в `verify/check.js` в цепочку `if (variant === "...")`.
2. Добавить строку в таблицу вариантов и в таблицу проверок в README.
3. Проверить эталонным решением: выполнить его и убедиться, что все проверки зелёные, затем испортить одно значение и убедиться, что проверка краснеет.

## Эталонное решение

Держите эталон вне репозитория или в приватной ветке: если положить его в `main`, студенты смогут скопировать. Для отладки самой проверки достаточно прогнать эталон локально по командам выше.
