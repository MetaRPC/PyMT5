# Kunin ang Free Margin (`get_free_margin`)

> **Metodong Sugar:** Nagbabalik ang margin na puwedeng gamitin para sa bagong posisyon sa isang linya.

**Impormasyon ng API:**

* **Metode:** `sugar.get_free_margin()`
* **Ibinabalik:** Free margin bilang `float`
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Input / Output

| Input | Uri | Paglalarawan |
|-------|------|-------------|
| *Wala* | - | Walang kinakailangang parameter |

| Output | Uri | Paglalarawan |
|--------|------|-------------|
| `free_margin` | `float` | Margin na available para sa trading |

---

## 🏛️ Mahahalaga

* **Ano ito:** Equity minus ginamit na margin — pondo na puwedeng gamitin sa bagong posisyon.
* **Bakit kailangan:** Siguraduhing sapat ang margin bago magbukas ng trade.
* **Formula:** Free Margin = Equity − Ginamit na Margin

---

## ⚡ Sa Likod ng mga Kulisa

```
MT5Sugar.get_free_margin()
    ↓ tumatawag sa
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ tumatawag sa
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**Ano ang nangyayari:**

1. **Sugar layer:** `ACCOUNT_MARGIN_FREE` constant
2. **Service layer:** Humihingi ng partikular na property
3. **Account layer:** gRPC na may property enum
4. **Resulta:** Available margin na kinakalkula ng MT5

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kailan Gamitin

**Bago mag-trade** — laging suriin bago magbukas ng bagong posisyon

**Position sizing** — maximum na ligtas na volume

**Risk management** — sapat na margin buffer

**Maraming order** — i-verify ang margin para sa planong trade

**Iwasan ang pagkabigo** — hindi naabot ang error na "not enough money"

---

## 🔗 Mga Halimbawa

### 1) Suriin bago magbukas ng posisyon

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Kulang ang margin para mag-trade")
    return

# Ligtas nang magpatuloy
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Kalkulahin ang maximum na laki ng posisyon

```python
free_margin = await sugar.get_free_margin()
# Halimbawa: ~1000 margin ang 1 lot
max_lots = free_margin / 1000

print(f"Free margin: ${free_margin:.2f}")
print(f"Max lots:    {max_lots:.2f}")

# Mas mainam: calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Bantayan ang kalusugan ng margin

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:        ${equity:.2f}")
print(f"Ginamit na margin: ${margin:.2f}")
print(f"Free margin:   ${free_margin:.2f}")
print(f"Margin level:  {margin_level:.0f}%")

if free_margin < 500:
    print("BABALA: Mababa ang free margin!")
```

---

## Kaugnay na Method

**Mga method sa margin:**

* `get_margin()` - Kasalukuyang ginamit na margin
* `get_equity()` - Kabuuang halaga ng account
* `get_margin_level()` - Porsyento ng margin level
* `calculate_required_margin()` - Margin para sa planong trade
* `can_open_position()` - Validasyon kung puwedeng mag-trade

**Pattern ng margin check:**
```python
# Manual
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Ligtas
    pass

# O gamitin ang helper
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Karaniwang Bitag

### 1) Walang margin check bago mag-trade

```python
# MALI — trade nang walang check
ticket = await sugar.buy_market("EURUSD", 1.0)  # Maaaring mabigo!

# TAMA
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Halaga ng tantiya
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Gumamit ng lumang halaga ng margin

```python
# MALI — isang check lang, ginamit ulit
free_margin = await sugar.get_free_margin()
# ... mamaya ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Maaaring nagbago na!

# TAMA — suriin bago bawat trade
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Mga Tip

1. **Laging suriin** — huwag mag-trade nang hindi vine-verify ang free margin

2. **Gamitin ang `calculate_required_margin()`** — mas tumpak kaysa tantiya

3. **Mag-iwan ng buffer** — huwag gamitin ang 100% ng free margin (20–30% reserve)

4. **Nagbabago ang margin** — na-update ang free margin sa bawat tick

5. **Gamitin ang `can_open_position()`** — pinagsasama ang margin at iba pang validation

---

## 📚 Tingnan Rin

- [get_margin](get_margin.md) - Kunin ang ginamit na margin
- [get_margin_level](get_margin_level.md) - Kunin ang porsyento ng margin level
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Kalkulahin ang margin para sa isang trade