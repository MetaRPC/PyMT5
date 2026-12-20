# Hämta kontoinformation (`get_account_info`)

> **Sugar-metod:** Returnerar fullständig kontoinformation som en strukturerad dataclass.

**API-information:**

* **Metod:** `sugar.get_account_info()`
* **Returnerar:** `AccountInfo`-dataclass med 10 fält
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Indata/Utdata

| Indata | Typ | Beskrivning |
|-------|------|-------------|
| *Ingen* | - | Inga parametrar krävs |

| Utdata | Typ | Beskrivning |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Fullständig kontoinformation |

**AccountInfo-fält:**

- `login` (int) - Kontonummer
- `balance` (float) - Kontosaldo
- `equity` (float) - Aktuellt equity
- `profit` (float) - Flytande P/L
- `margin` (float) - Använd marginal
- `free_margin` (float) - Fri marginal
- `margin_level` (float) - Marginalnivå %
- `leverage` (int) - Kontots hävstång
- `currency` (str) - Kontots valuta
- `company` (str) - Broker-namn

---

## 🏛️ Grunderna

* **Vad det är:** En enda metod för att hämta ALLA kontodata på en gång.
* **Varför du behöver den:** Effektivare än att anropa 10+ separata metoder.
* **Fördel:** Ett API-anrop i stället för flera begäranden.

---

## ⚡ Under huven

```
MT5Sugar.get_account_info()
    ↓ anropar
MT5Service.get_account_summary()
    ↓ anropar flera
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 anrop internt)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**Vad som händer:**

1. **Sugar-lagret:** Anropar tjänsten, omsluter resultatet i en AccountInfo-dataclass
2. **Service-lagret:** Gör 5 interna gRPC-anrop, returnerar AccountSummary
3. **Account-lagret:** Kombinerar account_summary() + 4 account_info_double()-anrop
4. **Resultat:** Fullständig ögonblicksbild av kontot i en dataclass

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## När du ska använda den

**Kontopanel** - Visa alla kontomätvärden

**Riskkontroller** - Verifiera flera parametrar på en gång

**Loggning** - Registrera kontots fullständiga tillstånd

**Beslutsfattande** - Få åtkomst till alla data för handelslogik

**Effektivitet** - Ersätt flera enskilda anrop

---

## 🔗 Användningsexempel

### 1) Hämta alla kontodata på en gång

```python
info = await sugar.get_account_info()

print(f"Konto:         {info.login}")
print(f"Saldo:         ${info.balance:.2f}")
print(f"Equity:        ${info.equity:.2f}")
print(f"Vinst:         ${info.profit:+.2f}")
print(f"Fri marginal:  ${info.free_margin:.2f}")
print(f"Marginalnivå:  {info.margin_level:.2f}%")
print(f"Hävstång:      1:{info.leverage}")
print(f"Valuta:        {info.currency}")
```

---

### 2) Effektiv kontra ineffektiv metod

```python
# INEFFEKTIVT - 6 separata anrop
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# EFFEKTIVT - 1 anrop hämtar allt
info = await sugar.get_account_info()
# Åtkomst: info.balance, info.equity, info.margin, osv.
```

---

### 3) Fullständig hälsokontroll av kontot

```python
info = await sugar.get_account_info()

print("=" * 50)
print("KONTOTS HÄLSORAPPORT")
print("=" * 50)
print(f"Broker:          {info.company}")
print(f"Konto:           {info.login}")
print(f"Valuta:          {info.currency}")
print(f"Hävstång:        1:{info.leverage}")
print("-" * 50)
print(f"Saldo:           ${info.balance:>12,.2f}")
print(f"Equity:          ${info.equity:>12,.2f}")
print(f"Vinst/Förlust:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Använd marginal: ${info.margin:>12,.2f}")
print(f"Fri marginal:    ${info.free_margin:>12,.2f}")
print(f"Marginalnivå:    {info.margin_level:>11.2f}%")
print("=" * 50)

# Hälsobedömning
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "LÅG MARGINAL"
else:
    status = "HEALTHY"

print(f"Status: {status}")
```

---

## Relaterade metoder

**Enskilda hämtare (mindre effektiva):**

* `get_balance()` - Bara saldot
* `get_equity()` - Bara equity
* `get_margin()` - Bara marginalen
* `get_free_margin()` - Bara fri marginal
* `get_margin_level()` - Bara marginalnivån
* `get_floating_profit()` - Bara flytande P/L

**Bästa praxis:**

```python
# Om du behöver 1-2 värden:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Om du behöver 3+ värden:
info = await sugar.get_account_info()
# Använd info.balance, info.equity, info.margin, osv.
```

---

## Vanliga fallgropar

### 1) Att göra flera anrop när ett räcker

```python
# FEL - slöseri
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 separata gRPC-tur och retur!

# KORREKT - effektivt
info = await sugar.get_account_info()
# 1 anrop, åtkomst till alla fält
```

### 2) Att inte använda dataclass korrekt

```python
# FEL - återskapar det som redan finns
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Använd bara info direkt!

# KORREKT - använd dataclass som den är
info = await sugar.get_account_info()
print(f"Saldo: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## Proffstips

1. **Använd för paneler** - Perfekt för att visa kontots fullständiga tillstånd

2. **Cacha för effektivitet** - Om du behöver flera fält, anropa en gång och återanvänd

3. **Fördelar med dataclass** - Typtips, autokomplettering i IDE

4. **Kontrollera marginalhälsan** - Använd `margin_level` och `free_margin` för riskövervakning

5. **Fördelen med ett enda anrop** - Effektivare än flera enskilda metodanrop

---

## 📚 Se även

- [get_balance](get_balance.md) - Hämta kontots aktuella saldo
- [get_equity](get_equity.md) - Hämta equity (saldo + flytande P/L)
- [get_margin](get_margin.md) - Hämta använd marginal
