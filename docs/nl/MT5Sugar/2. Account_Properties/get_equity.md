# De equity van het account ophalen (`get_equity`)

> **Sugar-methode:** geeft de huidige equity (saldo + zwevende P/L) in één regel terug.

**API-informatie:**

* **Methode:** `sugar.get_equity()`
* **Geeft terug:** de huidige equity als `float`
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def get_equity(self) -> float
```

---

## ℹ️ Invoer / uitvoer

| Invoer | Type | Beschrijving |
|-------|------|-------------|
| *Geen* | - | Geen parameters vereist |

| Uitvoer | Type | Beschrijving |
|--------|------|-------------|
| `equity` | `float` | Huidige equity (saldo + zwevende winst) |

---

## 🏛️ Essentie

* **Wat het is:** de huidige accountwaarde inclusief de zwevende winst/verlies van open posities.
* **Waarom je het nodig hebt:** realtime accountwaarde, berekening van het margeniveau, risicobeheer.
* **Formule:** Equity = Saldo + zwevende winst - zwevend verlies

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_equity()
    ↓ roept aan
MT5Service.get_account_summary()
    ↓ roept aan
MT5Account.account_summary()
    ↓ gRPC-protobuf
AccountHelperService.AccountSummary()
    ↓ MT5-terminal
```

**Wat er gebeurt:**

1. **Sugar-laag:** eenvoudige async-methode haalt het equity-veld op
2. **Service-laag:** geeft de AccountSummary-dataclass terug
3. **Account-laag:** gRPC-aanroep naar de terminal
4. **Resultaat:** saldo + P/L van alle open posities

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Wanneer te gebruiken

**Risicobeheer** - bereken het margeniveau en de beschikbare middelen

**Positiebewaking** - volg de accountwaarde in realtime

**Stop-out voorkomen** - bewaak de equity om margin calls te vermijden

**Prestaties volgen** - zie de totale accountwaarde inclusief open transacties

**Vóór het handelen** - verifieer voldoende equity voor nieuwe posities

---

## 🔗 Gebruiksvoorbeelden

### 1) Basisgebruik

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# Uitvoer: Equity: $10250.50
```

---

### 2) Saldo en equity vergelijken

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Saldo:        ${balance:.2f}")
print(f"Equity:       ${equity:.2f}")
print(f"Zwevende P/L: ${floating_pl:+.2f}")

# Uitvoer:
# Saldo:        $10000.00
# Equity:       $10250.50
# Zwevende P/L: +$250.50
```

---

### 3) Margeniveau bewaken

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:        ${equity:.2f}")
    print(f"Marge:         ${margin:.2f}")
    print(f"Margeniveau:   {margin_level:.2f}%")

    if margin_level < 100:
        print("WAARSCHUWING: laag margeniveau!")
```

---

## Gerelateerde methoden

**Methoden voor de accountwaarde:**

* `get_balance()` - saldo zonder open posities
* `get_floating_profit()` - alleen de P/L van open posities
* `get_margin()` - gebruikte marge
* `get_margin_level()` - margeniveau in procenten
* `get_account_info()` - alle accountgegevens in één keer

**Belangrijkste verschil:**
```python
# Saldo: waarmee je begon + gesloten transacties
balance = await sugar.get_balance()

# Equity: saldo + zwevende P/L (realiteitscontrole)
equity = await sugar.get_equity()

# Het verschil is de P/L van je open posities
floating = equity - balance
```

---

## Veelvoorkomende valkuilen

### 1) Saldo gebruiken in plaats van equity bij margecontroles

```python
# FOUT - saldo weerspiegelt geen open posities
balance = await sugar.get_balance()
if balance < 1000:
    print("Weinig fondsen")  # Kan fout zijn!

# CORRECT - equity toont de werkelijke accountwaarde
equity = await sugar.get_equity()
if equity < 1000:
    print("Weinig fondsen")  # Nauwkeurige controle
```

### 2) Zwevende verliezen niet meerekenen

```python
# FOUT - alleen het saldo controleren
balance = await sugar.get_balance()
print(f"Ik heb ${balance:.2f}")  # Misleidend als posities verlies maken

# CORRECT - controleer equity voor de realiteit
equity = await sugar.get_equity()
print(f"Werkelijke waarde: ${equity:.2f}")  # Toont de echte situatie
```

---

## Pro-tips

1. **Equity is de realiteit** - gebruik altijd equity voor de huidige accountwaarde

2. **Formule margeniveau** - (Equity / Marge) * 100

3. **Let op stop-out** - brokers sluiten posities wanneer het margeniveau onder een drempel zakt (meestal 20-50%)

4. **Gebruik get_account_info()** - haal equity, saldo en marge in één keer op

5. **Volg equity-wijzigingen** - bewaak de equity in de tijd om prestaties te meten

---

## 📚 Zie ook

- [get_balance](get_balance.md) - haal het huidige accountsaldo op
- [get_floating_profit](get_floating_profit.md) - haal de huidige zwevende winst/verlies op
- [get_margin_level](get_margin_level.md) - haal het margeniveau in procenten op
