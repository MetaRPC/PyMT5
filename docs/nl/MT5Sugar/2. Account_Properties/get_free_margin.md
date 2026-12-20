# De vrije marge ophalen (`get_free_margin`)

> **Sugar-methode:** geeft de beschikbare marge voor nieuwe posities in één regel terug.

**API-informatie:**

* **Methode:** `sugar.get_free_margin()`
* **Geeft terug:** vrije marge als `float`
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Invoer / uitvoer

| Invoer | Type | Beschrijving |
|-------|------|-------------|
| *Geen* | - | Geen parameters vereist |

| Uitvoer | Type | Beschrijving |
|--------|------|-------------|
| `free_margin` | `float` | Beschikbare marge om te handelen |

---

## 🏛️ Essentie

* **Wat het is:** equity minus gebruikte marge - de middelen die beschikbaar zijn om nieuwe posities te openen.
* **Waarom je het nodig hebt:** controleer of je genoeg marge hebt voordat je transacties opent.
* **Formule:** vrije marge = Equity - gebruikte marge

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_free_margin()
    ↓ roept aan
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ roept aan
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC-protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5-terminal
```

**Wat er gebeurt:**

1. **Sugar-laag:** roept de service aan met de constante ACCOUNT_MARGIN_FREE
2. **Service-laag:** vraagt een specifieke eigenschap op bij het account
3. **Account-laag:** gRPC-aanroep met de eigenschap-enum
4. **Resultaat:** door MT5 berekende beschikbare marge

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Wanneer te gebruiken

**Vóór het handelen** - controleer altijd voordat je nieuwe posities opent

**Positiegrootte** - bereken het maximaal veilige volume

**Risicobeheer** - zorg voor een voldoende margebuffer

**Meerdere orders** - verifieer de marge voor geplande transacties

**Fouten voorkomen** - vermijd "not enough money"-fouten

---

## 🔗 Gebruiksvoorbeelden

### 1) Controleren voordat je een positie opent

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Onvoldoende marge om te handelen")
    return

# Veilig om verder te gaan
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Maximale positiegrootte berekenen

```python
free_margin = await sugar.get_free_margin()
# Stel dat 1 lot ~1000 marge vereist
max_lots = free_margin / 1000

print(f"Vrije marge:  ${free_margin:.2f}")
print(f"Max. lots:    {max_lots:.2f}")

# Beter: gebruik calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Margegezondheid bewaken

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:           ${equity:.2f}")
print(f"Gebruikte marge:  ${margin:.2f}")
print(f"Vrije marge:      ${free_margin:.2f}")
print(f"Margeniveau:      {margin_level:.0f}%")

if free_margin < 500:
    print("WAARSCHUWING: lage vrije marge!")
```

---

## Gerelateerde methoden

**Margegerelateerde methoden:**

* `get_margin()` - momenteel gebruikte marge
* `get_equity()` - totale accountwaarde
* `get_margin_level()` - margeniveau in procenten
* `calculate_required_margin()` - bereken de marge voor een geplande transactie
* `can_open_position()` - valideer of een transactie mogelijk is

**Patroon voor margecontrole:**
```python
# Handmatige controle
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Veilig om te handelen
    pass

# Of gebruik de helper
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Veelvoorkomende valkuilen

### 1) De marge niet controleren vóór het handelen

```python
# FOUT - handelen zonder margecontrole
ticket = await sugar.buy_market("EURUSD", 1.0)  # Kan mislukken!

# CORRECT - verifieer eerst de vrije marge
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Ruwe schatting
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Een verouderde margewaarde gebruiken

```python
# FOUT - één keer controleren en hergebruiken
free_margin = await sugar.get_free_margin()
# ... later ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Marge kan veranderd zijn!

# CORRECT - controleer vóór elke transactie
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Pro-tips

1. **Controleer altijd** - handel nooit zonder de vrije marge te verifiëren

2. **Gebruik calculate_required_margin()** - nauwkeuriger dan ruwe schattingen

3. **Houd een buffer** - gebruik niet 100% van de vrije marge (houd 20-30% veiligheid)

4. **Marge verandert** - vrije marge wordt bij elke prijstick bijgewerkt

5. **Gebruik can_open_position()** - combineert margecontrole met andere validaties

---

## 📚 Zie ook

- [get_margin](get_margin.md) - haal de gebruikte marge op
- [get_margin_level](get_margin_level.md) - haal het margeniveau in procenten op
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - bereken de vereiste marge voor een transactie
