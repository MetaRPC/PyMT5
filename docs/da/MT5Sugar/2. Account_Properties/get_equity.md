# Get Account Equity (`get_equity`)

> **Sugar-metode:** Returnerer den aktuelle egenkapital (saldo + flydende P/L) på én linje.

**API-information:**

* **Metode:** `sugar.get_equity()`
* **Returnerer:** Aktuel egenkapital som `float`
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_equity(self) -> float
```

---

## ℹ️ Input / Output

| Input | Type | Beskrivelse |
|-------|------|-------------|
| *Ingen* | - | Ingen parametre påkrævet |

| Output | Type | Beskrivelse |
|--------|------|-------------|
| `equity` | `float` | Aktuel egenkapital (saldo + flydende fortjeneste) |

---

## 🏛️ Det væsentlige

* **Hvad det er:** Aktuel kontoværdi inklusive åbne positioners flydende fortjeneste/tab.
* **Hvorfor du har brug for det:** Realtidsværdi af kontoen, beregning af margin-niveau, risikostyring.
* **Formel:** Egenkapital = Saldo + Flydende fortjeneste - Flydende tab

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_equity()
    ↓ kalder
MT5Service.get_account_summary()
    ↓ kalder
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Hvad der sker:**

1. **Sugar-lag:** Simpel async metode udtrækker feltet equity
2. **Service-lag:** Returnerer AccountSummary-dataclassen
3. **Account-lag:** gRPC-kald til terminalen
4. **Resultat:** Saldo + P/L for alle åbne positioner

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Hvornår skal man bruge det

**Risikostyring** - Beregn margin-niveau og tilgængelige midler

**Positionsovervågning** - Spor kontoens værdi i realtid

**Forebyggelse af stop out** - Overvåg egenkapital for at undgå margin calls

**Præstationssporing** - Se den samlede kontoværdi inklusive åbne handler

**Før handel** - Verificér tilstrækkelig egenkapital til nye positioner

---

## 🔗 Brugseksempler

### 1) Grundlæggende brug

```python
equity = await sugar.get_equity()
print(f"Egenkapital: ${equity:.2f}")
# Output: Egenkapital: $10250.50
```

---

### 2) Sammenlign saldo og egenkapital

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Saldo:        ${balance:.2f}")
print(f"Egenkapital:  ${equity:.2f}")
print(f"Flydende P/L: ${floating_pl:+.2f}")

# Output:
# Saldo:        $10000.00
# Egenkapital:  $10250.50
# Flydende P/L: +$250.50
```

---

### 3) Overvåg margin-niveau

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Egenkapital:   ${equity:.2f}")
    print(f"Margin:        ${margin:.2f}")
    print(f"Margin-niveau: {margin_level:.2f}%")

    if margin_level < 100:
        print("ADVARSEL: Lavt margin-niveau!")
```

---

## Relaterede metoder

**Metoder til kontoværdi:**

* `get_balance()` - Saldo uden åbne positioner
* `get_floating_profit()` - Kun P/L fra åbne positioner
* `get_margin()` - Brugt margin
* `get_margin_level()` - Margin-niveau i procent
* `get_account_info()` - Alle kontodata på én gang

**Væsentlig forskel:**
```python
# Saldo: Det du startede med + lukkede handler
balance = await sugar.get_balance()

# Egenkapital: Saldo + flydende P/L (virkelighedstjek)
equity = await sugar.get_equity()

# Forskellen er P/L for dine åbne positioner
floating = equity - balance
```

---

## Almindelige faldgruber

### 1) At bruge saldo i stedet for egenkapital til margin-tjek

```python
# FORKERT - saldo afspejler ikke åbne positioner
balance = await sugar.get_balance()
if balance < 1000:
    print("Lave midler")  # Kan være forkert!

# KORREKT - egenkapital viser den reelle kontoværdi
equity = await sugar.get_equity()
if equity < 1000:
    print("Lave midler")  # Nøjagtigt tjek
```

### 2) At ikke tage højde for flydende tab

```python
# FORKERT - tjekker kun saldo
balance = await sugar.get_balance()
print(f"Jeg har ${balance:.2f}")  # Misvisende, hvis positioner taber

# KORREKT - tjek egenkapital for virkeligheden
equity = await sugar.get_equity()
print(f"Reel værdi: ${equity:.2f}")  # Viser den sande situation
```

---

## Pro-tips

1. **Egenkapital er virkeligheden** - Brug altid egenkapital til den aktuelle kontoværdi

2. **Formel for margin-niveau** - (Egenkapital / Margin) * 100

3. **Hold øje med stop out** - Brokere lukker positioner, når margin-niveauet falder under en tærskel (typisk 20-50%)

4. **Brug get_account_info()** - Hent egenkapital, saldo og margin på én gang

5. **Spor ændringer i egenkapital** - Overvåg egenkapital over tid for at måle præstation

---

## 📚 Se også

- [get_balance](get_balance.md) - Hent den aktuelle kontosaldo
- [get_floating_profit](get_floating_profit.md) - Hent den aktuelle flydende fortjeneste/tab
- [get_margin_level](get_margin_level.md) - Hent margin-niveau i procent
