# Kunin ang Equity ng Account (`get_equity`)

> **Metodong Sugar:** Nagbabalik ang kasalukuyang equity (saldo + floating P/L) sa isang linya.

**Impormasyon ng API:**

* **Metode:** `sugar.get_equity()`
* **Ibinabalik:** Kasalukuyang equity bilang `float`
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_equity(self) -> float
```

---

## ℹ️ Input / Output

| Input | Uri | Paglalarawan |
|-------|------|-------------|
| *Wala* | - | Walang kinakailangang parameter |

| Output | Uri | Paglalarawan |
|--------|------|-------------|
| `equity` | `float` | Kasalukuyang equity (saldo + floating profit) |

---

## 🏛️ Mahahalaga

* **Ano ito:** Kasalukuyang halaga ng account kasama ang floating P/L mula sa bukas na posisyon.
* **Bakit kailangan:** Real-time na halaga, margin level, risk management.
* **Formula:** Equity = Saldo + Floating Profit − Floating Loss

---

## ⚡ Sa Likod ng mga Kulisa

```
MT5Sugar.get_equity()
    ↓ tumatawag sa
MT5Service.get_account_summary()
    ↓ tumatawag sa
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Ano ang nangyayari:**

1. **Sugar layer:** Kinukuha ang field na equity
2. **Service layer:** `AccountSummary` dataclass
3. **Account layer:** gRPC sa terminal
4. **Resulta:** Saldo + P/L ng lahat ng bukas na posisyon

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Kailan Gamitin

**Risk management** — margin level at available na pondo

**Monitoring ng posisyon** — real-time na halaga ng account

**Iwasan ang stop-out** — bantayan ang equity para hindi margin call

**Performance tracking** — kabuuang halaga kasama ang bukas na trade

**Bago mag-trade** — sapat ba ang equity para sa bagong posisyon

---

## 🔗 Mga Halimbawa

### 1) Pangunahing gamit

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# Output: Equity: $10250.50
```

---

### 2) Ihambing ang saldo at equity

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Saldo:         ${balance:.2f}")
print(f"Equity:        ${equity:.2f}")
print(f"Floating P/L:  ${floating_pl:+.2f}")

# Output:
# Saldo:         $10000.00
# Equity:        $10250.50
# Floating P/L:  +$250.50
```

---

### 3) Bantayan ang margin level

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:        ${equity:.2f}")
    print(f"Margin:        ${margin:.2f}")
    print(f"Margin level:  {margin_level:.2f}%")

    if margin_level < 100:
        print("BABALA: Mababa ang margin level!")
```

---

## Kaugnay na Method

**Mga method sa halaga ng account:**

* `get_balance()` - Saldo nang walang bukas na posisyon
* `get_floating_profit()` - Floating P/L lang
* `get_margin()` - Ginamit na margin
* `get_margin_level()` - Porsyento ng margin level
* `get_account_info()` - Lahat sa isang tawag

**Mahalagang pagkakaiba:**
```python
# Saldo: simula mo + mga naisarang trade
balance = await sugar.get_balance()

# Equity: saldo + floating P/L (totoong lagay)
equity = await sugar.get_equity()

# Ang agwat ay floating P/L ng bukas na posisyon
floating = equity - balance
```

---

## Karaniwang Bitag

### 1) Saldo ang ginagamit sa margin check

```python
# MALI — hindi sinasalamin ng saldo ang bukas na posisyon
balance = await sugar.get_balance()
if balance < 1000:
    print("Kaunti ang pondo")  # Maaaring mali!

# TAMA — equity ang tunay na halaga
equity = await sugar.get_equity()
if equity < 1000:
    print("Kaunti ang pondo")  # Tumpak
```

### 2) Hindi isinasaalang-alang ang floating loss

```python
# MALI — saldo lang
balance = await sugar.get_balance()
print(f"Mayroon akong ${balance:.2f}")  # Nakakalinlang kapag lugi ang posisyon

# TAMA — equity para sa realidad
equity = await sugar.get_equity()
print(f"Tunay na halaga: ${equity:.2f}")
```

---

## Mga Tip

1. **Equity ang realidad** — laging equity para sa kasalukuyang halaga

2. **Formula ng margin level** — (Equity / Margin) × 100

3. **Stop-out** — isinasara ng broker ang posisyon kapag bumaba ang margin level (karaniwang 20–50%)

4. **Gamitin ang `get_account_info()`** — equity, balance, margin sabay

5. **Subaybayan ang equity** — sukatin ang performance sa paglipas ng panahon

---

## 📚 Tingnan Rin

- [get_balance](get_balance.md) - Kunin ang kasalukuyang saldo
- [get_floating_profit](get_floating_profit.md) - Kunin ang floating profit/loss
- [get_margin_level](get_margin_level.md) - Kunin ang porsyento ng margin level