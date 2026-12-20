# Отримання ціни ASK (`get_ask`)

> **Метод Sugar:** повертає поточну ціну ASK для символу.

**Інформація про API:**

* **Метод:** `sugar.get_ask(symbol)`
* **Повертає:** ціну ASK як `float`
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Вхід / Вихід

| Вхід | Тип | Опис |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Торговий символ (напр. "EURUSD"). Використовує default_symbol, якщо None |

| Вихід | Тип | Опис |
|--------|------|-------------|
| `ask` | `float` | Поточна ціна ASK |

---

## 🏛️ Основне

* **Що це:** ціна ASK — ціна, за якою ви можете КУПИТИ (відкрити довгу / закрити коротку).
* **Навіщо потрібен:** відкривати довгі позиції, закривати короткі позиції, перевіряти ціну виконання.
* **Пам'ятайте:** ASK > BID завжди (ви платите spread)

---

## ⚡ Під капотом

```
MT5Sugar.get_ask(symbol)
    ↓ викликає
MT5Service.get_symbol_tick(symbol)
    ↓ викликає
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Термінал MT5
```

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Коли використовувати

**Відкриття довгих позицій** — купівля за ціною ASK

**Закриття коротких позицій** — ціна виходу для коротких

**Обчислення вартості входу** — ASK + spread

**Моніторинг spread** — ASK - BID

**Валідація ордера** — перевірити сприятливу ціну

---

## 🔗 Приклади використання

### 1) Відкриття довгої позиції за поточним ASK

```python
ask = await sugar.get_ask("EURUSD")
print(f"Відкриття довгої за ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Позиція відкривається за ціною ASK
```

---

### 2) Обчислення повної вартості входу зі spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Вартість: ASK + spread = {ask:.5f}")
```

---

### 3) Очікування сприятливої ціни ASK

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Гарна ціна! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Пов'язані методи

**Методи цін:**

* `get_bid()` — ціна BID (ціна продажу)
* `get_spread()` — spread у points
* `get_price_info()` — повні дані про ціну
* `wait_for_price()` — зачекати на оновлення ціни

**Співвідношення цін:**
```python
# ASK = ціна, за якою ви КУПУЄТЕ
ask = await sugar.get_ask("EURUSD")

# BID = ціна, за якою ви ПРОДАЄТЕ
bid = await sugar.get_bid("EURUSD")

# Завжди істинно:
assert ask > bid
```

---

## Поширені помилки

### 1) Використання ASK, коли потрібен BID

```python
# НЕПРАВИЛЬНО - використання ASK для закриття довгої
ask = await sugar.get_ask("EURUSD")
# Довгі позиції закриваються за BID, а не ASK!

# ПРАВИЛЬНО - закривайте довгі за BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Забути про вартість spread

```python
# НЕПРАВИЛЬНО - не враховувати spread
ask = await sugar.get_ask("EURUSD")
# Щоб вийти в нуль, ціна має зрушити на величину spread!

# ПРАВИЛЬНО - врахуйте spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Потрібно {spread_pips:.1f} pips лише щоб вийти в нуль")
```

---

## Поради

1. **ASK для відкриття довгих** — ви купуєте за ціною ASK

2. **ASK для закриття коротких** — вихід із короткої за ASK

3. **Завжди вище за BID** — ASK = BID + spread

4. **Spread — це ваша вартість** — треба подолати spread, щоб отримати прибуток

5. **Використовуйте get_price_info()** — отримати BID і ASK разом

---

## 📚 Див. також

- [get_bid](get_bid.md) — отримати ціну BID
- [get_spread](get_spread.md) — отримати spread bid-ask
- [get_price_info](get_price_info.md) — отримати BID, ASK і spread разом
