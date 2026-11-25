# Начало работы с PyMT5

> **Быстрая настройка и обзор** — начните автоматизировать свою торговлю с PyMT5 (Python для MetaTrader 5) за считанные минуты.

---

## 🎯 Что такое PyMT5?

**PyMT5** — это промышленного уровня, типобезопасная клиентская библиотека на Python для работы с терминалами **MetaTrader 5** через высокопроизводительный **gRPC**. Она избавляет от сложных обёрток над C++ DLL и обеспечивает прямую, надёжную программную торговлю.

Она построена на **трёх слоях**, которые можно свободно сочетать:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — чистый gRPC, protobuf на входе/выходе, полный контроль.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — типизированные объекты, обычные аргументы.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — однострочные помощники.

Как они связаны, см. в [Карте проекта](PROJECT_MAP.md).

### 🌟 Ключевые преимущества

-  **Высокая пропускная способность**: нативный gRPC-стриминг для субмиллисекундных ценовых тиков и исполнения сделок.
-  **Трёхслойная архитектура**: низкоуровневый gRPC (`MT5Account`), типизированные методы-обёртки (`MT5Service`) и высокоуровневые удобства (`MT5Sugar`).
-  **Устойчивое соединение**: автопереподключение, экспоненциальная задержка и прозрачное восстановление канала.
-  **Полное покрытие**: весь API терминала MT5 — счёт, рыночные данные, торговля и стриминг в реальном времени — во всех трёх слоях.

---

## 📦 Установка и загрузки

Два способа использовать PyMT5 — взять **наш готовый проект** или взять **только protobuf-стабы** и собрать свой клиент.

### 1 · Взять наш проект (рекомендуется)

Всё, что мы собрали целиком: три слоя (`MT5Sugar` / `MT5Service` / `MT5Account`), типизированные обёртки и сгенерированные стабы — всё связано вместе. Трёхслойный SDK поставляется **вместе с репозиторием**, поэтому клонируйте его и установите низкоуровневый клиент из `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # устанавливает MetaRpcMT5 (MT5Account + protobuf-стабы)
python examples/read_account.py     # первый запуск только на чтение
```

Это даёт вам `MT5Account` (низкий уровень) из установленного пакета `MetaRpcMT5`, **а также** `MT5Service` и `MT5Sugar` (средний/высокий слои в `src/pymt5/`) и исполняемые `examples/`.

> 🎓 **Впервые здесь? Начните с полного репозитория (`git clone` выше).** Это лучший вход: вы получаете все **три слоя** рядом (`MT5Account` → `MT5Service` → `MT5Sugar`) и готовые **примеры, написанные на каждом из них**, которые можно запускать и читать. Сначала изучите SDK именно так — и только когда освоитесь, подумайте о сборке собственного клиента из «сырых» proto (вариант 2 ниже).

> Оба варианта импорта работают: `from MetaRpcMT5 import MT5Account` и `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Взять только proto и собрать самому (чистый gRPC)

**Для продвинутого использования — после того как вы освоили SDK.** Пропустите наши слои и общайтесь со шлюзом напрямую через сгенерированные стабы. Стабы лежат в папке **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` и хелперы).

**Скачайте только папку `package/`** (а не весь репозиторий) — например:

```bash
# A) быстрее всего — забрать только подпапку (без истории git)
npx degit MetaRPC/PyMT5/package package

# B) чистый git — sparse-checkout только package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Затем рядом установите рантайм gRPC + protobuf:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

«Сырые» исходники **`.proto`** (чтобы перегенерировать стабы под другой язык или версию) доступны в **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Стабы не самодостаточны — берите всю папку `package/MetaRpcMT5/`, а не отдельные файлы.** Каждый `*_pb2.py` перекрёстно импортирует соседей и подпапку `helpers/`. Этот путь даёт **чистый gRPC без трёхслойного SDK** — см. [Инспектор protobuf](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API-ключ и аутентификация

Подключение к продакшн-эндпоинтам MetaRPC (`mt5.mrpc.pro:443`) требует API-ключа:

1. **Регистрация**: создайте аккаунт бесплатно на [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Генерация API-ключа**: в панели MetaRPC Portal на [https://mrpc.pro/my](https://mrpc.pro/my) перейдите в раздел **API Keys**, сгенерируйте и скопируйте личный API-токен.
3. **Настройка подключения**: передайте API-ключ / токен вместе с адресом сервера (`mt5.mrpc.pro:443`) в настройках подключения — или задайте переменную окружения `MRPC_API_KEY`, не вшивая ключ в код.

> 💡 **`TRIAL` / без ключа.** Ещё нет аккаунта? Передайте буквальное значение `TRIAL` в качестве ключа, чтобы подключиться для первого знакомства. Собственный ключ — бесплатный после регистрации — для обычной работы.

Также понадобится **демо**-счёт MT5 (логин / пароль / сервер, например `MetaQuotes-Demo`) — как его создать, см. [MT5 для начинающих](MT5_For_Beginners.md) (в один клик за $1 или бесплатно через терминал MT5).

### 🆔 Идентификатор сессии — автоматически

Вам никогда не нужно вызывать `GetId` или передавать заголовок `id`. При `Connect` / `ConnectEx` сервер генерирует GUID сессии терминала (`terminalInstanceGuid`), и SDK автоматически подставляет его — вместе с вашим `APIKey` — в каждый последующий запрос и стрим.

---

## 🔌 Подключение и чтение счёта

Для подключения и чтения достаточно низкоуровневого клиента:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Баланс: {summary.account_balance}, Средства: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 Первая сделка (демо)

Оберните счёт в **Sugar** для однострочной торговли на демо-счёте:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # крошечная демо-позиция
print("открыт #", ticket)
await sugar.close_position(ticket)
```

Торговые помощники бросают исключение при отказе брокера — оборачивайте их в `try/except`. См. [Коды возврата и модель ошибок](RETURN_CODES_REFERENCE.md).

---

## 🪜 Спускаемся на слой ниже

Sugar оборачивает Service, а Service оборачивает Account — обращайтесь к нижнему слою, когда нужно то, чего не предоставляет верхний:

```python
service = sugar.service          # MT5Service — типизированные объекты
account = service.get_account()  # MT5Account — чистый protobuf

quote = await service.get_symbol_tick("EURUSD")   # типизированный тик → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # чистый protobuf *Data
```

---

## 🗺️ Дорожная карта документации

Чтобы получить максимум от PyMT5, следуйте такому порядку чтения:

1.  **[Ваш первый проект](Your_First_Project.md)** — соберите и запустите рабочий проект за 10 минут.
2.  **[Карта проекта](PROJECT_MAP.md)** — разберитесь в 3 архитектурных слоях и потоке взаимодействия.
3.  **[Глоссарий](GLOSSARY.md)** — ключевая терминология MetaTrader 5 и алготрейдинга.
4.  **[MT5 для начинающих](MT5_For_Beginners.md)** — пошаговая настройка терминала и демо-счёта.
5.  **[gRPC-стриминг](GRPC_STREAM_MANAGEMENT.md)** — подписка на тики, сделки, стакан (DOM) и обновления позиций.
6.  **[Коды возврата](RETURN_CODES_REFERENCE.md)** — полный справочник кодов возврата брокера и шлюза.
7.  **[Экосистема SDK](SDK_Ecosystem.md)** — как PyMT5 сочетается с **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) для зеркалирования сделок между счетами.
