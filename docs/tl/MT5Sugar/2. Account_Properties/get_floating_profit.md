# Kunin ang Floating Profit (`get_floating_profit`)

> **Metodong Sugar:** Nagbabalik ang kabuuang hindi pa na-realize na P/L mula sa lahat ng bukas na posisyon.

**Impormasyon ng API:**

* **Metode:** `sugar.get_floating_profit()`
* **Ibinabalik:** Floating profit/loss bilang `float`
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Input / Output

| Input | Uri | Paglalarawan |
|-------|------|-------------|
| *Wala* | - | Walang kinakailangang parameter |

| Output | Uri | Paglalarawan |
|--------|------|-------------|
| `profit` | `float` | Kabuuang floating profit (positibo) o loss (negatibo) |

---

## 🏛️ Mahahalaga

* **Ano ito:** Kabuuan ng floating profit/loss mula sa lahat ng bukas na posisyon.
* **Bakit kailangan:** Subaybayan ang performance nang real-time nang hindi isinasara ang posisyon.
* **Formula:** Floating P/L = Equity − Saldo

---

## ⚡ Sa Likod ng mga Kulisa

```
MT5Sugar.get_floating_profit()
    ↓ tumatawag sa
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ tumatawag sa
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**Ano ang nangyayari:**

1. **Sugar layer:** `ACCOUNT_PROFIT` constant sa service
2. **Service layer:** Humihingi ng profit property sa account
3. **Account layer:** gRPC sa terminal
4. **Resulta:** Kabuuang P/L ng bukas na posisyon, na-update sa bawat tick

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kailan Gamitin

**Performance tracking** — bantayan ang kita nang hindi muna magsara

**Risk management** — lumampas na ba sa limit ang lugi

**Take profit** — kailan isara ang kumikitang posisyon

**Stop loss monitoring** — tanggap pa ba ang lugi

**Dashboard** — real-time na P/L ng account

---

## 🔗 Mga Halimbawa

### 1) Batayang floating P/L check

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Kita: +${profit:.2f}")
else:
    print(f"Lugi: ${profit:.2f}")

# Output: Kita: +$125.50
```

---

### 2) Subaybayan laban sa saldo

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Dapat tumugma: equity ≈ balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Panimulang saldo: ${balance:.2f}")
print(f"Floating P/L:     ${floating_pl:+.2f}")
print(f"Kasalukuyang equity: ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Kita:             {profit_percent:+.2f}%")
```

---

### 3) Risk — isara kung lumampas sa loss limit

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Saldo:        ${balance:.2f}")
print(f"Floating P/L: ${floating_pl:+.2f}")
print(f"Max loss:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Lumampas sa loss limit — isasara ang lahat ng posisyon")
    await sugar.close_all_positions()
```

---

## Kaugnay na Method

**Mga method sa P/L:**

* `get_balance()` - Panimulang modal + naisarang trade
* `get_equity()` - Saldo + floating P/L
* `get_total_profit()` - Alias ng `get_floating_profit()`
* `get_profit_by_symbol()` - P/L para sa isang symbol
* `get_profit()` - Historical profit sa isang panahon

**Relasyon ng P/L:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Dapat magkatugma:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Karaniwang Bitag

### 1) Floating vs realized profit

```python
# MALI — floating HINDI pa realized
floating_pl = await sugar.get_floating_profit()
print(f"Kumita ako ng ${floating_pl:.2f}")  # Hindi pa!

# TAMA — realized lang kapag nagsara na
balance_before = await sugar.get_balance()
# ... isara ang posisyon ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Realized profit: ${realized_profit:.2f}")
```

### 2) Hindi hinahandle ang negatibong value

```python
# MALI — akala laging positibo
profit = await sugar.get_floating_profit()
print(f"Profit: ${profit:.2f}")  # Nakakalito kapag negatibo!

# TAMA — malinaw ang sign
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Kita: +${profit:.2f}")
else:
    print(f"Lugi: ${profit:.2f}")
```

---

## Mga Tip

1. **Real-time update** — nagbabago ang floating P/L sa bawat price tick

2. **Hindi realized hanggang magsara** — maaaring mawala bago isara

3. **Para sa monitoring** — subaybayan pero huwag umasa nang sobra sa desisyon

4. **Formula ng equity** — Equity = Saldo + Floating P/L (palagi)

5. **Per symbol** — gamitin ang `get_profit_by_symbol()` para sa isang instrumento

---

## 📚 Tingnan Rin

- [get_equity](get_equity.md) - Kunin ang equity (saldo + floating P/L)
- [get_balance](get_balance.md) - Kunin ang kasalukuyang saldo
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - Kita para sa isang symbol