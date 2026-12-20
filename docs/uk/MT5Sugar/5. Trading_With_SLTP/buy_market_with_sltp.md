# Відкриття позиції BUY зі SL/TP (`buy_market_with_sltp`)

> **Метод Sugar:** відкриває позицію BUY за ринком зі Stop Loss і Take Profit одним викликом.

**Інформація про API:**

* **Метод:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Повертає:** номер тикета позиції (`int`)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def buy_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Вхідні параметри

| Параметр | Тип | Обов'язковий | Значення за замовчуванням | Опис |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ні | `None` | Торговий символ (якщо не вказано, використовується символ за замовчуванням) |
| `volume` | `float` | Ні | `0.01` | Обсяг позиції в lots |
| `sl` | `Optional[float]` | Ні | `None` | Ціна Stop Loss (абсолютна ціна) |
| `tp` | `Optional[float]` | Ні | `None` | Ціна Take Profit (абсолютна ціна) |
| `sl_pips` | `Optional[float]` | Ні | `None` | Stop Loss у pips (альтернатива sl) |
| `tp_pips` | `Optional[float]` | Ні | `None` | Take Profit у pips (альтернатива tp) |
| `comment` | `str` | Ні | `""` | Коментар до ордера (видимий у терміналі) |
| `magic` | `int` | Ні | `0` | Magic number для ідентифікації ордера |

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `int` | Номер тикета позиції (унікальний ідентифікатор) |

**Викликає винятки:**

- `ValueError`, якщо символ не вказано і немає символу за замовчуванням
- `RuntimeError`, якщо виконання ордера не вдалося (`returned_code != 10009`)

---

## 🏛️ Основне

**Що робить:**

- Відкриває позицію BUY за поточною ціною ASK
- Встановлює Stop Loss і Take Profit автоматично
- Підтримує як абсолютні ціни, так і нотацію в pips
- Обчислює SL/TP з pips, використовуючи значення point символу

**Ключова поведінка:**

- BUY: SL нижче входу, TP вище входу
- Можна використати абсолютні ціни (sl, tp) АБО pips (sl_pips, tp_pips)
- Обчислення pips: `price ± (pips × point × 10)`
- Отримує інформацію про символ, якщо використовуються pips
- Slippage за замовчуванням: 10 points

---

## ⚡ Під капотом

```
MT5Sugar.buy_market_with_sltp()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Ланцюжок викликів:**

1. Sugar отримує поточний tick (ціну ASK)
2. Якщо вказано sl_pips або tp_pips, отримує інформацію про символ для значення point
3. Обчислює ціни SL/TP: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Будує OrderSendRequest з полями stop_loss і take_profit
5. Надсилає ордер через Service → Account → gRPC
6. У разі успіху повертає номер тикета

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Коли використовувати

**Використовуйте `buy_market_with_sltp()`, коли:**

- Потрібне керування ризиком від входу (SL/TP обов'язкові)
- Хочете задати SL/TP у pips (простіше, ніж обчислювати ціни)
- Реалізуєте автоматизовані стратегії з фіксованим співвідношенням ризик/прибуток
- Потрібно негайно відкрити позицію із захистом

**Не використовуйте, коли:**

- Хочете додати SL/TP пізніше (використовуйте `buy_market()`, потім `modify_position_sltp()`)
- Потрібна складна логіка зміни ордера
- SL/TP спочатку не потрібні

---

## 🔗 Приклади

### Приклад 1: використання pips (рекомендовано)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо BUY зі SL 50 pips і TP 100 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss на 50 pips нижче входу
        tp_pips=100,  # Take Profit на 100 pips вище входу
        comment="1:2 risk/reward"
    )

    print(f"Позицію BUY відкрито: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Вивід:
# Позицію BUY відкрито: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Приклад 2: використання абсолютних цін

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Отримуємо поточну ціну
    ask = await sugar.get_ask()  # 1.0850

    # Відкриваємо BUY з конкретними цінами SL/TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss на 1.0800
        tp=1.0950,  # Take Profit на 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY на {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Приклад 3: стратегія керування ризиком

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Фіксований ризик: 1% балансу рахунку
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # ризик 1%

    # Обчислюємо обсяг на основі SL у 50 pips
    # Для EURUSD: 1 pip = $1 на 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Спрощено

    # Відкриваємо зі співвідношенням ризик/прибуток 1:2
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x прибуток
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Позиція: #{ticket}")
    print(f"Ризик: ${risk_amount:.2f} (1% від ${balance})")
    print(f"Обсяг: {volume:.2f} lots")
```

---

## Типові помилки

**Помилка 1: змішування pips і цін**
```python
# ERROR: Don't mix sl/tp with sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Абсолютна ціна
    tp_pips=100     # Pips
)
# Обидва будуть використані, tp_pips перезаписує tp
```

**Рішення:** використовуйте або абсолютні ціни, АБО pips, не обидва
```python
# Варіант 1: усе в pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Варіант 2: усе абсолютне
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Помилка 2: неправильний напрямок SL/TP для BUY**
```python
# ERROR: SL above entry, TP below entry (backwards!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # НЕПРАВИЛЬНО: SL вище входу
    tp=1.0800   # НЕПРАВИЛЬНО: TP нижче входу
)
# Ордер, найімовірніше, не вдасться або спрацює негайно
```

**Рішення:** пам'ятайте BUY: SL нижче, TP вище
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Правильно: SL нижче входу (50 pips)
    tp=1.0950   # Правильно: TP вище входу (100 pips)
)
```

**Помилка 3: SL/TP занадто близько до входу**
```python
# ERROR: Broker minimum stop level not respected
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Занадто близько (мінімум брокера — 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Рішення:** перевіряйте мінімальний рівень stop у брокера
```python
# Використовуйте прийнятні відстані SL/TP
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Вище мінімуму брокера
    tp_pips=40
)
```

---

## Корисні поради

**Порада 1: швидке співвідношення ризик/прибуток 1:2**
```python
# Встановлюємо TP як 2x SL для 1:2 R/R
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Порада 2: використовуйте pips для сталого ризику на різних символах**
```python
# Однакові значення pips працюють для різних символів
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"Позиція {symbol}: #{ticket}")
```

**Порада 3: обчислюйте фактичну суму ризику**
```python
# Перевіряємо фактичний доларовий ризик перед торгівлею
sl_pips = 50
volume = 0.1

# Для EURUSD: 1 pip ≈ $1 на 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Ризик: ${risk_dollars} для {volume} lots зі SL {sl_pips} pip")

if risk_dollars <= 100:  # Перевірка максимального ризику
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Дивіться також

- [sell_market_with_sltp](sell_market_with_sltp.md) - відкрити SELL зі SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT зі SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - відкрити BUY без SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - змінити SL/TP після відкриття
