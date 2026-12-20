# Hent ASK-kurs (`get_ask`)

> **Sugar-metode:** Returnerer den aktuelle ASK-kurs for et symbol.

**API-information:**

* **Metode:** `sugar.get_ask(symbol)`
* **Returnerer:** ASK-kurs som `float`
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Input / Output

| Input | Type | Beskrivelse |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Handelssymbol (f.eks. "EURUSD"). Bruger default_symbol hvis None |

| Output | Type | Beskrivelse |
|--------|------|-------------|
| `ask` | `float` | Aktuel ASK-kurs |

---

## 🏛️ Det væsentlige

* **Hvad det er:** ASK-kurs - den kurs, du kan KØBE til (åbne long / lukke short).
* **Hvorfor du har brug for det:** Åbne long-positioner, lukke short-positioner, kontrollere udførelseskurs.
* **Husk:** ASK > BID altid (du betaler spread)

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_ask(symbol)
    ↓ kalder
MT5Service.get_symbol_tick(symbol)
    ↓ kalder
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Hvornår skal det bruges

**Åbn long-positioner** - Køb til ASK-kurs

**Luk short-positioner** - Udgangskurs for shorts

**Beregn indgangsomkostning** - ASK + spread

**Spread-overvågning** - ASK - BID

**Ordrevalidering** - Bekræft en gunstig kurs

---

## 🔗 Anvendelseseksempler

### 1) Åbn long-position til aktuel ASK

```python
ask = await sugar.get_ask("EURUSD")
print(f"Åbner long til ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Positionen åbnes til ASK-kurs
```

---

### 2) Beregn den samlede indgangsomkostning med spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Omkostning: ASK + spread = {ask:.5f}")
```

---

### 3) Vent på en gunstig ASK-kurs

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"God kurs! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Relaterede metoder

**Kursmetoder:**

* `get_bid()` - BID-kurs (salgskurs)
* `get_spread()` - Spread i points
* `get_price_info()` - Komplette kursdata
* `wait_for_price()` - Vent på kursopdatering

**Kurssammenhænge:**
```python
# ASK = kursen du KØBER til
ask = await sugar.get_ask("EURUSD")

# BID = kursen du SÆLGER til
bid = await sugar.get_bid("EURUSD")

# Altid sandt:
assert ask > bid
```

---

## Almindelige faldgruber

### 1) Bruger ASK, når du har brug for BID

```python
# FORKERT - bruger ASK til at lukke long
ask = await sugar.get_ask("EURUSD")
# Long-positioner lukkes til BID, ikke ASK!

# KORREKT - luk longs til BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Glemmer spread-omkostningen

```python
# FORKERT - tager ikke højde for spread
ask = await sugar.get_ask("EURUSD")
# For at gå i nul skal kursen bevæge sig med spread-beløbet!

# KORREKT - medregn spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Kræver {spread_pips:.1f} pips bare for at gå i nul")
```

---

## Pro-tips

1. **ASK til at åbne longs** - Du køber til ASK-kurs

2. **ASK til at lukke shorts** - Short-udgang til ASK

3. **Altid højere end BID** - ASK = BID + spread

4. **Spread er din omkostning** - Du skal overvinde spread for at tjene

5. **Brug get_price_info()** - Hent BID og ASK samtidig

---

## 📚 Se også

- [get_bid](get_bid.md) - Hent BID-kurs
- [get_spread](get_spread.md) - Hent bid-ask-spread
- [get_price_info](get_price_info.md) - Hent BID, ASK og spread samlet
