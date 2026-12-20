# Hämta ASK-pris (`get_ask`)

> **Sugar-metod:** Returnerar aktuellt ASK-pris för ett symbol.

**API-information:**

* **Metod:** `sugar.get_ask(symbol)`
* **Returnerar:** ASK-pris som `float`
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Indata/Utdata

| Indata | Typ | Beskrivning |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Handelssymbol (t.ex. "EURUSD"). Använder default_symbol om None |

| Utdata | Typ | Beskrivning |
|--------|------|-------------|
| `ask` | `float` | Aktuellt ASK-pris |

---

## 🏛️ Grunderna

* **Vad det är:** ASK-pris - priset du kan köpa till (öppna long / stänga short).
* **Varför du behöver det:** Öppna long-positioner, stänga short-positioner, kontrollera exekveringspris.
* **Kom ihåg:** ASK > BID alltid (du betalar spreaden)

---

## ⚡ Under huven

```
MT5Sugar.get_ask(symbol)
    ↓ anropar
MT5Service.get_symbol_tick(symbol)
    ↓ anropar
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## När du ska använda den

**Öppna long-positioner** - Köp till ASK-pris

**Stäng short-positioner** - Utgångspris för shorts

**Beräkna ingångskostnad** - ASK + spread

**Spread-övervakning** - ASK - BID

**Ordervalidering** - Verifiera gynnsamt pris

---

## 🔗 Användningsexempel

### 1) Öppna long-position till aktuellt ASK

```python
ask = await sugar.get_ask("EURUSD")
print(f"Öppnar long till ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Position öppnas till ASK-pris
```

---

### 2) Beräkna total ingångskostnad med spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Kostnad: ASK + spread = {ask:.5f}")
```

---

### 3) Vänta på gynnsamt ASK-pris

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Bra pris! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Relaterade metoder

**Prismetoder:**

* `get_bid()` - BID-pris (säljpris)
* `get_spread()` - Spread i points
* `get_price_info()` - Komplett prisdata
* `wait_for_price()` - Vänta på prisuppdatering

**Prisförhållanden:**
```python
# ASK = priset du KÖPER till
ask = await sugar.get_ask("EURUSD")

# BID = priset du SÄLJER till
bid = await sugar.get_bid("EURUSD")

# Alltid sant:
assert ask > bid
```

---

## Vanliga fallgropar

### 1) Att använda ASK när du behöver BID

```python
# FEL - att använda ASK för att stänga long
ask = await sugar.get_ask("EURUSD")
# Long-positioner stängs till BID, inte ASK!

# KORREKT - stäng long till BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Att glömma spread-kostnaden

```python
# FEL - att inte ta hänsyn till spreaden
ask = await sugar.get_ask("EURUSD")
# För att gå plus minus noll måste priset röra sig med spreadens belopp!

# KORREKT - räkna in spreaden
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Behöver {spread_pips:.1f} pips bara för att gå plus minus noll")
```

---

## Proffstips

1. **ASK för att öppna long** - Du köper till ASK-pris

2. **ASK för att stänga short** - Short-utgång till ASK

3. **Alltid högre än BID** - ASK = BID + spread

4. **Spreaden är din kostnad** - Måste övervinna spreaden för att gå med vinst

5. **Använd get_price_info()** - Hämta BID och ASK tillsammans

---

## 📚 Se även

- [get_bid](get_bid.md) - Hämta BID-pris
- [get_spread](get_spread.md) - Hämta bid-ask-spread
- [get_price_info](get_price_info.md) - Hämta BID, ASK och spread tillsammans
