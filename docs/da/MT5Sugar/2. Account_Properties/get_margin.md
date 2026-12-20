# Get Used Margin (`get_margin`)

> **Sugar-metode:** Returnerer den aktuelt brugte margin (låste midler) på én linje.

**API-information:**

* **Metode:** `sugar.get_margin()`
* **Returnerer:** Brugt margin som `float`
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_margin(self) -> float
```

---

## ℹ️ Input / Output

| Input | Type | Beskrivelse |
|-------|------|-------------|
| *Ingen* | - | Ingen parametre påkrævet |

| Output | Type | Beskrivelse |
|--------|------|-------------|
| `margin` | `float` | Aktuelt brugt margin |

---

## 🏛️ Det væsentlige

* **Hvad det er:** Summen af margin, der er låst af alle dine åbne positioner.
* **Hvorfor du har brug for det:** Tjek tilgængelig margin, før du åbner nye handler, beregn margin-niveau.
* **Formel:** Samlet margin, der kræves for at opretholde de aktuelle åbne positioner.

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_margin()
    ↓ kalder
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ kalder
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**Hvad der sker:**

1. **Sugar-lag:** Kalder servicen med konstanten ACCOUNT_MARGIN
2. **Service-lag:** Kalder kontoen med property_id for margin
3. **Account-lag:** gRPC-kald med en bestemt egenskabs-enum
4. **Resultat:** Brugt margin som float

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Hvornår skal man bruge det

**Før handel** - Tjek, om du har fri margin til nye positioner

**Risikostyring** - Overvåg margin-forbrug i forhold til kontostørrelse

**Beregning af margin-niveau** - Beregn (Egenkapital / Margin) * 100

**Positionsstørrelse** - Sikr, at du ikke overskrider margin-grænserne

**Flere positioner** - Spor den samlede margin-forpligtelse

---

## 🔗 Brugseksempler

### 1) Grundlæggende brug

```python
margin = await sugar.get_margin()
print(f"Brugt margin: ${margin:.2f}")
# Output: Brugt margin: $500.00
```

---

### 2) Tjek tilgængelig margin før handel

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Egenkapital:   ${equity:.2f}")
print(f"Brugt margin:  ${margin:.2f}")
print(f"Fri margin:    ${free_margin:.2f}")

if free_margin < 100:
    print("Ikke nok fri margin til at handle")
```

---

### 3) Beregn margin-niveau

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Margin-niveau: {margin_level:.2f}%")

    if margin_level < 200:
        print("ADVARSEL: Lavt margin-niveau")
    elif margin_level < 100:
        print("FARE: Risiko for stop out!")
else:
    print("Ingen åbne positioner")
```

---

## Relaterede metoder

**Margin-relaterede metoder:**

* `get_free_margin()` - Tilgængelig margin til handel
* `get_margin_level()` - Margin-niveau i procent
* `get_equity()` - Aktuel kontoværdi
* `calculate_required_margin()` - Beregn margin til en planlagt handel
* `get_account_info()` - Alle kontodata inklusive margin

**Margin-beregning:**

```python
# Manuel beregning
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Eller brug de dedikerede metoder
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Almindelige faldgruber

### 1) At forveksle margin med saldo

```python
# FORKERT - margin er ikke saldo
margin = await sugar.get_margin()
print(f"Jeg har ${margin:.2f}")  # Dette er låst, ikke tilgængeligt!

# KORREKT - brug saldo eller egenkapital
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
```

### 2) At ikke tjekke margin før handel

```python
# FORKERT - åbner en handel uden margin-tjek
ticket = await sugar.buy_market("EURUSD", 1.0)  # Kan fejle!

# KORREKT - verificér fri margin først
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Utilstrækkelig margin")
```

---

## Pro-tips

1. **Nul margin = Ingen positioner** - Margin er 0, når du ikke har åbne positioner

2. **Margin stiger med gearing** - Lavere gearing = mere margin påkrævet

3. **Hold øje med margin-niveau** - Hold margin-niveauet over 200% for sikkerhed

4. **Brug get_free_margin()** - Enklere end beregningen egenkapital - margin

5. **Beregn før handel** - Brug `calculate_required_margin()` til at planlægge handler

---

## 📚 Se også

- [get_free_margin](get_free_margin.md) - Hent tilgængelig margin til handel
- [get_margin_level](get_margin_level.md) - Hent margin-niveau i procent
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Beregn den påkrævede margin til en handel
