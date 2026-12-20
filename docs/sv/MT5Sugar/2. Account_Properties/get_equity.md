# Hämta kontots equity (`get_equity`)

> **Sugar-metod:** Returnerar aktuellt equity (saldo + flytande P/L) på en rad.

**API-information:**

* **Metod:** `sugar.get_equity()`
* **Returnerar:** Aktuellt equity som `float`
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

```python
async def get_equity(self) -> float
```

---

## ℹ️ Indata/Utdata

| Indata | Typ | Beskrivning |
|-------|------|-------------|
| *Ingen* | - | Inga parametrar krävs |

| Utdata | Typ | Beskrivning |
|--------|------|-------------|
| `equity` | `float` | Aktuellt equity (saldo + flytande vinst) |

---

## 🏛️ Grunderna

* **Vad det är:** Kontots aktuella värde inklusive öppna positioners flytande vinst/förlust.
* **Varför du behöver det:** Kontovärde i realtid, beräkningar av marginalnivå, riskhantering.
* **Formel:** Equity = Saldo + Flytande vinst - Flytande förlust

---

## ⚡ Under huven

```
MT5Sugar.get_equity()
    ↓ anropar
MT5Service.get_account_summary()
    ↓ anropar
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Vad som händer:**

1. **Sugar-lagret:** Enkel asynkron metod extraherar fältet equity
2. **Service-lagret:** Returnerar AccountSummary-dataclass
3. **Account-lagret:** gRPC-anrop till terminalen
4. **Resultat:** Saldo + alla öppna positioners P/L

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## När du ska använda den

**Riskhantering** - Beräkna marginalnivå och tillgängliga medel

**Positionsövervakning** - Följ kontovärdet i realtid

**Förhindra stop-out** - Övervaka equity för att undvika margin calls

**Resultatuppföljning** - Se kontots totala värde inklusive öppna affärer

**Före handel** - Verifiera tillräckligt equity för nya positioner

---

## 🔗 Användningsexempel

### 1) Grundläggande användning

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# Utdata: Equity: $10250.50
```

---

### 2) Jämför saldo och equity

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Saldo:        ${balance:.2f}")
print(f"Equity:       ${equity:.2f}")
print(f"Flytande P/L: ${floating_pl:+.2f}")

# Utdata:
# Saldo:        $10000.00
# Equity:       $10250.50
# Flytande P/L: +$250.50
```

---

### 3) Övervaka marginalnivån

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:        ${equity:.2f}")
    print(f"Marginal:      ${margin:.2f}")
    print(f"Marginalnivå:  {margin_level:.2f}%")

    if margin_level < 100:
        print("WARNING: Låg marginalnivå!")
```

---

## Relaterade metoder

**Metoder för kontovärde:**

* `get_balance()` - Saldo utan öppna positioner
* `get_floating_profit()` - Bara P/L från öppna positioner
* `get_margin()` - Använd marginal
* `get_margin_level()` - Marginalnivå i procent
* `get_account_info()` - Alla kontodata på en gång

**Viktig skillnad:**
```python
# Saldo: Det du började med + stängda affärer
balance = await sugar.get_balance()

# Equity: Saldo + flytande P/L (verklighetskontroll)
equity = await sugar.get_equity()

# Skillnaden är dina öppna positioners P/L
floating = equity - balance
```

---

## Vanliga fallgropar

### 1) Att använda saldo i stället för equity vid marginalkontroller

```python
# FEL - saldot återspeglar inte öppna positioner
balance = await sugar.get_balance()
if balance < 1000:
    print("Lågt kapital")  # Kan vara fel!

# KORREKT - equity visar kontots verkliga värde
equity = await sugar.get_equity()
if equity < 1000:
    print("Lågt kapital")  # Korrekt kontroll
```

### 2) Att inte beakta flytande förluster

```python
# FEL - kontrollerar bara saldot
balance = await sugar.get_balance()
print(f"Jag har ${balance:.2f}")  # Vilseledande om positioner går med förlust

# KORREKT - kontrollera equity för verkligheten
equity = await sugar.get_equity()
print(f"Verkligt värde: ${equity:.2f}")  # Visar den sanna situationen
```

---

## Proffstips

1. **Equity är verkligheten** - Använd alltid equity för kontots aktuella värde

2. **Formel för marginalnivå** - (Equity / Margin) * 100

3. **Håll koll på stop-out** - Brokers stänger positioner när marginalnivån sjunker under en tröskel (vanligtvis 20-50%)

4. **Använd get_account_info()** - Hämta equity, balance, margin på en gång

5. **Följ förändringar i equity** - Övervaka equity över tid för att mäta resultat

---

## 📚 Se även

- [get_balance](get_balance.md) - Hämta kontots aktuella saldo
- [get_floating_profit](get_floating_profit.md) - Hämta aktuell flytande vinst/förlust
- [get_margin_level](get_margin_level.md) - Hämta marginalnivå i procent
