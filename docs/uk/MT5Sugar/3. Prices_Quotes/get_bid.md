# Отримання ціни BID (`get_bid`)

> **Метод Sugar:** повертає поточну ціну BID для символу.

**Інформація про API:**

* **Метод:** `sugar.get_bid(symbol)`
* **Повертає:** ціну BID як `float`
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Вхід / Вихід

| Вхід | Тип | Опис |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Торговий символ (напр. "EURUSD"). Використовує default_symbol, якщо None |

| Вихід | Тип | Опис |
|--------|------|-------------|
| `bid` | `float` | Поточна ціна BID |

---

## 🏛️ Основне

* **Що це:** ціна BID — ціна, за якою ви можете ПРОДАТИ (закрити довгу / відкрити коротку).
* **Навіщо потрібен:** перевіряти поточну ринкову ціну, обчислювати точки входу/виходу.
* **Пам'ятайте:** BID < ASK завжди (spread = ASK - BID)

---

## ⚡ Під капотом

```
MT5Sugar.get_bid(symbol)
    ↓ викликає
MT5Service.get_symbol_tick(symbol)
    ↓ викликає
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Термінал MT5
```

**Що відбувається:**

1. **Шар Sugar:** валідує символ, витягує поле bid із tick
2. **Шар Service:** повертає dataclass SymbolTick
3. **Шар Account:** gRPC-виклик, щоб отримати останній tick
4. **Результат:** поточна ціна BID

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Коли використовувати

**Закриття довгих позицій** — продаж за ціною BID

**Відкриття коротких позицій** — ціна входу для коротких

**Моніторинг ціни** — відстежувати поточну ринкову ціну

**Обчислення spread** — порівняти BID проти ASK

**Валідація ордера** — перевірити, чи ціна сприятлива

---

## 🔗 Приклади використання

### 1) Отримати поточну ціну BID

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Вивід: EURUSD BID: 1.08530
```

---

### 2) Перевірити, чи ціна сприятлива, перед закриттям довгої

```python
# У вас є довга позиція на 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Ціль досягнута! Прибуток: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Очікування... Поточний прибуток: {profit_pips:.1f} pips")
```

---

### 3) Обчислити spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Перетворити на pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Пов'язані методи

**Методи цін:**

* `get_ask()` — ціна ASK (ціна купівлі)
* `get_spread()` — spread у points
* `get_price_info()` — повні дані про ціну (BID, ASK, spread, час)
* `wait_for_price()` — зачекати на оновлення ціни

**BID проти ASK:**

```python
# BID = ціна, за якою ви ПРОДАЄТЕ (закрити довгу, відкрити коротку)
bid = await sugar.get_bid("EURUSD")

# ASK = ціна, за якою ви КУПУЄТЕ (відкрити довгу, закрити коротку)
ask = await sugar.get_ask("EURUSD")

# Spread = комісія брокера
spread = ask - bid
```

---

## Поширені помилки

### 1) Використання BID, коли потрібен ASK

```python
# НЕПРАВИЛЬНО - використання BID для відкриття довгої позиції
bid = await sugar.get_bid("EURUSD")
# Довгі позиції відкриваються за ASK, а не BID!

# ПРАВИЛЬНО - використовуйте ASK для відкриття довгих
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Не вказати символ

```python
# НЕПРАВИЛЬНО - default символ не встановлено
sugar = MT5Sugar(service)  # Без default_symbol
bid = await sugar.get_bid()  # ValueError!

# ПРАВИЛЬНО - вкажіть символ або встановіть default
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Працює
# АБО
bid = await sugar.get_bid("EURUSD")  # Завжди працює
```

---

## Поради

1. **BID для закриття довгих** — ви продаєте за ціною BID

2. **BID для відкриття коротких** — вхід у коротку за BID

3. **Завжди нижче за ASK** — BID + spread = ASK

4. **Використовуйте get_price_info()** — отримати BID, ASK, spread одразу

5. **Оновлюється в реальному часі** — ціна змінюється з кожним tick

---

## 📚 Див. також

- [get_ask](get_ask.md) — отримати ціну ASK
- [get_spread](get_spread.md) — отримати spread bid-ask
- [get_price_info](get_price_info.md) — отримати BID, ASK і spread разом
