# De gebruikte marge ophalen (`get_margin`)

> **Sugar-methode:** geeft de momenteel gebruikte marge (vergrendelde middelen) in één regel terug.

**API-informatie:**

* **Methode:** `sugar.get_margin()`
* **Geeft terug:** gebruikte marge als `float`
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def get_margin(self) -> float
```

---

## ℹ️ Invoer / uitvoer

| Invoer | Type | Beschrijving |
|-------|------|-------------|
| *Geen* | - | Geen parameters vereist |

| Uitvoer | Type | Beschrijving |
|--------|------|-------------|
| `margin` | `float` | Momenteel gebruikte marge |

---

## 🏛️ Essentie

* **Wat het is:** som van de marge die door al je open posities is vergrendeld.
* **Waarom je het nodig hebt:** controleer de beschikbare marge voordat je nieuwe transacties opent, bereken het margeniveau.
* **Formule:** totale marge die nodig is om de huidige open posities aan te houden.

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_margin()
    ↓ roept aan
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ roept aan
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC-protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5-terminal
```

**Wat er gebeurt:**

1. **Sugar-laag:** roept de service aan met de constante ACCOUNT_MARGIN
2. **Service-laag:** roept het account aan met property_id voor marge
3. **Account-laag:** gRPC-aanroep met specifieke eigenschap-enum
4. **Resultaat:** gebruikte marge als float

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Wanneer te gebruiken

**Vóór het handelen** - controleer of je vrije marge hebt voor nieuwe posities

**Risicobeheer** - bewaak het margegebruik ten opzichte van de accountgrootte

**Margeniveauberekening** - bereken (Equity / Marge) * 100

**Positiegrootte** - zorg dat je de margelimieten niet overschrijdt

**Meerdere posities** - volg de totale margeverplichting

---

## 🔗 Gebruiksvoorbeelden

### 1) Basisgebruik

```python
margin = await sugar.get_margin()
print(f"Gebruikte marge: ${margin:.2f}")
# Uitvoer: Gebruikte marge: $500.00
```

---

### 2) Beschikbare marge controleren vóór het handelen

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:           ${equity:.2f}")
print(f"Gebruikte marge:  ${margin:.2f}")
print(f"Vrije marge:      ${free_margin:.2f}")

if free_margin < 100:
    print("Niet genoeg vrije marge om te handelen")
```

---

### 3) Margeniveau berekenen

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Margeniveau: {margin_level:.2f}%")

    if margin_level < 200:
        print("WAARSCHUWING: laag margeniveau")
    elif margin_level < 100:
        print("GEVAAR: stop-out-risico!")
else:
    print("Geen open posities")
```

---

## Gerelateerde methoden

**Margegerelateerde methoden:**

* `get_free_margin()` - beschikbare marge om te handelen
* `get_margin_level()` - margeniveau in procenten
* `get_equity()` - huidige accountwaarde
* `calculate_required_margin()` - bereken de marge voor een geplande transactie
* `get_account_info()` - alle accountgegevens inclusief marge

**Margeberekening:**

```python
# Handmatige berekening
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Of gebruik de specifieke methoden
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Veelvoorkomende valkuilen

### 1) Marge met saldo verwarren

```python
# FOUT - marge is niet het saldo
margin = await sugar.get_margin()
print(f"Ik heb ${margin:.2f}")  # Dit is vergrendeld, niet beschikbaar!

# CORRECT - gebruik saldo of equity
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
```

### 2) De marge niet controleren vóór het handelen

```python
# FOUT - een transactie openen zonder margecontrole
ticket = await sugar.buy_market("EURUSD", 1.0)  # Kan mislukken!

# CORRECT - verifieer eerst de vrije marge
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Onvoldoende marge")
```

---

## Pro-tips

1. **Nul marge = geen posities** - marge is 0 als je geen open posities hebt

2. **Marge neemt toe met hefboom** - lagere hefboom = meer marge vereist

3. **Let op het margeniveau** - houd het margeniveau boven 200% voor de veiligheid

4. **Gebruik get_free_margin()** - eenvoudiger dan de berekening equity - marge

5. **Bereken vóór het handelen** - gebruik `calculate_required_margin()` om transacties te plannen

---

## 📚 Zie ook

- [get_free_margin](get_free_margin.md) - haal de beschikbare marge om te handelen op
- [get_margin_level](get_margin_level.md) - haal het margeniveau in procenten op
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - bereken de vereiste marge voor een transactie
