# Hämta använd marginal (`get_margin`)

> **Sugar-metod:** Returnerar marginalen som används just nu (låsta medel) på en rad.

**API-information:**

* **Metod:** `sugar.get_margin()`
* **Returnerar:** Använd marginal som `float`
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

```python
async def get_margin(self) -> float
```

---

## ℹ️ Indata/Utdata

| Indata | Typ | Beskrivning |
|-------|------|-------------|
| *Ingen* | - | Inga parametrar krävs |

| Utdata | Typ | Beskrivning |
|--------|------|-------------|
| `margin` | `float` | Marginal som används just nu |

---

## 🏛️ Grunderna

* **Vad det är:** Summan av marginal som låsts av alla dina öppna positioner.
* **Varför du behöver det:** Kontrollera tillgänglig marginal innan du öppnar nya affärer, beräkna marginalnivå.
* **Formel:** Total marginal som krävs för att upprätthålla nuvarande öppna positioner.

---

## ⚡ Under huven

```
MT5Sugar.get_margin()
    ↓ anropar
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ anropar
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**Vad som händer:**

1. **Sugar-lagret:** Anropar tjänsten med konstanten ACCOUNT_MARGIN
2. **Service-lagret:** Anropar kontot med property_id för marginal
3. **Account-lagret:** gRPC-anrop med specifik egenskaps-enum
4. **Resultat:** Använd marginal som float

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## När du ska använda den

**Före handel** - Kontrollera om du har fri marginal för nya positioner

**Riskhantering** - Övervaka marginalanvändning mot kontostorlek

**Beräkning av marginalnivå** - Beräkna (Equity / Margin) * 100

**Positionsstorlek** - Säkerställ att du inte överskrider marginalgränser

**Flera positioner** - Följ det totala marginalåtagandet

---

## 🔗 Användningsexempel

### 1) Grundläggande användning

```python
margin = await sugar.get_margin()
print(f"Använd marginal: ${margin:.2f}")
# Utdata: Använd marginal: $500.00
```

---

### 2) Kontrollera tillgänglig marginal före handel

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:          ${equity:.2f}")
print(f"Använd marginal: ${margin:.2f}")
print(f"Fri marginal:    ${free_margin:.2f}")

if free_margin < 100:
    print("Inte tillräckligt med fri marginal för att handla")
```

---

### 3) Beräkna marginalnivå

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Marginalnivå: {margin_level:.2f}%")

    if margin_level < 200:
        print("WARNING: Låg marginalnivå")
    elif margin_level < 100:
        print("DANGER: Stop-out-risk!")
else:
    print("Inga öppna positioner")
```

---

## Relaterade metoder

**Marginalrelaterade metoder:**

* `get_free_margin()` - Tillgänglig marginal för handel
* `get_margin_level()` - Marginalnivå i procent
* `get_equity()` - Kontots aktuella värde
* `calculate_required_margin()` - Beräkna marginal för en planerad affär
* `get_account_info()` - Alla kontodata inklusive marginal

**Marginalberäkning:**

```python
# Manuell beräkning
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Eller använd särskilda metoder
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Vanliga fallgropar

### 1) Att förväxla marginal med saldo

```python
# FEL - marginal är inte saldo
margin = await sugar.get_margin()
print(f"Jag har ${margin:.2f}")  # Detta är låst, inte tillgängligt!

# KORREKT - använd saldo eller equity
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
```

### 2) Att inte kontrollera marginalen före handel

```python
# FEL - öppna affär utan marginalkontroll
ticket = await sugar.buy_market("EURUSD", 1.0)  # Kan misslyckas!

# KORREKT - verifiera fri marginal först
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Otillräcklig marginal")
```

---

## Proffstips

1. **Noll marginal = Inga positioner** - Marginalen är 0 när du inte har några öppna positioner

2. **Marginalen ökar med hävstången** - Lägre hävstång = mer marginal krävs

3. **Håll koll på marginalnivån** - Håll marginalnivån över 200% för säkerhets skull

4. **Använd get_free_margin()** - Enklare än beräkningen equity - margin

5. **Beräkna före handel** - Använd `calculate_required_margin()` för att planera affärer

---

## 📚 Se även

- [get_free_margin](get_free_margin.md) - Hämta tillgänglig marginal för handel
- [get_margin_level](get_margin_level.md) - Hämta marginalnivå i procent
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Beräkna nödvändig marginal för en affär
