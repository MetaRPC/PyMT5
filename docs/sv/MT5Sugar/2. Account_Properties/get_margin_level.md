# Hämta marginalnivå (`get_margin_level`)

> **Sugar-metod:** Returnerar marginalnivån i procent (Equity/Marginal × 100) på en rad.

**API-information:**

* **Metod:** `sugar.get_margin_level()`
* **Returnerar:** Marginalnivå som `float` (procent)
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Indata/Utdata

| Indata | Typ | Beskrivning |
|-------|------|-------------|
| *Ingen* | - | Inga parametrar krävs |

| Utdata | Typ | Beskrivning |
|--------|------|-------------|
| `margin_level` | `float` | Marginalnivå i procent |

---

## 🏛️ Grunderna

* **Vad det är:** Förhållandet mellan equity och använd marginal uttryckt i procent.
* **Varför du behöver det:** Övervaka kontots hälsa och undvik margin calls.
* **Formel:** Marginalnivå = (Equity / Använd marginal) × 100

---

## ⚡ Under huven

```
MT5Sugar.get_margin_level()
    ↓ anropar
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ anropar
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**Vad som händer:**

1. **Sugar-lagret:** Anropar tjänsten med konstanten ACCOUNT_MARGIN_LEVEL
2. **Service-lagret:** Begär egenskapen för marginalnivå
3. **Account-lagret:** gRPC-anrop till terminalen
4. **Resultat:** Förberäknad marginalnivå från MT5

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## När du ska använda den

**Riskövervakning** - Kontrollera kontots säkerhet löpande

**Förebygga stop-out** - Undvik påtvingad stängning av positioner

**Positionshantering** - Avgör när positioner ska stängas eller minskas

**Handelsgränser** - Ange lägsta tröskelvärden för marginalnivå

**Automatiserade system** - Utlös varningar eller åtgärder baserat på nivån

---

## 🔗 Användningsexempel

### 1) Grundläggande kontroll av marginalnivå

```python
margin_level = await sugar.get_margin_level()
print(f"Marginalnivå: {margin_level:.2f}%")

if margin_level < 200:
    print("WARNING: Låg marginalnivå")
# Utdata: Marginalnivå: 450.00%
```

---

### 2) Riskbaserad positionshantering

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("CRITICAL: Stop-out nära förestående!")
    # Stäng förlustpositioner
    await sugar.close_all_positions()
elif margin_level < 200:
    print("WARNING: Minska exponeringen")
    # Stäng 50 % av positionerna
elif margin_level > 500:
    print("Säkert att handla")
```

---

### 3) Komplett marginalpanel

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("PANEL FÖR MARGINALSTATUS")
print("=" * 40)
print(f"Equity:        ${equity:>10,.2f}")
print(f"Använd marginal: ${margin:>10,.2f}")
print(f"Fri marginal:   ${free_margin:>10,.2f}")
print(f"Marginalnivå:  {margin_level:>9.2f}%")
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

## Relaterade metoder

**Metoder för marginalanalys:**

* `get_equity()` - Kontots totala värde
* `get_margin()` - Använd marginal
* `get_free_margin()` - Tillgänglig marginal
* `get_balance()` - Kontosaldo
* `get_account_info()` - Alla kontodata på en gång

**Förstå marginalnivåer:**
```python
# Manuell beräkning
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Eller hämta direkt från MT5
margin_level = await sugar.get_margin_level()

# Båda bör stämma överens
```

---

## Vanliga fallgropar

### 1) Att inte förstå tröskelvärdena för marginalnivå

```python
# FEL - att inte känna till mäklarens gränser
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Behöver stänga positioner")  # För sent!

# KORREKT - agera tidigt
if margin_level < 200:
    print("Minska exponeringen nu")
elif margin_level < 100:
    print("CRITICAL: Stäng positioner omedelbart")
```

### 2) Att ignorera fallet med noll marginal

```python
# FEL - division med noll när inga positioner finns
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Fel om margin = 0!

# KORREKT - använd get_margin_level() eller kontrollera först
margin_level = await sugar.get_margin_level()
# Eller manuellt med kontroll:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Proffstips

1. **Mäklarens tröskelvärden** - Typiska stop-out-nivåer: 20-50 %, margin call: 80-100 %

2. **Övervaka löpande** - I live-handel, kontrollera med några minuters mellanrum

3. **Ställ in varningar** - Utlös varningar vid 200 %, 150 %, 100 %

4. **Agera tidigt** - Vänta inte på en margin call - minska positioner vid 200 %

5. **Noll = Inga positioner** - Marginalnivån är 0 när du inte har några öppna positioner

---

## 📚 Se även

- [get_margin](get_margin.md) - Hämta använd marginal
- [get_free_margin](get_free_margin.md) - Hämta tillgänglig marginal för handel
- [get_equity](get_equity.md) - Hämta equity (saldo + flytande P/L)
