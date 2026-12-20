# De zwevende winst ophalen (`get_floating_profit`)

> **Sugar-methode:** geeft de totale niet-gerealiseerde P/L van alle open posities terug.

**API-informatie:**

* **Methode:** `sugar.get_floating_profit()`
* **Geeft terug:** zwevende winst/verlies als `float`
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Invoer / uitvoer

| Invoer | Type | Beschrijving |
|-------|------|-------------|
| *Geen* | - | Geen parameters vereist |

| Uitvoer | Type | Beschrijving |
|--------|------|-------------|
| `profit` | `float` | Totale zwevende winst (positief) of verlies (negatief) |

---

## 🏛️ Essentie

* **Wat het is:** som van de niet-gerealiseerde winst/verlies van alle open posities.
* **Waarom je het nodig hebt:** realtime prestaties volgen zonder posities te sluiten.
* **Formule:** zwevende P/L = Equity - Saldo

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_floating_profit()
    ↓ roept aan
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ roept aan
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC-protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5-terminal
```

**Wat er gebeurt:**

1. **Sugar-laag:** roept de service aan met de constante ACCOUNT_PROFIT
2. **Service-laag:** vraagt de profit-eigenschap op bij het account
3. **Account-laag:** gRPC-aanroep naar de terminal
4. **Resultaat:** som van de P/L van alle open posities, verandert bij elke tick

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Wanneer te gebruiken

**Prestaties volgen** - bewaak winsten zonder te sluiten

**Risicobeheer** - controleer of verliezen de limieten overschrijden

**Take profit-beslissingen** - bepaal wanneer je winstgevende posities sluit

**Stop loss-bewaking** - volg of verliezen aanvaardbaar zijn

**Dashboardweergave** - toon de realtime P/L van het account

---

## 🔗 Gebruiksvoorbeelden

### 1) Basiscontrole van de zwevende P/L

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Winst: +${profit:.2f}")
else:
    print(f"Verlies: ${profit:.2f}")

# Uitvoer: Winst: +$125.50
```

---

### 2) Prestaties vergelijken met het saldo

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Verifieer: equity moet gelijk zijn aan balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Beginsaldo:      ${balance:.2f}")
print(f"Zwevende P/L:    ${floating_pl:+.2f}")
print(f"Huidige equity:  ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Rendement:       {profit_percent:+.2f}%")
```

---

### 3) Risicobeheer - sluit bij overschrijding van de verlieslimiet

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Saldo:         ${balance:.2f}")
print(f"Zwevende P/L:  ${floating_pl:+.2f}")
print(f"Max. verlies:  -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Verlieslimiet overschreden - alle posities worden gesloten")
    await sugar.close_all_positions()
```

---

## Gerelateerde methoden

**Methoden voor P/L-tracking:**

* `get_balance()` - startkapitaal + gesloten transacties
* `get_equity()` - saldo + zwevende P/L
* `get_total_profit()` - alias voor get_floating_profit()
* `get_profit_by_symbol()` - P/L voor een specifiek symbool
* `get_profit()` - historische winst voor een periode

**P/L-verbanden:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Deze zijn gelijkwaardig:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Veelvoorkomende valkuilen

### 1) Zwevende en gerealiseerde winst verwarren

```python
# FOUT - zwevende winst is NIET gerealiseerd
floating_pl = await sugar.get_floating_profit()
print(f"Ik heb ${floating_pl:.2f} verdiend")  # Nog niet!

# CORRECT - pas wanneer posities zijn gesloten
balance_before = await sugar.get_balance()
# ... posities sluiten ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Gerealiseerde winst: ${realized_profit:.2f}")
```

### 2) Negatieve waarden niet afhandelen

```python
# FOUT - aannemen dat winst altijd positief is
profit = await sugar.get_floating_profit()
print(f"Winst: ${profit:.2f}")  # Verwarrend als het negatief is!

# CORRECT - toon het teken expliciet
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Winst: +${profit:.2f}")
else:
    print(f"Verlies: ${profit:.2f}")
```

---

## Pro-tips

1. **Realtime bijgewerkt** - zwevende P/L verandert bij elke prijstick

2. **Niet gerealiseerd tot sluiting** - zwevende winst kan verdwijnen voor het sluiten

3. **Gebruik voor bewaking** - volg het, maar vertrouw er niet op voor beslissingen

4. **Equity-formule** - Equity = Saldo + zwevende P/L (altijd)

5. **Tracking per symbool** - gebruik `get_profit_by_symbol()` voor afzonderlijke symbolen

---

## 📚 Zie ook

- [get_equity](get_equity.md) - haal equity op (saldo + zwevende P/L)
- [get_balance](get_balance.md) - haal het huidige accountsaldo op
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - haal de winst voor een specifiek symbool op
