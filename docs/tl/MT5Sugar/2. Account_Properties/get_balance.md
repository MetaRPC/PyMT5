# Kunin ang Saldo ng Account (`get_balance`)

> **Metodong Sugar:** Nagbabalik ang kasalukuyang saldo ng account sa isang linya.

**Impormasyon ng API:**

* **Metode:** `sugar.get_balance()`
* **Ibinabalik:** Kasalukuyang saldo bilang `float`
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_balance(self) -> float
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

* **Ano ito:** Saldo ng account mo — pera bago isama ang bukas na posisyon.
* **Bakit kailangan:** Tingnan ang available na pondo, kalkulahin ang risk, i-validate bago mag-trade.
* **Sanity check:** Saldo <= Equity (kasama ng equity ang floating P/L).

---

## ⚡ Sa Likod ng mga Kulisa

Ipinapakita ng method na ito ang three-layer architecture sa praktis:

```
MT5Sugar.get_balance()
    ↓ tumatawag sa
MT5Service.get_account_summary()
    ↓ tumatawag sa
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Ano ang nangyayari:**

1. **Sugar layer:** Simpleng async method, walang parameter
2. **Service layer:** `account_summary()`, kinuha ang field na `balance` mula sa `AccountSummary`
3. **Account layer:** gRPC sa MT5 terminal, `Data` protobuf object
4. **Resulta:** Malinis na `float`

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Kailan Gamitin

**Bago mag-trade** — sapat ba ang pondo

**Risk calculation** — laki ng posisyon batay sa saldo

**Monitoring** — subaybayan ang halaga ng account

**Reporting** — ulat ng account

**Validation** — sapat na ba para mag-trade

---

## 🔗 Mga Halimbawa

### 1) Pangunahing gamit

```python
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
# Output: Saldo: $10000.00
```

---

### 2) Suriin bago mag-trade

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Kulang ang saldo para mag-trade")
    return

print("Sapat ang saldo — magpapatuloy sa trade")
```

---

### 3) Kalkulahin ang halaga ng risk

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Saldo:        ${balance:.2f}")
print(f"Risk (2%):    ${risk_amount:.2f}")

# Mas mainam: gamitin ang calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Lot size:     {lot_size:.2f}")
```

---

## Kaugnay na Method

**Iba pang method sa saldo:**

* `get_equity()` - Saldo + floating P/L
* `get_margin()` - Ginamit na margin
* `get_free_margin()` - Margin na puwedeng gamitin sa trading
* `get_floating_profit()` - Kasalukuyang floating P/L
* `get_account_info()` - Lahat ng data sa isang tawag

**Inirerekomendang pattern:**

```python
# Sa halip na hiwalay na get_balance, get_equity, atbp.:
account_info = await sugar.get_account_info()
# Mayroon ka na: balance, equity, margin, free_margin, profit, atbp.
```

---

## Karaniwang Bitag

### 1) Pakakamaluan ang Balance at Equity

```python
# MALI — Balance kapag kailangan mo Equity
balance = await sugar.get_balance()  # Walang bukas na posisyon!

# TAMA — equity para sa kabuuang halaga
equity = await sugar.get_equity()  # Kasama ang floating P/L
```

### 2) Walang `await`

```python
# MALI — nakalimutan ang await
balance = sugar.get_balance()  # Coroutine, hindi float!

# TAMA
balance = await sugar.get_balance()
```

---

## Mga Tip

1. **Gamitin ang `get_account_info()`** — mas epektibo kaysa maraming method

2. **Saldo para sa risk sizing** — saldo (hindi equity) para sa position size

3. **Suriin bago mag-trade** — laging i-verify na sapat ang saldo

4. **Subaybayan ang pagbabago** — para sukatin ang performance

5. **Equity ang realidad** — historical ang saldo, real-time ang equity

---

## 📚 Tingnan Rin

- [get_equity](get_equity.md) - Kunin ang equity (saldo + floating P/L)
- [get_account_info](get_account_info.md) - Lahat ng data ng account sa isang tawag