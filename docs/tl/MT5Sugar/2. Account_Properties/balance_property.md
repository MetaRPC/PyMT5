# Property na `balance`

> **Async property:** Alternatibong syntax para sa `get_balance()`.

**Impormasyon ng API:**

* **Property:** `await sugar.balance`
* **Ibinabalik:** Kasalukuyang saldo bilang `float`
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Property

```python
@property
async def balance(self) -> float
```

---

## ℹ️ Input / Output

| Input | Uri | Paglalarawan |
|-------|------|-------------|
| *Wala* | - | Walang kinakailangang parameter |

| Output | Uri | Paglalarawan |
|--------|------|-------------|
| `balance` | `float` | Kasalukuyang saldo ng account |

---

## 🏛️ Mahahalaga

* **Ano ito:** Property syntax sa Python para kunin ang saldo.
* **Bakit gamitin:** Mas malinis at mas Pythonic kaysa `get_balance()`.
* **Pagkakaiba:** `await sugar.balance` vs `await sugar.get_balance()` — magkapareho.

---

## ⚡ Sa Likod ng mga Kulisa

```
await sugar.balance
    ↓ sa loob tumatawag sa
sugar.get_balance()
    ↓ tumatawag sa
MT5Service.get_account_summary()
    ↓ tumatawag sa
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**Ano ang nangyayari:**

1. **Property:** Pinapasa sa `get_balance()`
2. **Parehong chain:** Katulad ng direktang `get_balance()`

**Mga kaugnay na file:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Kailan Gamitin

**Mas malinis na syntax** — kung mas gusto ang property style

**Mabilis na access** — mas maikling code para sa saldo

**Pythonic** — natural na paraan sa Python

---

## 🔗 Mga Halimbawa

### 1) Property vs method

```python
# Property (mas malinis)
balance = await sugar.balance
print(f"Saldo: ${balance:.2f}")

# Method (tradisyonal)
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")

# MAGKAPAREHO
```

---

### 2) Sa loob ng expression

```python
# Mas malinis ang property
if await sugar.balance < 1000:
    print("Mababa ang saldo")

# vs method
if await sugar.get_balance() < 1000:
    print("Mababa ang saldo")
```

---

### 3) Maraming property nang sabay

```python
# Malinis gamit ang properties
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Saldo:  ${balance:.2f}")
print(f"Equity: ${equity:.2f}")
print(f"Kita:   ${profit:+.2f}")
```

---

## Kaugnay na Property

**Iba pang async properties:**

* `equity` - Kasalukuyang equity
* `margin` - Ginamit na margin
* `free_margin` - Free margin
* `margin_level` - Porsyento ng margin level
* `profit` - Floating profit/loss

**Katumbas na method:**

* `get_balance()` - Parehong resulta, ibang syntax
* `get_account_info()` - Lahat ng data ng account sa isang tawag

---

## Karaniwang Bitag

### 1) Nakalimutan ang `await`

```python
# MALI — walang await
balance = sugar.balance  # Coroutine ang ibabalik!

# TAMA — laging await sa property
balance = await sugar.balance
```

### 2) Subukang mag-assign

```python
# MALI — read-only ang property
sugar.balance = 10000  # Hindi pinapayagan!

# Property para sa BASAHIN lang
balance = await sugar.balance  # Tama
```

---

## Mga Tip

1. **Piliin ang istilo mo** — property o method — pareho lang

2. **Async pa rin** — kailangan ng `await` tulad ng method

3. **Read-only** — hindi maaaring mag-set ng value

4. **Suporta ng IDE** — lumalabas sa autocomplete

5. **Maraming value** — mas epektibo ang `get_account_info()`

---

## 📚 Tingnan Rin

- [get_balance](get_balance.md) - Access sa saldo na parang method
- [get_equity](get_equity.md) - Kunin ang equity (saldo + floating P/L)