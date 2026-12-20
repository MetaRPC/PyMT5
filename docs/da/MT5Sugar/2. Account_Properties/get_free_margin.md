# Get Free Margin (`get_free_margin`)

> **Sugar-metode:** Returnerer den tilgængelige margin til nye positioner på én linje.

**API-information:**

* **Metode:** `sugar.get_free_margin()`
* **Returnerer:** Fri margin som `float`
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Input / Output

| Input | Type | Beskrivelse |
|-------|------|-------------|
| *Ingen* | - | Ingen parametre påkrævet |

| Output | Type | Beskrivelse |
|--------|------|-------------|
| `free_margin` | `float` | Tilgængelig margin til handel |

---

## 🏛️ Det væsentlige

* **Hvad det er:** Egenkapital minus brugt margin - de midler, der er til rådighed for at åbne nye positioner.
* **Hvorfor du har brug for det:** Verificér, at du har nok margin, før du åbner handler.
* **Formel:** Fri margin = Egenkapital - Brugt margin

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_free_margin()
    ↓ kalder
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ kalder
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**Hvad der sker:**

1. **Sugar-lag:** Kalder servicen med konstanten ACCOUNT_MARGIN_FREE
2. **Service-lag:** Anmoder om en bestemt egenskab fra kontoen
3. **Account-lag:** gRPC-kald med egenskabs-enum
4. **Resultat:** Tilgængelig margin beregnet af MT5

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Hvornår skal man bruge det

**Før handel** - Tjek altid, før du åbner nye positioner

**Positionsstørrelse** - Beregn den maksimale sikre volumen

**Risikostyring** - Sikr en tilstrækkelig margin-buffer

**Flere ordrer** - Verificér margin til planlagte handler

**Forebyg fejl** - Undgå "not enough money"-fejl

---

## 🔗 Brugseksempler

### 1) Tjek før åbning af position

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Utilstrækkelig margin til at handle")
    return

# Sikkert at fortsætte
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Beregn den maksimale positionsstørrelse

```python
free_margin = await sugar.get_free_margin()
# Antag at 1 lot kræver ~1000 margin
max_lots = free_margin / 1000

print(f"Fri margin:    ${free_margin:.2f}")
print(f"Maks. lots:    {max_lots:.2f}")

# Bedre: brug calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Overvåg margin-helbred

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Egenkapital:   ${equity:.2f}")
print(f"Brugt margin:  ${margin:.2f}")
print(f"Fri margin:    ${free_margin:.2f}")
print(f"Margin-niveau: {margin_level:.0f}%")

if free_margin < 500:
    print("ADVARSEL: Lav fri margin!")
```

---

## Relaterede metoder

**Margin-relaterede metoder:**

* `get_margin()` - Aktuelt brugt margin
* `get_equity()` - Samlet kontoværdi
* `get_margin_level()` - Margin-niveau i procent
* `calculate_required_margin()` - Beregn margin til en planlagt handel
* `can_open_position()` - Validér, om en handel er mulig

**Mønster for margin-tjek:**
```python
# Manuelt tjek
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Sikkert at handle
    pass

# Eller brug hjælpemetoden
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Almindelige faldgruber

### 1) At ikke tjekke margin før handel

```python
# FORKERT - at handle uden margin-tjek
ticket = await sugar.buy_market("EURUSD", 1.0)  # Kan fejle!

# KORREKT - verificér fri margin først
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Groft skøn
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) At bruge en forældet margin-værdi

```python
# FORKERT - tjekker én gang og genbruger
free_margin = await sugar.get_free_margin()
# ... senere ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Margin kan have ændret sig!

# KORREKT - tjek før hver handel
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Pro-tips

1. **Tjek altid** - Handl aldrig uden at verificere den fri margin

2. **Brug calculate_required_margin()** - Mere nøjagtig end grove skøn

3. **Hold en buffer** - Brug ikke 100% af den fri margin (hold 20-30% sikkerhed)

4. **Margin ændrer sig** - Fri margin opdateres ved hvert pris-tick

5. **Brug can_open_position()** - Kombinerer margin-tjek med andre valideringer

---

## 📚 Se også

- [get_margin](get_margin.md) - Hent brugt margin
- [get_margin_level](get_margin_level.md) - Hent margin-niveau i procent
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Beregn den påkrævede margin til en handel
