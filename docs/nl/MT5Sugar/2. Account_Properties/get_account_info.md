# Alle accountinformatie ophalen (`get_account_info`)

> **Sugar-methode:** geeft de volledige accountinformatie terug als een gestructureerde dataclass.

**API-informatie:**

* **Methode:** `sugar.get_account_info()`
* **Geeft terug:** `AccountInfo`-dataclass met 10 velden
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Invoer / uitvoer

| Invoer | Type | Beschrijving |
|-------|------|-------------|
| *Geen* | - | Geen parameters vereist |

| Uitvoer | Type | Beschrijving |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Volledige accountinformatie |

**AccountInfo-velden:**

- `login` (int) - accountnummer
- `balance` (float) - accountsaldo
- `equity` (float) - huidige equity
- `profit` (float) - zwevende P/L
- `margin` (float) - gebruikte marge
- `free_margin` (float) - vrije marge
- `margin_level` (float) - margeniveau %
- `leverage` (int) - accounthefboom
- `currency` (str) - accountvaluta
- `company` (str) - brokernaam

---

## 🏛️ Essentie

* **Wat het is:** één methode om ALLE accountgegevens in één keer op te halen.
* **Waarom je het nodig hebt:** efficiënter dan 10+ aparte methoden aanroepen.
* **Voordeel:** één API-aanroep in plaats van meerdere verzoeken.

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_account_info()
    ↓ roept aan
MT5Service.get_account_summary()
    ↓ roept meerdere aan
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC-protobuf (intern 5 aanroepen)
AccountHelperService + AccountInformationService
    ↓ MT5-terminal
```

**Wat er gebeurt:**

1. **Sugar-laag:** roept de service aan, verpakt het resultaat in een AccountInfo-dataclass
2. **Service-laag:** doet 5 interne gRPC-aanroepen, geeft AccountSummary terug
3. **Account-laag:** combineert account_summary() + 4 account_info_double()-aanroepen
4. **Resultaat:** complete momentopname van het account in één dataclass

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Wanneer te gebruiken

**Accountdashboard** - toon alle accountmetrieken

**Risicocontroles** - verifieer meerdere parameters in één keer

**Logging** - registreer de volledige accountstatus

**Besluitvorming** - benader alle gegevens voor handelslogica

**Efficiëntie** - vervang meerdere afzonderlijke aanroepen

---

## 🔗 Gebruiksvoorbeelden

### 1) Alle accountgegevens in één keer ophalen

```python
info = await sugar.get_account_info()

print(f"Account:      {info.login}")
print(f"Saldo:        ${info.balance:.2f}")
print(f"Equity:       ${info.equity:.2f}")
print(f"Winst:        ${info.profit:+.2f}")
print(f"Vrije marge:  ${info.free_margin:.2f}")
print(f"Margeniveau:  {info.margin_level:.2f}%")
print(f"Hefboom:      1:{info.leverage}")
print(f"Valuta:       {info.currency}")
```

---

### 2) Efficiënte vs. inefficiënte aanpak

```python
# INEFFICIËNT - 6 aparte aanroepen
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# EFFICIËNT - 1 aanroep haalt alles op
info = await sugar.get_account_info()
# Benader: info.balance, info.equity, info.margin, enz.
```

---

### 3) Volledige gezondheidscontrole van het account

```python
info = await sugar.get_account_info()

print("=" * 50)
print("RAPPORT ACCOUNTGEZONDHEID")
print("=" * 50)
print(f"Broker:           {info.company}")
print(f"Account:          {info.login}")
print(f"Valuta:           {info.currency}")
print(f"Hefboom:          1:{info.leverage}")
print("-" * 50)
print(f"Saldo:            ${info.balance:>12,.2f}")
print(f"Equity:           ${info.equity:>12,.2f}")
print(f"Winst/Verlies:    ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Gebruikte marge:  ${info.margin:>12,.2f}")
print(f"Vrije marge:      ${info.free_margin:>12,.2f}")
print(f"Margeniveau:      {info.margin_level:>11.2f}%")
print("=" * 50)

# Gezondheidsbeoordeling
if info.margin_level < 100:
    status = "KRITIEK"
elif info.margin_level < 200:
    status = "WAARSCHUWING"
elif info.free_margin < 100:
    status = "LAGE MARGE"
else:
    status = "GEZOND"

print(f"Status: {status}")
```

---

## Gerelateerde methoden

**Afzonderlijke getters (minder efficiënt):**

* `get_balance()` - alleen saldo
* `get_equity()` - alleen equity
* `get_margin()` - alleen marge
* `get_free_margin()` - alleen vrije marge
* `get_margin_level()` - alleen margeniveau
* `get_floating_profit()` - alleen zwevende P/L

**Aanbevolen werkwijze:**

```python
# Als je 1-2 waarden nodig hebt:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Als je 3+ waarden nodig hebt:
info = await sugar.get_account_info()
# Gebruik info.balance, info.equity, info.margin, enz.
```

---

## Veelvoorkomende valkuilen

### 1) Meerdere aanroepen doen terwijl één genoeg is

```python
# FOUT - verspillend
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 aparte gRPC-roundtrips!

# CORRECT - efficiënt
info = await sugar.get_account_info()
# 1 aanroep, benader alle velden
```

### 2) De dataclass niet goed gebruiken

```python
# FOUT - opnieuw maken wat er al is
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Gebruik info gewoon rechtstreeks!

# CORRECT - gebruik de dataclass zoals die is
info = await sugar.get_account_info()
print(f"Saldo: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## Pro-tips

1. **Gebruik voor dashboards** - perfect om de volledige accountstatus te tonen

2. **Cache voor efficiëntie** - als je meerdere velden nodig hebt, roep één keer aan en hergebruik

3. **Voordelen van dataclass** - type hints, autoaanvulling in de IDE

4. **Controleer margegezondheid** - gebruik `margin_level` en `free_margin` voor risicobewaking

5. **Voordeel van één aanroep** - efficiënter dan meerdere afzonderlijke methode-aanroepen

---

## 📚 Zie ook

- [get_balance](get_balance.md) - haal het huidige accountsaldo op
- [get_equity](get_equity.md) - haal equity op (saldo + zwevende P/L)
- [get_margin](get_margin.md) - haal de gebruikte marge op
