# Kunin ang Ginamit na Margin (`get_margin`)

> **Metodong Sugar:** Nagbabalik ang kasalukuyang ginamit na margin (nakalock na pondo) sa isang linya.

**Impormasyon ng API:**

* **Metode:** `sugar.get_margin()`
* **Ibinabalik:** Ginamit na margin bilang `float`
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_margin(self) -> float
```

---

## ℹ️ Input / Output

| Input | Uri | Paglalarawan |
|-------|------|-------------|
| *Wala* | - | Walang kinakailangang parameter |

| Output | Uri | Paglalarawan |
|--------|------|-------------|
| `margin` | `float` | Kasalukuyang ginamit na margin |

---

## 🏛️ Mahahalaga

* **Ano ito:** Halaga ng margin na naka-lock ng lahat ng bukas mong posisyon.
* **Bakit kailangan:** Tingnan ang available margin bago magbukas ng bagong trade, kalkulahin ang margin level.
* **Formula:** Kabuuang margin na kailangan para panatilihin ang kasalukuyang bukas na posisyon.

---

## ⚡ Sa Likod ng mga Kulisa

```
MT5Sugar.get_margin()
    ↓ tumatawag sa
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ tumatawag sa
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**Ano ang nangyayari:**

1. **Sugar layer:** `ACCOUNT_MARGIN` constant
2. **Service layer:** Property ID para sa margin
3. **Account layer:** gRPC na may partikular na enum
4. **Resulta:** Ginamit na margin bilang float

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kailan Gamitin

**Bago mag-trade** — may free margin ba para sa bagong posisyon

**Risk management** — paggamit ng margin vs laki ng account

**Margin level** — (Equity / Margin) × 100

**Position sizing** — huwag lumampas sa margin limit

**Maraming posisyon** — kabuuang margin commitment

---

## 🔗 Mga Halimbawa

### 1) Pangunahing gamit

```python
margin = await sugar.get_margin()
print(f"Ginamit na margin: ${margin:.2f}")
# Output: Ginamit na margin: $500.00
```

---

### 2) Suriin ang available margin bago mag-trade

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:          ${equity:.2f}")
print(f"Ginamit na margin: ${margin:.2f}")
print(f"Free margin:     ${free_margin:.2f}")

if free_margin < 100:
    print("Kulang ang free margin para mag-trade")
```

---

### 3) Kalkulahin ang margin level

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Margin level: {margin_level:.2f}%")

    if margin_level < 200:
        print("BABALA: Mababa ang margin level")
    elif margin_level < 100:
        print("PELIGRO: Puwedeng stop-out!")
else:
    print("Walang bukas na posisyon")
```

---

## Kaugnay na Method

**Mga method sa margin:**

* `get_free_margin()` - Margin na puwedeng gamitin sa trading
* `get_margin_level()` - Porsyento ng margin level
* `get_equity()` - Kasalukuyang halaga ng account
* `calculate_required_margin()` - Margin para sa planong trade
* `get_account_info()` - Lahat ng data kasama ang margin

**Pagkalkula ng margin:**

```python
# Manual
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# O gamitin ang dedicated methods
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Karaniwang Bitag

### 1) Pakakamaluan ang margin at saldo

```python
# MALI — margin ay hindi saldo
margin = await sugar.get_margin()
print(f"Mayroon akong ${margin:.2f}")  # Naka-lock ito, hindi available!

# TAMA
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
```

### 2) Hindi sinusuri ang margin bago mag-trade

```python
# MALI — mag-trade nang walang margin check
ticket = await sugar.buy_market("EURUSD", 1.0)  # Maaaring mabigo!

# TAMA — suriin muna ang free margin
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Kulang ang margin")
```

---

## Mga Tip

1. **Zero margin = walang posisyon** — 0 ang margin kapag walang bukas na trade

2. **Leverage at margin** — mas mababang leverage = mas maraming margin na kailangan

3. **Bantayan ang margin level** — panatilihin sa itaas ng 200% kung maaari

4. **Gamitin ang `get_free_margin()`** — mas simple kaysa equity − margin

5. **Kalkulahin bago mag-trade** — `calculate_required_margin()` para sa plano

---

## 📚 Tingnan Rin

- [get_free_margin](get_free_margin.md) - Kunin ang margin na puwedeng gamitin sa trading
- [get_margin_level](get_margin_level.md) - Kunin ang porsyento ng margin level
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Kalkulahin ang margin para sa isang trade