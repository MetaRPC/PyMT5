# Get Account Info (`get_account_info`)

> **Sugar-metode:** Returnerer komplette kontooplysninger som en struktureret dataclass.

**API-information:**

* **Metode:** `sugar.get_account_info()`
* **Returnerer:** `AccountInfo`-dataclass med 10 felter
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Input / Output

| Input | Type | Beskrivelse |
|-------|------|-------------|
| *Ingen* | - | Ingen parametre påkrævet |

| Output | Type | Beskrivelse |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Komplette kontooplysninger |

**AccountInfo-felter:**

- `login` (int) - Kontonummer
- `balance` (float) - Kontosaldo
- `equity` (float) - Aktuel egenkapital
- `profit` (float) - Flydende P/L
- `margin` (float) - Brugt margin
- `free_margin` (float) - Fri margin
- `margin_level` (float) - Margin-niveau i %
- `leverage` (int) - Kontoens gearing
- `currency` (str) - Kontovaluta
- `company` (str) - Brokerens navn

---

## 🏛️ Det væsentlige

* **Hvad det er:** En enkelt metode til at hente ALLE kontodata på én gang.
* **Hvorfor du har brug for det:** Mere effektiv end at kalde 10+ separate metoder.
* **Fordel:** Ét API-kald i stedet for flere anmodninger.

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_account_info()
    ↓ kalder
MT5Service.get_account_summary()
    ↓ kalder flere
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 kald internt)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**Hvad der sker:**

1. **Sugar-lag:** Kalder servicen og pakker resultatet ind i en AccountInfo-dataclass
2. **Service-lag:** Foretager 5 interne gRPC-kald, returnerer AccountSummary
3. **Account-lag:** Kombinerer account_summary() + 4 account_info_double()-kald
4. **Resultat:** Komplet øjebliksbillede af kontoen i én dataclass

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Hvornår skal man bruge det

**Konto-dashboard** - Vis alle kontometrikker

**Risikotjek** - Verificér flere parametre på én gang

**Logning** - Registrér den komplette kontotilstand

**Beslutningstagning** - Få adgang til alle data til handelslogik

**Effektivitet** - Erstat flere individuelle kald

---

## 🔗 Brugseksempler

### 1) Hent alle kontodata på én gang

```python
info = await sugar.get_account_info()

print(f"Konto:        {info.login}")
print(f"Saldo:        ${info.balance:.2f}")
print(f"Egenkapital:  ${info.equity:.2f}")
print(f"Fortjeneste:  ${info.profit:+.2f}")
print(f"Fri margin:   ${info.free_margin:.2f}")
print(f"Margin-niveau: {info.margin_level:.2f}%")
print(f"Gearing:      1:{info.leverage}")
print(f"Valuta:       {info.currency}")
```

---

### 2) Effektiv vs. ineffektiv tilgang

```python
# INEFFEKTIVT - 6 separate kald
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# EFFEKTIVT - 1 kald henter alt
info = await sugar.get_account_info()
# Adgang: info.balance, info.equity, info.margin, osv.
```

---

### 3) Komplet kontohelbredstjek

```python
info = await sugar.get_account_info()

print("=" * 50)
print("KONTOHELBREDSRAPPORT")
print("=" * 50)
print(f"Broker:        {info.company}")
print(f"Konto:         {info.login}")
print(f"Valuta:        {info.currency}")
print(f"Gearing:       1:{info.leverage}")
print("-" * 50)
print(f"Saldo:         ${info.balance:>12,.2f}")
print(f"Egenkapital:   ${info.equity:>12,.2f}")
print(f"Fortjeneste/tab: ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Brugt margin:  ${info.margin:>12,.2f}")
print(f"Fri margin:    ${info.free_margin:>12,.2f}")
print(f"Margin-niveau: {info.margin_level:>11.2f}%")
print("=" * 50)

# Helbredsvurdering
if info.margin_level < 100:
    status = "KRITISK"
elif info.margin_level < 200:
    status = "ADVARSEL"
elif info.free_margin < 100:
    status = "LAV MARGIN"
else:
    status = "SUND"

print(f"Status: {status}")
```

---

## Relaterede metoder

**Individuelle gettere (mindre effektive):**

* `get_balance()` - Kun saldo
* `get_equity()` - Kun egenkapital
* `get_margin()` - Kun margin
* `get_free_margin()` - Kun fri margin
* `get_margin_level()` - Kun margin-niveau
* `get_floating_profit()` - Kun flydende P/L

**Bedste praksis:**

```python
# Hvis du har brug for 1-2 værdier:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Hvis du har brug for 3+ værdier:
info = await sugar.get_account_info()
# Brug info.balance, info.equity, info.margin, osv.
```

---

## Almindelige faldgruber

### 1) At foretage flere kald, når ét er nok

```python
# FORKERT - spild
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 separate gRPC-rundrejser!

# KORREKT - effektivt
info = await sugar.get_account_info()
# 1 kald, adgang til alle felter
```

### 2) At ikke bruge dataclass korrekt

```python
# FORKERT - genskaber det, der allerede er der
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Brug bare info direkte!

# KORREKT - brug dataclass som den er
info = await sugar.get_account_info()
print(f"Saldo: ${info.balance:.2f}")
print(f"Egenkapital: ${info.equity:.2f}")
```

---

## Pro-tips

1. **Brug til dashboards** - Perfekt til at vise den komplette kontotilstand

2. **Cache for effektivitet** - Hvis du har brug for flere felter, så kald én gang og genbrug

3. **Fordele ved dataclass** - Typehints, autofuldførelse i IDE

4. **Tjek margin-helbred** - Brug `margin_level` og `free_margin` til risikoovervågning

5. **Fordel ved ét kald** - Mere effektivt end flere individuelle metodekald

---

## 📚 Se også

- [get_balance](get_balance.md) - Hent den aktuelle kontosaldo
- [get_equity](get_equity.md) - Hent egenkapital (saldo + flydende P/L)
- [get_margin](get_margin.md) - Hent brugt margin
