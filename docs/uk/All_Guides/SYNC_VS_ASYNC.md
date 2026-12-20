# Асинхронність у PyMT5 (і як самостійно зробити синхронний інтерфейс)

> **PyMT5 працює лише асинхронно.** Кожен метод у `MT5Account`, `MT5Service` та `MT5Sugar` — це корутина, яку ви викликаєте через `await`; синхронних варіантів немає. Ця сторінка пояснює *чому* так, і показує, як самостійно обгорнути асинхронний API в синхронний інтерфейс, якщо вашому проєкту він потрібен.

---

## Чому async?

SDK спілкується з терміналом через **gRPC**, і робоче навантаження майже повністю зводиться до очікування мережі. `asyncio` ідеально підходить під таку форму:

- **Streaming є безперервним.** Тики, торгові події та оновлення прибутку позицій надходять як нескінченний stream. Асинхронний генератор (`async for`) дозволяє одному потоку обробляти цей stream і залишатися чутливим між подіями — блокуючий виклик на кожне оновлення заморозив би програму.
- **Багато викликів перекриваються.** Котирування, ордери та читання рахунку по кількох символах можна виконувати конкурентно за допомогою `asyncio.gather` замість одного за одним, тож їхні round-trip перекриваються.
- **Жодного потоку-на-з'єднання.** Один event loop мультиплексує тисячі викликів у польоті без пулу потоків — саме це вам потрібно для бота чи сервісу.
- **Відповідає транспорту.** SDK побудований на `grpc.aio` (асинхронний gRPC), тож від початку до кінця є єдина, узгоджена модель виконання.

Тому SDK дотримується однієї моделі — async — замість того, щоб постачати два паралельні API.

```python
summary = await service.get_account_summary()   # ✅ await it
summary = service.get_account_summary()          # ❌ this is a coroutine object, not data
```

### Запуск async зі звичайного скрипта

Вам не потрібен фреймворк — оберніть вашу вхідну корутину в `asyncio.run(...)`:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Баланс: {summary.balance}, Equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

У Jupyter цикл уже запущено, тож ви використовуєте `await` безпосередньо в комірці.

---

## Побудова синхронного wrapper самостійно

Інколи вам *доводиться* викликати із синхронного коду — успадкований код, синхронний веб-фреймворк, простий REPL-скрипт або бібліотека, яка має надати блокуючий API. Ви можете обгорнути PyMT5 самостійно; SDK вам не завадить.

### ⚠️ Чому не варто просто викликати `asyncio.run()` на кожен виклик

`asyncio.run()` щоразу створює **новий event loop** і закриває його після завершення. Канал gRPC у SDK прив'язаний до того циклу, на якому його було створено, тож ви **не можете** підключитися під одним `asyncio.run()` і потім повторно використати цей `account` під пізнішим `asyncio.run()` — другий виклик виконується на іншому циклі, і канал ламається.

Тому `asyncio.run()` придатний лише для **однієї самодостатньої** корутини, яка підключається, працює та відключається за один прохід:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())   # connect + read + disconnect, one shot

balance = get_balance_once()
```

### ✅ Багаторазовий патерн: постійний цикл у фоновому потоці

Щоб підключитися один раз і потім робити **багато** синхронних викликів, запустіть один event loop у потоці-демоні та надсилайте йому корутини через `run_coroutine_threadsafe`. Усе — включно з підключенням — виконується на цьому одному циклі, тож канал залишається дійсним:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Керуйте асинхронним API PyMT5 із синхронного коду через один фоновий цикл."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Надсилає корутину до фонового циклу та блокується в очікуванні її результату."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- використання: виглядає синхронно, SDK під капотом залишається асинхронним ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # connect ON the background loop
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # blocking call
print(f"Баланс: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # another blocking call
print(f"Відкрито #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Кожен `mt5.run(...)` блокується, доки корутина не завершиться, і повертає її значення (або повторно викидає її виняток), тож решта вашого коду може бути звичайною синхронною.

### Коли це варто робити — а коли ні

- **Варто:** разовий скрипт, сполучний код усередині синхронного застосунку, або надання невеликого блокуючого помічника колегам, які не користуються `asyncio`.
- **Пропустіть для streaming.** Stream'и — це генератори `async for`; примушувати їх проходити через синхронний фасад означає блокувати того, хто викликає, на кожній події, що зводить нанівець усю суть. Споживайте stream'и в асинхронному коді.
- **Пропустіть для чутливої до продуктивності конкурентності.** Виграш async — у перекритті викликів; синхронний wrapper знову їх серіалізує. Якщо вам потрібна пропускна здатність — пишіть асинхронно.

---

## Підсумок

- SDK **працює лише асинхронно** — `await` для всього; синхронних методів для виклику немає.
- Запускайте його зі скрипта через **`asyncio.run(main())`**; використовуйте `await` безпосередньо всередині асинхронного застосунку чи Jupyter.
- Потрібен блокуючий інтерфейс? Побудуйте його самостійно: `asyncio.run()` для одного самодостатнього виклику, або **wrapper з постійним фоновим циклом** (`run_coroutine_threadsafe`), щоб підключитися один раз і робити багато синхронних викликів.
- Тримайте **streaming та високонавантажену конкурентну роботу в async** — саме для цього ця модель.

## Дивіться також

- [Початок роботи](GETTING_STARTED.md) — встановлення та перше підключення.
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — підписки, скасування, перепідключення.
- [Ваш перший проєкт](Your_First_Project.md) — повний скрипт для запуску.
