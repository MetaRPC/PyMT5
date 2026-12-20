# Відкриття позиції SELL зі SL/TP (`sell_market_with_sltp`)

> **Метод Sugar:** відкриває позицію SELL за ринком зі Stop Loss і Take Profit одним викликом.

**Інформація про API:**

* **Метод:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Повертає:** номер тикета позиції (`int`)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def sell_market_with_sltp(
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

- Відкриває позицію SELL за поточною ціною BID
- Встановлює Stop Loss і Take Profit автоматично
- Підтримує як абсолютні ціни, так і нотацію в pips
- Обчислює SL/TP з pips, використовуючи значення point символу

**Ключова поведінка:**

- SELL: SL вище входу, TP нижче входу
- Можна використати абсолютні ціни (sl, tp) АБО pips (sl_pips, tp_pips)
- Обчислення pips: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Отримує інформацію про символ, якщо використовуються pips
- Slippage за замовчуванням: 10 points

---

## ⚡ Під капотом

```
MT5Sugar.sell_market_with_sltp()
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

1. Sugar отримує поточний tick (ціну BID)
2. Якщо вказано sl_pips або tp_pips, отримує інформацію про символ для значення point
3. Обчислює ціни SL/TP: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Будує OrderSendRequest з полями stop_loss і take_profit
5. Надсилає ордер через Service → Account → gRPC
6. У разі успіху повертає номер тикета

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Коли використовувати

**Використовуйте `sell_market_with_sltp()`, коли:**

- Потрібне керування ризиком від входу (SL/TP обов'язкові)
- Хочете задати SL/TP у pips (простіше, ніж обчислювати ціни)
- Реалізуєте автоматизовані стратегії з фіксованим співвідношенням ризик/прибуток
- Очікуєте падіння ціни з визначеним ризиком

**Не використовуйте, коли:**

- Хочете додати SL/TP пізніше (використовуйте `sell_market()`, потім `modify_position_sltp()`)
- Потрібна складна логіка зміни ордера
- SL/TP спочатку не потрібні

---

## 🔗 Приклади

### Приклад 1: використання pips (рекомендовано)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Відкриваємо SELL зі SL 50 pips і TP 100 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss на 50 pips вище входу
        tp_pips=100,  # Take Profit на 100 pips нижче входу
        comment="1:2 risk/reward"
    )

    print(f"Позицію SELL відкрито: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Вивід:
# Позицію SELL відкрито: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Приклад 2: використання абсолютних цін

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Отримуємо поточну ціну
    bid = await sugar.get_bid()  # 1.0850

    # Відкриваємо SELL з конкретними цінами SL/TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss на 1.0900 (вище входу)
        tp=1.0750,  # Take Profit на 1.0750 (нижче входу)
        comment="Resistance/Support levels"
    )

    print(f"SELL на {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Приклад 3: стратегія низхідного тренду

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Перевіряємо, чи це низхідний тренд (спрощено)
    bid = await sugar.get_bid()

    # Відкриваємо SELL в очікуванні продовження
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Тісний stop
        tp_pips=120,  # 3x прибуток
        comment="Downtrend continuation"
    )

    print(f"Позиція SELL: #{ticket}")
    print(f"Ризик/прибуток: 1:3")

    # Відстежуємо позицію
    floating_profit = await sugar.get_floating_profit()
    print(f"Поточний P&L: ${floating_profit:.2f}")
```

---

## Типові помилки

**Помилка 1: неправильний напрямок SL/TP для SELL**
```python
# ERROR: SL below entry, TP above entry (backwards!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # НЕПРАВИЛЬНО: SL нижче входу
    tp=1.0900   # НЕПРАВИЛЬНО: TP вище входу
)
# Ордер, найімовірніше, не вдасться або спрацює негайно
```

**Рішення:** пам'ятайте SELL: SL вище, TP нижче
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Правильно: SL вище входу (50 pips)
    tp=1.0750   # Правильно: TP нижче входу (100 pips)
)
```

**Помилка 2: плутанина логіки SL/TP для BUY і SELL**
```python
# BUY: SL below, TP above
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # на 50 pips НИЖЧЕ входу
    tp_pips=100  # на 100 pips ВИЩЕ входу
)

# SELL: SL above, TP below (навпаки!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # на 50 pips ВИЩЕ входу
    tp_pips=100  # на 100 pips НИЖЧЕ входу
)
```

**Помилка 3: використання однакових абсолютних цін для кількох угод**
```python
# ERROR: Market moved, old SL/TP prices invalid
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# Через 1 годину ціна на 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Ще дійсний, але дуже далеко (100 pips!)
    tp=1.0750   # Уже досягнуто! Ордер не вдається
)
```

**Рішення:** використовуйте pips для сталої поведінки
```python
# Працює незалежно від поточної ціни
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Пізніше все одно працює правильно
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Корисні поради

**Порада 1: трейлінг SELL із покращенням входу**
```python
# Якщо ціна рухається вниз, чекаємо кращого входу
initial_bid = await sugar.get_bid()  # 1.0850

# Чекаємо 60 секунд
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Кращий вхід (ціна впала)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Порада 2: поєднуйте з рівнями опору**
```python
# Продаж на опорі зі SL вище опору
resistance = 1.0900
bid = await sugar.get_bid()

# Торгуємо лише поблизу опору
if abs(bid - resistance) < 0.0010:  # У межах 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL на 10 pips вище опору
        tp=resistance - 0.0100,  # TP на 100 pips нижче
        comment="Sell at resistance"
    )
```

**Порада 3: масштабуйте вхід кількома позиціями**
```python
# Відкриваємо кілька позицій SELL з різними рівнями TP
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # 50, 75, 100 pips TP

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"Відкрито {len(tickets)} масштабованих позицій")
```

---

## 📚 Дивіться також

- [buy_market_with_sltp](buy_market_with_sltp.md) - відкрити BUY зі SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT зі SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - відкрити SELL без SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - змінити SL/TP після відкриття
