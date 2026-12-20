# Get Floating Profit (`get_floating_profit`)

> **Sugar-metode:** Returnerer den samlede urealiserede P/L fra alle åbne positioner.

**API-information:**

* **Metode:** `sugar.get_floating_profit()`
* **Returnerer:** Flydende fortjeneste/tab som `float`
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Input / Output

| Input | Type | Beskrivelse |
|-------|------|-------------|
| *Ingen* | - | Ingen parametre påkrævet |

| Output | Type | Beskrivelse |
|--------|------|-------------|
| `profit` | `float` | Samlet flydende fortjeneste (positiv) eller tab (negativ) |

---

## 🏛️ Det væsentlige

* **Hvad det er:** Summen af urealiseret fortjeneste/tab fra alle åbne positioner.
* **Hvorfor du har brug for det:** Spor præstation i realtid uden at lukke positioner.
* **Formel:** Flydende P/L = Egenkapital - Saldo

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_floating_profit()
    ↓ kalder
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ kalder
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**Hvad der sker:**

1. **Sugar-lag:** Kalder servicen med konstanten ACCOUNT_PROFIT
2. **Service-lag:** Anmoder om egenskaben profit fra kontoen
3. **Account-lag:** gRPC-kald til terminalen
4. **Resultat:** Summen af P/L for alle åbne positioner, opdateres ved hvert tick

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Hvornår skal man bruge det

**Præstationssporing** - Overvåg fortjeneste uden at lukke

**Risikostyring** - Tjek, om tabene overstiger grænserne

**Beslutninger om take profit** - Afgør, hvornår du skal lukke profitable positioner

**Overvågning af stop loss** - Spor, om tabene er acceptable

**Dashboard-visning** - Vis kontoens P/L i realtid

---

## 🔗 Brugseksempler

### 1) Grundlæggende tjek af flydende P/L

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Fortjeneste: +${profit:.2f}")
else:
    print(f"Tab: ${profit:.2f}")

# Output: Fortjeneste: +$125.50
```

---

### 2) Spor præstation i forhold til saldo

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Verificér: egenkapital skal være lig med saldo + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Startsaldo:        ${balance:.2f}")
print(f"Flydende P/L:      ${floating_pl:+.2f}")
print(f"Aktuel egenkapital: ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Afkast:            {profit_percent:+.2f}%")
```

---

### 3) Risikostyring - luk hvis tabsgrænsen overskrides

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Saldo:         ${balance:.2f}")
print(f"Flydende P/L:  ${floating_pl:+.2f}")
print(f"Maks. tab:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Tabsgrænse overskredet - lukker alle positioner")
    await sugar.close_all_positions()
```

---

## Relaterede metoder

**Metoder til P/L-sporing:**

* `get_balance()` - Startkapital + lukkede handler
* `get_equity()` - Saldo + flydende P/L
* `get_total_profit()` - Alias for get_floating_profit()
* `get_profit_by_symbol()` - P/L for et bestemt symbol
* `get_profit()` - Historisk fortjeneste for en periode

**P/L-sammenhænge:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Disse er ækvivalente:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Almindelige faldgruber

### 1) At forveksle flydende og realiseret fortjeneste

```python
# FORKERT - flydende fortjeneste er IKKE realiseret
floating_pl = await sugar.get_floating_profit()
print(f"Jeg tjente ${floating_pl:.2f}")  # Ikke endnu!

# KORREKT - først når positioner er lukket
balance_before = await sugar.get_balance()
# ... luk positioner ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Realiseret fortjeneste: ${realized_profit:.2f}")
```

### 2) At ikke håndtere negative værdier

```python
# FORKERT - at antage, at fortjenesten altid er positiv
profit = await sugar.get_floating_profit()
print(f"Fortjeneste: ${profit:.2f}")  # Forvirrende, hvis negativ!

# KORREKT - vis fortegnet eksplicit
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Fortjeneste: +${profit:.2f}")
else:
    print(f"Tab: ${profit:.2f}")
```

---

## Pro-tips

1. **Opdateres i realtid** - Flydende P/L ændrer sig ved hvert pris-tick

2. **Ikke realiseret før lukning** - Flydende fortjeneste kan forsvinde før lukning

3. **Brug til overvågning** - Spor det, men stol ikke på det til beslutninger

4. **Formel for egenkapital** - Egenkapital = Saldo + Flydende P/L (altid)

5. **Symbolspecifik sporing** - Brug `get_profit_by_symbol()` til individuelle symboler

---

## 📚 Se også

- [get_equity](get_equity.md) - Hent egenkapital (saldo + flydende P/L)
- [get_balance](get_balance.md) - Hent den aktuelle kontosaldo
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - Hent fortjeneste for et bestemt symbol
