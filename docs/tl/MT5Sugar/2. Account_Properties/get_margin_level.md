# Kunin ang Margin Level (`get_margin_level`)

> **Metodong Sugar:** Nagbabalik ang porsyento ng margin level (Equity/Margin × 100) sa isang linya.

**Impormasyon ng API:**

* **Metode:** `sugar.get_margin_level()`
* **Ibinabalik:** Margin level bilang `float` (porsyento)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Input / Output

| Input | Uri | Paglalarawan |
|-------|------|-------------|
| *Wala* | - | Walang kinakailangang parameter |

| Output | Uri | Paglalarawan |
|--------|------|-------------|
| `margin_level` | `float` | Porsyento ng margin level |

---

## 🏛️ Mahahalaga

* **Ano ito:** Ratio ng equity sa ginamit na margin, na ipinapahayag bilang porsyento.
* **Bakit kailangan:** Bantayan ang kalusugan ng account at iwasan ang margin call.
* **Formula:** Margin Level = (Equity / Ginamit na Margin) × 100

---

## ⚡ Sa Likod ng mga Kulisa

```
MT5Sugar.get_margin_level()
    ↓ tumatawag sa
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ tumatawag sa
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**Ano ang nangyayari:**

1. **Sugar layer:** `ACCOUNT_MARGIN_LEVEL` constant
2. **Service layer:** Humihingi ng margin level property
3. **Account layer:** gRPC sa terminal
4. **Resulta:** Margin level na kinakalkula na ng MT5

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kailan Gamitin

**Risk monitoring** — patuloy na subaybayan ang kaligtasan ng account

**Iwasan ang stop-out** — huwag hayaang pilit na isara ang posisyon

**Position management** — kailan magsara o bawasan ang exposure

**Trading limits** — minimum na margin level threshold

**Automated systems** — alert o aksyon batay sa level

---

## 🔗 Mga Halimbawa

### 1) Batayang margin level check

```python
margin_level = await sugar.get_margin_level()
print(f"Margin level: {margin_level:.2f}%")

if margin_level < 200:
    print("BABALA: Mababa ang margin level")
# Output: Margin level: 450.00%
```

---

### 2) Risk-based na pamamahala ng posisyon

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("KRITIKAL: Malapit na ang stop-out!")
    await sugar.close_all_positions()
elif margin_level < 200:
    print("BABALA: Bawasan ang exposure")
    # Isara ang 50% ng posisyon
elif margin_level > 500:
    print("Ligtas para mag-trade")
```

---

### 3) Kumpletong margin dashboard

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("DASHBOARD NG MARGIN")
print("=" * 40)
print(f"Equity:        ${equity:>10,.2f}")
print(f"Ginamit na margin: ${margin:>10,.2f}")
print(f"Free margin:   ${free_margin:>10,.2f}")
print(f"Margin level:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"Status: {status}")
```

---

## Kaugnay na Method

**Mga method sa pagsusuri ng margin:**

* `get_equity()` - Kabuuang halaga ng account
* `get_margin()` - Ginamit na margin
* `get_free_margin()` - Available na margin
* `get_balance()` - Saldo ng account
* `get_account_info()` - Lahat sa isang tawag

**Pag-unawa sa margin level:**
```python
# Manual
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Direkta mula sa MT5
margin_level = await sugar.get_margin_level()

# Dapat magkapareho
```

---

## Karaniwang Bitag

### 1) Hindi alam ang threshold ng broker

```python
# MALI — hindi alam ang limit ng broker
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Kailangan nang magsara")  # Huli na!

# TAMA — kumilos nang mas maaga
if margin_level < 200:
    print("Bawasan ang exposure ngayon")
elif margin_level < 100:
    print("KRITIKAL: Isara agad ang posisyon")
```

### 2) Hindi isinasaalang-alang ang zero margin

```python
# MALI — divide-by-zero kapag walang posisyon
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Error kung margin = 0!

# TAMA — get_margin_level() o check muna
margin_level = await sugar.get_margin_level()
# O manual:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Mga Tip

1. **Threshold ng broker** — stop-out: karaniwang 20–50%, margin call: 80–100%

2. **Patuloy na monitor** — sa live, suriin tuwing ilang minuto

3. **Mag-set ng alert** — 200%, 150%, 100%

4. **Kumilos nang maaga** — huwag hintayin ang margin call — bawasan sa 200%

5. **Zero = walang posisyon** — 0 ang margin level kapag walang bukas na trade

---

## 📚 Tingnan Rin

- [get_margin](get_margin.md) - Kunin ang ginamit na margin
- [get_free_margin](get_free_margin.md) - Kunin ang margin na puwedeng gamitin sa trading
- [get_equity](get_equity.md) - Kunin ang equity (saldo + floating P/L)