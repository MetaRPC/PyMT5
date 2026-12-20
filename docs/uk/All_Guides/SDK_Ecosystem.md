# Родина SDK від MetaRPC

> Яке місце посідає PyMT5 — і як він поєднується з **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)), щоб дзеркалити стратегію між рахунками.

MetaRPC постачає дві родини SDK. Вони мають **той самий ключ API власника**, **той самий транспорт gRPC-over-TLS** до `*.mrpc.pro`, той самий портал [mrpc.pro](https://mrpc.pro/explorer/mt5-client) та те саме демо-онбординг — але виконують різну роботу.

| Родина | Робота | Endpoint | SDK |
| ------ | --- | -------- | ---- |
| **SDK терміналу** | керують **одним** торговим рахунком — підключення, читання, торгівля, streaming | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ варіанти MT4) |
| **SDK копіювальника** | дзеркалять угоди **між** рахунками (ведучий → послідовники) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 — це SDK терміналу.** Коли ви хочете *реплікувати* те, що відбувається на одному рахунку, на інші, зверніться до SDK **копіювальника** — у Python це **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Як пов'язані PyMT5 та PyCopier

|  | **PyMT5** (цей SDK) | **PyCopier** |
| --- | --- | --- |
| Область | один рахунок | **пара** ведучий → послідовник |
| Робить | `quick_connect`, котирування, `buy_market_with_sltp`, stream'и | `start` · `list` · `pause` · `remove` копіювальника |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Мислить у | тиках, позиціях, ордерах | розрахунку обсягу за ризиком, pause/resume, логах копіювання |
| Стиль | **async** (`await`) | **async** (`await`) |

**В одному реченні:** PyMT5 — це там, де угоди *створюються та спостерігаються* на рахунку; PyCopier — це те, як вони *розподіляються* між послідовниками.

Обидва нативно працюють на `asyncio`, тож вони вбудовуються в той самий event loop — ви можете керувати ведучим рахунком через PyMT5 та відкрити копіювальник через PyCopier з того самого `async def main()`.

---

## Як копіювальник з'єднує рахунки

Копіювальник реєструє **два** рахунки — `master` та `slave` — кожен з яких описується через `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Поле | Значення |
| ----- | ------- |
| `type` | маршрут рахунку — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), а також варіанти `*_MTAPI` / `*_MRPC`. Розгортання має вмикати цей маршрут. |
| `user` | логін (int) |
| `password` | пароль рахунку |
| `server` | сервер / кластер брокера |
| `id` | id підключеного терміналу/сесії — **обов'язковий лише для `CT` / `TL`**; для MT5 залиште його порожнім, і копіювальник з'єднається за обліковими даними. Якщо все ж передаєте його, збережіть точний формат. |

> У PyCopier **немає помічника-мосту для GUID** (на відміну від деяких споріднених SDK). Для MT4/MT5 копіювальник сам з'єднує ведучий та ведений рахунки з `user` / `password` / `server` — ви **не** передаєте йому хендл сесії PyMT5.

---

## Встановлення PyCopier

PyCopier встановлюється **з вихідного коду** (без окремого завантаження runtime), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Потім:

```python
from pycopier import CopierService, StartRequest, Account
```

### Ключ власника (`user_key`)

Копіювальник автентифікується вашим **ключем API власника**, що передається як `user_key` (надсилається як заголовок gRPC-метаданих `apikey`):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` є необов'язковим і за замовчуванням дорівнює `user_key`.
- **`TRIAL` не приймається** копіювальником — йому потрібен справжній ключ власника (друкований ASCII, без пробілів). `CopierService.start` з ключем TRIAL/порожнім викидає `ValueError`, а не відповідь `ok=False`.

---

## Наскрізний приклад: запуск стратегії на ведучому, реплікація на послідовника

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # ключ власника — копіювальник НЕ приймає TRIAL

async def main():
    # 1 · Керуємо ВЕДУЧИМ рахунком через PyMT5 (SDK терміналу, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... створюємо/спостерігаємо угоди на ведучому як зазвичай, напр.:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Запускаємо копіювальник: ВЕДУЧИЙ -> ПОСЛІДОВНИК (PyCopier, на copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # або "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # десятковий STRING — lots або множник
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"не вдалося запустити копіювальник: {rep.error}")
    print(f"копіювальник #{rep.copier_id} запущено")

    # 3 · Керуємо ним
    await svc.pause(rep.copier_id, True)    # pause
    await svc.pause(rep.copier_id, False)   # resume (окремого resume() немає — pause(id, False))
    # await svc.remove(rep.copier_id)       # демонтувати
    await svc.close()

asyncio.run(main())
```

### Те саме з ланцюжковим білдером (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # або .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Основні операції копіювальника

Усі методи **async** і повертають прості об'єкти відповіді:

| Виклик | Повертає | Примітки |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | запускає копіювання ведучий → ведений; таймаут ~180 с |
| `await svc.list()` | `ListReply(ok, copiers, error)` | кожен `CopierSummary` має `id`, `type`/`user`/`server` ведучого/веденого, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` ставить на паузу, `paused=False` відновлює |
| `await svc.remove(copier_id)` | `SimpleReply` | видаляє копіювальник |
| `async for log in svc.stream_trade_logs(copier_id)` | stream `TradeLog` | події копіювання наживо |
| `await svc.close()` | — | закриває клієнтський канал |

### Розрахунок обсягу за ризиком (`risk_type`)

| `risk_type` | що означає `risk_value` |
| ----------- | ------------------ |
| `LotMultiplier` (за замовчуванням) | помножити lot ведучого на цей коефіцієнт |
| `FixedLot` | завжди відкривати цю кількість lots на послідовнику |
| `FixedBalanceMultiplier` | масштабувати за співвідношенням балансів (встановіть `fixed_master_balance` як знаменник) |

(Існують ще дві політики розрахунку обсягу, але тут вони не задокументовані.)

---

## Підводні камені

- **`start` / `list` / `pause` / `remove` перетворюють помилки gRPC на відповіді `ok=False`**; помилки *конфігурації* (неправильний/порожній/TRIAL ключ) натомість викидають винятки — обробляйте обидва випадки.
- **Знищення клієнта не зупиняє копіювальник на боці сервера.** Викличте `remove()`, щоб справді його демонтувати; `close()` лише закриває ваш локальний канал.
- **Білінг може заблокувати відновлення** — `pause(id, False)` може повернутися з `ok=False` та `pause_reason`.
- Wrapper надає **основні** маршрути (`start` / `list` / `pause` / `remove` + stream логів угод), а не кожен REST-маршрут, який має сервіс.

---

### Дивіться також

- **[PyCopier на GitHub](https://github.com/MetaRPC/PyCopier)** — вихідний код, приклади (`examples/list.py`, `examples/sizing_preview.py`) та довідник.
- [Початок роботи](./GETTING_STARTED.md) · [Ваш перший проєкт](./Your_First_Project.md) — сторона PyMT5 (SDK терміналу).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — ваш ключ власника та сирі proto-файли.
