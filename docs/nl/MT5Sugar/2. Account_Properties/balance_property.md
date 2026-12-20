# Eigenschap balance (`balance`)

> **Async-eigenschap:** alternatieve syntaxis voor `get_balance()`.

**API-informatie:**

* **Eigenschap:** `await sugar.balance`
* **Geeft terug:** het huidige saldo als `float`
* **Laag:** HOOG (MT5Sugar)

---

## Signatuur van de eigenschap

```python
@property
async def balance(self) -> float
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

* **Wat het is:** Python-eigenschapsyntaxis om het saldo op te halen.
* **Waarom gebruiken:** schonere, meer Pythonic syntaxis dan `get_balance()`.
* **Verschil:** `await sugar.balance` vs `await sugar.get_balance()` - beide zijn identiek.

---

## ⚡ Onder de motorkap

```
await sugar.balance
    ↓ roept intern aan
sugar.get_balance()
    ↓ roept aan
MT5Service.get_account_summary()
    ↓ roept aan
MT5Account.account_summary()
    ↓ gRPC-protobuf
MT5-terminal
```

**Wat er gebeurt:**

1. **Eigenschap:** stuurt door naar de methode `get_balance()`
2. **Zelfde keten:** identiek aan het rechtstreeks aanroepen van `get_balance()`

**Gerelateerde bestanden:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Wanneer te gebruiken

**Schonere syntaxis** - wanneer je de eigenschapstijl verkiest

**Snelle toegang** - kortere code voor saldocontroles

**Pythonic code** - natuurlijkere Python-syntaxis

---

## 🔗 Gebruiksvoorbeelden

### 1) Syntaxis van eigenschap vs. methode

```python
# Met de eigenschap (schoner)
balance = await sugar.balance
print(f"Saldo: ${balance:.2f}")

# Met de methode (traditioneel)
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")

# Beide zijn IDENTIEK
```

---

### 2) Gebruik in expressies

```python
# Eigenschapsyntaxis ziet er schoner uit
if await sugar.balance < 1000:
    print("Laag saldo")

# vs. methodesyntaxis
if await sugar.get_balance() < 1000:
    print("Laag saldo")
```

---

### 3) Meerdere eigenschappen samen

```python
# Heel schoon met eigenschappen
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Saldo:   ${balance:.2f}")
print(f"Equity:  ${equity:.2f}")
print(f"Winst:   ${profit:+.2f}")
```

---

## Gerelateerde eigenschappen

**Andere async-eigenschappen:**

* `equity` - huidige equity
* `margin` - gebruikte marge
* `free_margin` - vrije marge
* `margin_level` - margeniveau %
* `profit` - zwevende winst/verlies

**Equivalente methoden:**

* `get_balance()` - zelfde resultaat, andere syntaxis
* `get_account_info()` - alle accountgegevens in één keer ophalen

---

## Veelvoorkomende valkuilen

### 1) await vergeten

```python
# FOUT - await ontbreekt
balance = sugar.balance  # Geeft een coroutine terug!

# CORRECT - gebruik altijd await bij eigenschappen
balance = await sugar.balance
```

### 2) De eigenschap proberen in te stellen

```python
# FOUT - eigenschappen zijn alleen-lezen
sugar.balance = 10000  # Niet toegestaan!

# Eigenschappen zijn alleen om te LEZEN
balance = await sugar.balance  # Correct
```

---

## Pro-tips

1. **Kies je stijl** - eigenschappen vs. methoden - beide werken identiek

2. **Nog steeds async** - je moet eigenschappen awaiten net als methoden

3. **Alleen-lezen** - je kunt geen waarden instellen via eigenschappen

4. **IDE-ondersteuning** - eigenschappen verschijnen in autoaanvulling

5. **Gebruik get_account_info()** - efficiënter voor meerdere waarden

---

## 📚 Zie ook

- [get_balance](get_balance.md) - toegang tot het saldo in methodestijl
- [get_equity](get_equity.md) - haal equity op (saldo + zwevende P/L)
