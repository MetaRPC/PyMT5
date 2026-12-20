# Hämta flytande vinst (`get_floating_profit`)

> **Sugar-metod:** Returnerar total orealiserad P/L från alla öppna positioner.

**API-information:**

* **Metod:** `sugar.get_floating_profit()`
* **Returnerar:** Flytande vinst/förlust som `float`
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Indata/Utdata

| Indata | Typ | Beskrivning |
|-------|------|-------------|
| *Ingen* | - | Inga parametrar krävs |

| Utdata | Typ | Beskrivning |
|--------|------|-------------|
| `profit` | `float` | Total flytande vinst (positiv) eller förlust (negativ) |

---

## 🏛️ Grunderna

* **Vad det är:** Summan av orealiserad vinst/förlust från alla öppna positioner.
* **Varför du behöver det:** Följ resultatet i realtid utan att stänga positioner.
* **Formel:** Flytande P/L = Equity - Saldo

---

## ⚡ Under huven

```
MT5Sugar.get_floating_profit()
    ↓ anropar
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ anropar
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**Vad som händer:**

1. **Sugar-lagret:** Anropar tjänsten med konstanten ACCOUNT_PROFIT
2. **Service-lagret:** Begär egenskapen profit från kontot
3. **Account-lagret:** gRPC-anrop till terminalen
4. **Resultat:** Summan av alla öppna positioners P/L, uppdateras vid varje tick

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## När du ska använda den

**Resultatuppföljning** - Övervaka vinster utan att stänga

**Riskhantering** - Kontrollera om förluster överskrider gränser

**Beslut om vinsthemtagning** - Bestäm när lönsamma positioner ska stängas

**Stop loss-övervakning** - Följ om förluster är acceptabla

**Paneldisplay** - Visa kontots P/L i realtid

---

## 🔗 Användningsexempel

### 1) Grundläggande kontroll av flytande P/L

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Vinst: +${profit:.2f}")
else:
    print(f"Förlust: ${profit:.2f}")

# Utdata: Vinst: +$125.50
```

---

### 2) Följ resultatet jämfört med saldot

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Verifiera: equity ska vara lika med balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Ingående saldo:   ${balance:.2f}")
print(f"Flytande P/L:     ${floating_pl:+.2f}")
print(f"Aktuellt equity:  ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Avkastning:       {profit_percent:+.2f}%")
```

---

### 3) Riskhantering - stäng om förlustgränsen överskrids

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Saldo:        ${balance:.2f}")
print(f"Flytande P/L: ${floating_pl:+.2f}")
print(f"Max förlust:  -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Förlustgränsen överskreds - stänger alla positioner")
    await sugar.close_all_positions()
```

---

## Relaterade metoder

**Metoder för P/L-uppföljning:**

* `get_balance()` - Startkapital + stängda affärer
* `get_equity()` - Saldo + flytande P/L
* `get_total_profit()` - Alias för get_floating_profit()
* `get_profit_by_symbol()` - P/L för en viss symbol
* `get_profit()` - Historisk vinst för en period

**P/L-samband:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Dessa är likvärdiga:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Vanliga fallgropar

### 1) Att förväxla flytande och realiserad vinst

```python
# FEL - flytande vinst är INTE realiserad
floating_pl = await sugar.get_floating_profit()
print(f"Jag tjänade ${floating_pl:.2f}")  # Inte än!

# KORREKT - bara när positioner är stängda
balance_before = await sugar.get_balance()
# ... stäng positioner ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Realiserad vinst: ${realized_profit:.2f}")
```

### 2) Att inte hantera negativa värden

```python
# FEL - antar att vinsten alltid är positiv
profit = await sugar.get_floating_profit()
print(f"Vinst: ${profit:.2f}")  # Förvirrande om negativ!

# KORREKT - visa tecknet uttryckligen
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Vinst: +${profit:.2f}")
else:
    print(f"Förlust: ${profit:.2f}")
```

---

## Proffstips

1. **Uppdateras i realtid** - Flytande P/L ändras vid varje pristick

2. **Inte realiserad förrän stängd** - Flytande vinst kan försvinna innan stängning

3. **Använd för övervakning** - Följ men förlita dig inte på den för beslut

4. **Formel för equity** - Equity = Saldo + Flytande P/L (alltid)

5. **Symbolspecifik uppföljning** - Använd `get_profit_by_symbol()` för enskilda symboler

---

## 📚 Se även

- [get_equity](get_equity.md) - Hämta equity (saldo + flytande P/L)
- [get_balance](get_balance.md) - Hämta kontots aktuella saldo
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - Hämta vinst för en viss symbol
