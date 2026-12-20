# Отримання spread (`get_spread`)

> **Метод Sugar:** повертає поточний spread (ASK - BID) в одиницях ціни.

**Інформація про API:**

* **Метод:** `sugar.get_spread(symbol)`
* **Повертає:** spread як `float` (в одиницях ціни, не в pips)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Вхід / Вихід

| Вхід | Тип | Опис |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Торговий символ (напр. "EURUSD"). Використовує default_symbol, якщо None |

| Вихід | Тип | Опис |
|--------|------|-------------|
| `spread` | `float` | Поточний spread (ASK - BID) в одиницях ціни |

---

## 🏛️ Основне

* **Що це:** Spread = ASK - BID, комісія брокера за угоду.
* **Навіщо потрібен:** оцінити торгові витрати, обирати час із низьким spread.
* **Формула:** Spread (pips) = (ASK - BID) × 10000 (для EURUSD)

---

## ⚡ Під капотом

```
MT5Sugar.get_spread(symbol)
    ↓ викликає
MT5Service.get_symbol_tick(symbol)
    ↓ викликає
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Термінал MT5
```

**Обчислення:** шар Sugar обчислює `tick.ask - tick.bid`

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Коли використовувати

**Аналіз витрат** — зрозуміти торгові комісії

**Вибір часу угод** — обирати періоди з низьким spread

**Порівняння брокерів** — порівняти витрати на виконання

**Scalping** — критично для короткострокових стратегій

**Обчислення ризику** — врахувати spread у P/L

---

## 🔗 Приклади використання

### 1) Перевірити поточний spread

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Перетворити на pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Вивід: Spread (pips): 1.2
```

---

### 2) Зачекати на низький spread перед торгівлею

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Гарний spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread надто високий: {spread_pips:.1f} pips - очікування")
```

---

### 3) Обчислити ціну беззбитковості

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Після купівлі за ASK ціна має зрости на spread, щоб вийти в нуль
breakeven = ask + spread

print(f"Вхід (ASK):   {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"Беззбитковість: {breakeven:.5f}")
print(f"Треба зрушити: {spread * 10000:.1f} pips до прибутку")
```

---

## Пов'язані методи

**Методи цін:**

* `get_bid()` — ціна BID
* `get_ask()` — ціна ASK
* `get_price_info()` — повні дані про ціну, включно зі spread
* `get_symbol_info()` — параметри символу, включно з типовим spread

**Ручне обчислення:**

```python
# Метод повертає це автоматично:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Або використайте get_spread() напряму:
spread = await sugar.get_spread("EURUSD")
```

---

## Поширені помилки

### 1) Плутати одиниці ціни з pips

```python
# НЕПРАВИЛЬНО - spread у одиницях ціни, а не pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Неправильно! Показує 0.00012, а не 1.2

# ПРАВИЛЬНО - перетворіть на pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) Не враховувати spread в обчисленнях прибутку

```python
# НЕПРАВИЛЬНО - ігнорування spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Не враховує spread!

# ПРАВИЛЬНО - spread вже враховано
# Коли ви купуєте за ASK і продаєте за BID, spread — це автоматична вартість
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Включає вартість spread
```

---

## Поради

1. **Змінюється з часом** — spread зростає під час низької ліквідності (новини, відкриття/закриття ринку)

2. **Менше — краще** — типовий spread EURUSD: 0.5-2 pips

3. **Прихована вартість** — spread сплачується на кожній угоді, і на вході, і на виході

4. **Вбивця scalping** — високий spread робить короткострокову торгівлю збитковою

5. **Використовуйте get_price_info()** — отримати BID, ASK і spread в одному виклику

---

## 📚 Див. також

- [get_bid](get_bid.md) — отримати ціну BID
- [get_ask](get_ask.md) — отримати ціну ASK
- [get_price_info](get_price_info.md) — отримати BID, ASK і spread разом
