# Початок роботи з PyMT5

> **Швидке налаштування та огляд** — почніть автоматизувати свою торгівлю за допомогою PyMT5 (Python для MetaTrader 5) за лічені хвилини.

---

## 🎯 Що таке PyMT5?

**PyMT5** — це клієнтська бібліотека Python промислового рівня з безпекою типів для взаємодії з терміналами **MetaTrader 5** через високопродуктивний **gRPC**. Вона усуває складні обгортки C++ DLL і забезпечує пряму, надійну програмну торгівлю.

Вона організована у **три шари**, які можна вільно поєднувати:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — чистий gRPC, protobuf на вході/виході, повний контроль.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — типізовані об'єкти, прості аргументи.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — однорядкові помічники.

Дивіться [Карту проєкту](PROJECT_MAP.md), щоб зрозуміти, як вони поєднуються.

### 🌟 Ключові переваги

-  **Висока пропускна здатність**: нативний gRPC streaming для субмілісекундних цінових тиків та виконання угод.
-  **Тришарова архітектура**: низькорівневий gRPC (`MT5Account`), типізовані wrapper-методи (`MT5Service`) та високорівнева зручність (`MT5Sugar`).
-  **Стійке з'єднання**: автоматичне перепідключення, експоненційна затримка повторних спроб та прозоре відновлення каналу.
-  **Повне покриття**: повний API терміналу MT5 — рахунок, ринкові дані, торгівля та streaming у реальному часі — через усі три шари.

---

## 📦 Встановлення та завантаження

Є два способи використовувати PyMT5 — взяти **наш готовий проєкт** або взяти **лише protobuf-stub'и** та побудувати власний клієнт.

### 1 · Візьміть наш проєкт (рекомендовано)

Усе, що ми побудували, у повному вигляді: три шари (`MT5Sugar` / `MT5Service` / `MT5Account`), типізовані wrapper'и та згенеровані stub'и — усе з'єднане разом. Тришаровий SDK постачається **разом з репозиторієм**, тож клонуйте його та встановіть низькорівневий клієнт з `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # встановлює MetaRpcMT5 (MT5Account + protobuf-stub'и)
python examples/read_account.py     # перший запуск лише для читання
```

Це дає вам `MT5Account` (низький рівень) зі встановленого пакета `MetaRpcMT5`, **а також** `MT5Service` та `MT5Sugar` (середній/високий шари в `src/pymt5/`) і готові до запуску `examples/`.

> 🎓 **Новачок тут? Почніть з повного репозиторію (той самий `git clone` вище).** Це найкращий шлях: ви отримуєте всі **три шари** поряд (`MT5Account` → `MT5Service` → `MT5Sugar`) та готові **приклади, написані на кожному з них**, які можна запускати й читати. Спочатку вивчіть SDK саме так — і лише коли почуватиметеся впевнено, варто розглянути побудову власного клієнта з сирих proto-файлів (варіант 2 нижче).

> Обидва варіанти імпорту працюють: `from MetaRpcMT5 import MT5Account` та `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Візьміть лише proto-файли та побудуйте самостійно (чистий gRPC)

**Для просунутого використання — після того, як ви вже знаєте SDK.** Пропустіть наші шари та спілкуйтеся з gateway безпосередньо зі згенерованих stub'ів. Stub'и постачаються в теці **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` та helpers).

**Завантажте лише теку `package/`** (а не весь репозиторій) — наприклад:

```bash
# A) найшвидше — отримати лише підтеку (без історії git)
npx degit MetaRPC/PyMT5/package package

# B) чистий git — sparse-checkout лише package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Потім встановіть поруч runtime для gRPC + protobuf:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

