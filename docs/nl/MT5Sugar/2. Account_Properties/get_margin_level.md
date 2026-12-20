# Het margeniveau ophalen (`get_margin_level`)

> **Sugar-methode:** geeft het margeniveau in procenten (Equity/Marge × 100) in één regel terug.

**API-informatie:**

* **Methode:** `sugar.get_margin_level()`
* **Geeft terug:** margeniveau als `float` (percentage)
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Invoer / uitvoer

| Invoer | Type | Beschrijving |
|-------|------|-------------|
| *Geen* | - | Geen parameters vereist |

| Uitvoer | Type | Beschrijving |
|--------|------|-------------|
| `margin_level` | `float` | Margeniveau in procenten |

---

## 🏛️ Essentie

* **Wat het is:** verhouding tussen equity en gebruikte marge, uitgedrukt als percentage.
* **Waarom je het nodig hebt:** bewaak de gezondheid van het account en vermijd margin calls.
* **Formule:** margeniveau = (Equity / gebruikte marge) × 100

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_margin_level()
    ↓ roept aan
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ roept aan
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC-protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5-terminal
```

**Wat er gebeurt:**

1. **Sugar-laag:** roept de service aan met de constante ACCOUNT_MARGIN_LEVEL
2. **Service-laag:** vraagt de margeniveau-eigenschap op
3. **Account-laag:** gRPC-aanroep naar de terminal
4. **Resultaat:** vooraf berekend margeniveau van MT5

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Wanneer te gebruiken

**Risicobewaking** - controleer voortdurend de veiligheid van het account

**Stop-out voorkomen** - vermijd gedwongen sluiting van posities

**Positiebeheer** - bepaal wanneer je posities sluit of verkleint

**Handelslimieten** - stel minimale margeniveaudrempels in

**Geautomatiseerde systemen** - activeer waarschuwingen of acties op basis van het niveau

---

## 🔗 Gebruiksvoorbeelden

### 1) Basiscontrole van het margeniveau

```python
margin_level = await sugar.get_margin_level()
print(f"Margeniveau: {margin_level:.2f}%")

if margin_level < 200:
    print("WAARSCHUWING: laag margeniveau")
# Uitvoer: Margeniveau: 450.00%
```

---

### 2) Risicogebaseerd positiebeheer

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("KRITIEK: stop-out ophanden!")
    # Sluit verliesgevende posities
    await sugar.close_all_positions()
elif margin_level < 200:
    print("WAARSCHUWING: verminder blootstelling")
    # Sluit 50% van de posities
elif margin_level > 500:
    print("Veilig om te handelen")
```

---

### 3) Volledig margedashboard

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("DASHBOARD MARGEGEZONDHEID")
print("=" * 40)
print(f"Equity:           ${equity:>10,.2f}")
print(f"Gebruikte marge:  ${margin:>10,.2f}")
print(f"Vrije marge:      ${free_margin:>10,.2f}")
print(f"Margeniveau:      {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "GEVAAR"
elif margin_level < 200:
    status = "WAARSCHUWING"
else:
    status = "GEZOND"

print(f"Status: {status}")
```

---

## Gerelateerde methoden

**Methoden voor margeanalyse:**

* `get_equity()` - totale accountwaarde
* `get_margin()` - gebruikte marge
* `get_free_margin()` - beschikbare marge
* `get_balance()` - accountsaldo
* `get_account_info()` - alle accountgegevens in één keer

**Margeniveaus begrijpen:**
```python
# Handmatige berekening
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Of haal het rechtstreeks bij MT5 op
margin_level = await sugar.get_margin_level()

# Beide zouden moeten overeenkomen
```

---

## Veelvoorkomende valkuilen

### 1) De margeniveaudrempels niet begrijpen

```python
# FOUT - de brokerlimieten niet kennen
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Moet posities sluiten")  # Te laat!

# CORRECT - handel vroeg
if margin_level < 200:
    print("Verminder nu de blootstelling")
elif margin_level < 100:
    print("KRITIEK: sluit posities onmiddellijk")
```

### 2) Het geval van nul marge negeren

```python
# FOUT - deling door nul als er geen posities zijn
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Fout als margin = 0!

# CORRECT - gebruik get_margin_level() of controleer eerst
margin_level = await sugar.get_margin_level()
# Of handmatig met een controle:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Pro-tips

1. **Brokerdrempels** - typische stop-out-niveaus: 20-50%, margin call: 80-100%

2. **Bewaak voortdurend** - controleer bij live trading om de paar minuten

3. **Stel waarschuwingen in** - activeer meldingen bij 200%, 150%, 100%

4. **Handel vroeg** - wacht niet op een margin call - verminder posities bij 200%

5. **Nul = geen posities** - margeniveau is 0 als je geen open posities hebt

---

## 📚 Zie ook

- [get_margin](get_margin.md) - haal de gebruikte marge op
- [get_free_margin](get_free_margin.md) - haal de beschikbare marge om te handelen op
- [get_equity](get_equity.md) - haal equity op (saldo + zwevende P/L)
