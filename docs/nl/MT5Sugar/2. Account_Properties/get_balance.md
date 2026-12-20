# Het accountsaldo ophalen (`get_balance`)

> **Sugar-methode:** geeft het huidige accountsaldo in één regel terug.

**API-informatie:**

* **Methode:** `sugar.get_balance()`
* **Geeft terug:** het huidige saldo als `float`
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def get_balance(self) -> float
```

---

## ℹ️ Invoer / uitvoer

| Invoer | Type | Beschrijving |
|-------|------|-------------|
| *Geen* | - | Geen parameters vereist |

| Uitvoer | Type | Beschrijving |
|--------|------|-------------|
| `balance` | `float` | Huidig accountsaldo |

---

## 🏛️ Essentie

* **Wat het is:** haalt je accountsaldo op - het geld dat je hebt voordat open posities worden meegerekend.
* **Waarom je het nodig hebt:** beschikbare middelen controleren, risicobedragen berekenen, valideren vóór het handelen.
* **Controle:** Saldo <= Equity (Equity bevat de zwevende P/L).

---

## ⚡ Onder de motorkap

Deze methode laat de drielaagsarchitectuur in actie zien:

```
MT5Sugar.get_balance()
    ↓ roept aan
MT5Service.get_account_summary()
    ↓ roept aan
MT5Account.account_summary()
    ↓ gRPC-protobuf
AccountHelperService.AccountSummary()
    ↓ MT5-terminal
```

**Wat er gebeurt:**

1. **Sugar-laag:** eenvoudige async-methode zonder parameters
2. **Service-laag:** roept `account_summary()` aan en haalt het veld `balance` uit de AccountSummary-dataclass
3. **Account-laag:** doet een gRPC-aanroep naar de MT5-terminal, geeft een protobuf Data-object terug
4. **Resultaat:** een schone float-waarde, klaar voor gebruik

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Wanneer te gebruiken

**Vóór het handelen** - controleer of je genoeg middelen hebt

**Risicoberekening** - bereken de positiegrootte op basis van het saldo

**Bewaking** - volg de accountwaarde

**Rapportage** - genereer accountrapporten

**Validatie** - zorg voor voldoende middelen om te handelen

---

## 🔗 Gebruiksvoorbeelden

### 1) Basisgebruik

```python
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
# Uitvoer: Saldo: $10000.00
```

---

### 2) Controleren vóór het handelen

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Onvoldoende saldo om te handelen")
    return

print("Saldo voldoende - verdergaan met de transactie")
```

---

### 3) Risicobedrag berekenen

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Saldo:       ${balance:.2f}")
print(f"Risico (2%): ${risk_amount:.2f}")

# Beter: gebruik calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Lotgrootte:  {lot_size:.2f}")
```

---

## Gerelateerde methoden

**Andere saldomethoden:**

* `get_equity()` - saldo + zwevende P/L
* `get_margin()` - gebruikte marge
* `get_free_margin()` - beschikbare marge om te handelen
* `get_floating_profit()` - huidige zwevende winst/verlies
* `get_account_info()` - alle accountgegevens in één keer ophalen

**Aanbevolen patroon:**

```python
# In plaats van get_balance, get_equity, enz. apart aan te roepen:
account_info = await sugar.get_account_info()
# Nu heb je: balance, equity, margin, free_margin, profit, enz.
```

---

## Veelvoorkomende valkuilen

### 1) Saldo en Equity verwarren

```python
# FOUT - Saldo gebruiken terwijl je Equity nodig hebt
balance = await sugar.get_balance()  # Bevat geen open posities!

# CORRECT - gebruik Equity voor de totale accountwaarde
equity = await sugar.get_equity()  # Bevat de zwevende P/L
```

### 2) await niet gebruiken

```python
# FOUT - await vergeten
balance = sugar.get_balance()  # Geeft een coroutine terug, geen float!

# CORRECT - gebruik altijd await bij async-methoden
balance = await sugar.get_balance()
```

---

## Pro-tips

1. **Gebruik get_account_info()** - efficiënter dan meerdere methoden aanroepen

2. **Saldo voor risicoberekening** - gebruik het saldo (niet equity) voor de positiegrootte

3. **Controleer vóór het handelen** - verifieer altijd of het saldo voldoende is

4. **Volg wijzigingen** - bewaak het saldo om prestaties te meten

5. **Equity is de realiteit** - Saldo is historisch, Equity is actueel

---

## 📚 Zie ook

- [get_equity](get_equity.md) - haal equity op (saldo + zwevende P/L)
- [get_account_info](get_account_info.md) - alle accountgegevens in één keer ophalen