Сирі джерела **`.proto`** (щоб перегенерувати stub'и для іншої мови чи версії) доступні на **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Stub'и не є самодостатніми — беріть усю теку `package/MetaRpcMT5/`, а не окремі файли.** Кожен `*_pb2.py` перехресно імпортує своїх сусідів та підтеку `helpers/`. Цей шлях дає вам **чистий gRPC без тришарового SDK** — дивіться [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 Ключ API та автентифікація

Підключення до продакшн-ендпоінтів MetaRPC (`mt5.mrpc.pro:443`) потребує ключа API:

1. **Зареєструйтеся**: створіть обліковий запис безкоштовно на [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Згенеруйте ключ API**: у панелі керування MetaRPC Portal за адресою [https://mrpc.pro/my](https://mrpc.pro/my) перейдіть до **API Keys**, щоб згенерувати та скопіювати свій персональний токен API.
3. **Налаштуйте з'єднання**: передайте свій ключ / токен API разом з адресою сервера (`mt5.mrpc.pro:443`) у налаштуваннях з'єднання — або встановіть змінну середовища `MRPC_API_KEY` замість того, щоб жорстко прописувати його в коді.

> 💡 **`TRIAL` / без ключа.** Ще немає облікового запису? Передайте літеральне значення `TRIAL` як ключ, щоб підключитися для першого ознайомлення. Ваш власний ключ — безкоштовний після реєстрації — призначений для звичайного використання.

Вам також знадобиться **демо**-рахунок MT5 (логін / пароль / сервер, напр. `MetaQuotes-Demo`) — дивіться [MT5 для початківців](MT5_For_Beginners.md), щоб створити його (одним кліком за $1 або безкоштовно через термінал MT5).

### 🆔 Session ID створюється автоматично

Ви ніколи не викликаєте `GetId` і не надаєте заголовок `id`. Під час `Connect` / `ConnectEx` сервер генерує GUID сесії терміналу (`terminalInstanceGuid`), і SDK автоматично додає його — поряд з вашим `APIKey` — до кожного наступного запиту та stream.

---

## 🔌 Підключення та читання рахунку

Низькорівневого клієнта достатньо, щоб підключитися й прочитати дані:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Баланс: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 Перша угода (демо)

Оберніть рахунок у **Sugar** для однорядкової торгівлі на вашому демо-рахунку:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # крихітна демо-позиція
print("відкрито #", ticket)
await sugar.close_position(ticket)
```

Торгові помічники викидають виняток у разі відмови брокера — обгортайте їх у `try/except`. Дивіться [Return Codes та модель помилок](RETURN_CODES_REFERENCE.md).

---

## 🪜 Спуск на шар нижче

Sugar обгортає Service, а Service обгортає Account — звертайтеся до нижчого шару щоразу, коли вам потрібно щось, чого вищий шар не надає:

```python
service = sugar.service          # MT5Service — типізовані об'єкти
account = service.get_account()  # MT5Account — чистий protobuf

quote = await service.get_symbol_tick("EURUSD")   # типізований tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # чистий protobuf *Data
```

---

## 🗺️ Дорожня карта документації

Щоб отримати максимум від PyMT5, дотримуйтесь цього запропонованого порядку читання:

1.  **[Ваш перший проєкт](Your_First_Project.md)** — побудуйте та запустіть робочий проєкт за 10 хвилин.
2.  **[Карта проєкту](PROJECT_MAP.md)** — зрозумійте 3 архітектурні шари та потік взаємодії.
3.  **[Глосарій](GLOSSARY.md)** — основна термінологія MetaTrader 5 та алгоритмічної торгівлі.
4.  **[MT5 для початківців](MT5_For_Beginners.md)** — покрокове налаштування терміналу та гайд зі створення демо-рахунку.
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** — підписка на тики, угоди, DOM та оновлення позицій.
6.  **[Return Codes](RETURN_CODES_REFERENCE.md)** — повний довідник кодів повернення брокера та gateway.
7.  **[Екосистема SDK](SDK_Ecosystem.md)** — як PyMT5 поєднується з **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) для дзеркалювання угод між рахунками.
