# Hämta fri marginal (`get_free_margin`)

> **Sugar-metod:** Returnerar tillgänglig marginal för nya positioner på en rad.

**API-information:**

* **Metod:** `sugar.get_free_margin()`
* **Returnerar:** Fri marginal som `float`
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Indata/Utdata

| Indata | Typ | Beskrivning |
|-------|------|-------------|
| *Ingen* | - | Inga parametrar krävs |

| Utdata | Typ | Beskrivning |
|--------|------|-------------|
| `free_margin` | `float` | Tillgänglig marginal för handel |

---

## 🏛️ Grunderna

* **Vad det är:** Equity minus använd marginal - medlen som finns tillgängliga för att öppna nya positioner.
* **Varför du behöver det:** Verifiera att du har tillräcklig marginal innan du öppnar affärer.
* **Formel:** Fri marginal = Equity - Använd marginal

---

## ⚡ Under huven

```
MT5Sugar.get_free_margin()
    ↓ anropar
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ anropar
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**Vad som händer:**

1. **Sugar-lagret:** Anropar tjänsten med konstanten ACCOUNT_MARGIN_FREE
2. **Service-lagret:** Begär en specifik egenskap från kontot
3. **Account-lagret:** gRPC-anrop med egenskaps-enum
4. **Resultat:** Tillgänglig marginal beräknad av MT5

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## När du ska använda den

**Före handel** - Kontrollera alltid innan du öppnar nya positioner

**Positionsstorlek** - Beräkna maximal säker volym

**Riskhantering** - Säkerställ tillräcklig marginalbuffert

**Flera ordrar** - Verifiera marginal för planerade affärer

**Förhindra fel** - Undvik fel av typen "not enough money"

---

## 🔗 Användningsexempel

### 1) Kontrollera innan du öppnar en position

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Otillräcklig marginal för att handla")
    return

# Säkert att fortsätta
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Beräkna maximal positionsstorlek

```python
free_margin = await sugar.get_free_margin()
# Anta att 1 lot kräver ~1000 i marginal
max_lots = free_margin / 1000

print(f"Fri marginal: ${free_margin:.2f}")
print(f"Max lots:     {max_lots:.2f}")

# Bättre: använd calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Övervaka marginalhälsan

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:          ${equity:.2f}")
print(f"Använd marginal: ${margin:.2f}")
print(f"Fri marginal:    ${free_margin:.2f}")
print(f"Marginalnivå:    {margin_level:.0f}%")

if free_margin < 500:
    print("WARNING: Låg fri marginal!")
```

---

## Relaterade metoder

**Marginalrelaterade metoder:**

* `get_margin()` - Marginal som används just nu
* `get_equity()` - Kontots totala värde
* `get_margin_level()` - Marginalnivå i procent
* `calculate_required_margin()` - Beräkna marginal för en planerad affär
* `can_open_position()` - Validera om en affär är möjlig

**Mönster för marginalkontroll:**
```python
# Manuell kontroll
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Säkert att handla
    pass

# Eller använd hjälpmetoden
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Vanliga fallgropar

### 1) Att inte kontrollera marginalen före handel

```python
# FEL - handla utan marginalkontroll
ticket = await sugar.buy_market("EURUSD", 1.0)  # Kan misslyckas!

# KORREKT - verifiera fri marginal först
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Grov uppskattning
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Att använda ett föråldrat marginalvärde

```python
# FEL - kontrollerar en gång och återanvänder
free_margin = await sugar.get_free_margin()
# ... senare ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Marginalen kan ha ändrats!

# KORREKT - kontrollera före varje affär
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Proffstips

1. **Kontrollera alltid** - Handla aldrig utan att verifiera fri marginal

2. **Använd calculate_required_margin()** - Mer exakt än grova uppskattningar

3. **Behåll en buffert** - Använd inte 100% av fri marginal (behåll 20-30% säkerhet)

4. **Marginalen ändras** - Fri marginal uppdateras vid varje pristick

5. **Använd can_open_position()** - Kombinerar marginalkontroll med andra valideringar

---

## 📚 Se även

- [get_margin](get_margin.md) - Hämta använd marginal
- [get_margin_level](get_margin_level.md) - Hämta marginalnivå i procent
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Beräkna nödvändig marginal för en affär
