# Get Account Balance (`get_balance`)

> **Sugar-metode:** Returnerer den aktuelle kontosaldo på én linje.

**API-information:**

* **Metode:** `sugar.get_balance()`
* **Returnerer:** Aktuel saldo som `float`
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_balance(self) -> float
```

---

## ℹ️ Input / Output

| Input | Type | Beskrivelse |
|-------|------|-------------|
| *Ingen* | - | Ingen parametre påkrævet |

| Output | Type | Beskrivelse |
|--------|------|-------------|
| `balance` | `float` | Aktuel kontosaldo |

---

## 🏛️ Det væsentlige

* **Hvad det er:** Henter din kontosaldo - de penge, du har, før åbne positioner regnes med.
* **Hvorfor du har brug for det:** Tjek tilgængelige midler, beregn risikobeløb, validér før handel.
* **Fornuftstjek:** Saldo <= Egenkapital (egenkapital inkluderer flydende P/L).

---

## ⚡ Under motorhjelmen

Denne metode demonstrerer trelagsarkitekturen i praksis:

```
MT5Sugar.get_balance()
    ↓ kalder
MT5Service.get_account_summary()
    ↓ kalder
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Hvad der sker:**

1. **Sugar-lag:** Simpel async metode uden parametre
2. **Service-lag:** Kalder `account_summary()` og udtrækker feltet `balance` fra AccountSummary-dataclassen
3. **Account-lag:** Foretager et gRPC-kald til MT5-terminalen, returnerer et protobuf Data-objekt
4. **Resultat:** Ren float-værdi klar til brug

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Hvornår skal man bruge det

**Før handel** - Tjek, om du har nok midler

**Risikoberegning** - Beregn positionsstørrelse ud fra saldoen

**Overvågning** - Spor kontoens værdi

**Rapportering** - Generér kontorapporter

**Validering** - Sikr tilstrækkelige midler til handel

---

## 🔗 Brugseksempler

### 1) Grundlæggende brug

```python
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
# Output: Saldo: $10000.00
```

---

### 2) Tjek før handel

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Utilstrækkelig saldo til handel")
    return

print("Saldo tilstrækkelig - fortsætter med handlen")
```

---

### 3) Beregn risikobeløb

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Saldo:       ${balance:.2f}")
print(f"Risiko (2%): ${risk_amount:.2f}")

# Bedre: brug calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Lot-størrelse: {lot_size:.2f}")
```

---

## Relaterede metoder

**Andre saldometoder:**

* `get_equity()` - Saldo + flydende P/L
* `get_margin()` - Brugt margin
* `get_free_margin()` - Tilgængelig margin til handel
* `get_floating_profit()` - Aktuel flydende fortjeneste/tab
* `get_account_info()` - Hent alle kontodata på én gang

**Anbefalet mønster:**

```python
# I stedet for at kalde get_balance, get_equity osv. separat:
account_info = await sugar.get_account_info()
# Nu har du: balance, equity, margin, free_margin, profit, osv.
```

---

## Almindelige faldgruber

### 1) At forveksle saldo og egenkapital

```python
# FORKERT - at bruge saldo, når du har brug for egenkapital
balance = await sugar.get_balance()  # Inkluderer ikke åbne positioner!

# KORREKT - brug egenkapital til den samlede kontoværdi
equity = await sugar.get_equity()  # Inkluderer flydende P/L
```

### 2) At ikke bruge await

```python
# FORKERT - at glemme await
balance = sugar.get_balance()  # Returnerer en coroutine, ikke en float!

# KORREKT - await altid async metoder
balance = await sugar.get_balance()
```

---

## Pro-tips

1. **Brug get_account_info()** - Mere effektiv end at kalde flere metoder

2. **Saldo til risikoberegning** - Brug saldo (ikke egenkapital) til positionsstørrelse

3. **Tjek før handel** - Verificér altid tilstrækkelig saldo

4. **Spor ændringer** - Overvåg saldoen for at måle præstation

5. **Egenkapital er virkeligheden** - Saldo er historisk, egenkapital er aktuel

---

## 📚 Se også

- [get_equity](get_equity.md) - Hent egenkapital (saldo + flydende P/L)
- [get_account_info](get_account_info.md) - Hent alle kontodata på én gang
