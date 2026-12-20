# De ASK-prijs ophalen (`get_ask`)

> **Sugar-methode:** geeft de huidige ASK-prijs voor een symbool terug.

**API-informatie:**

* **Methode:** `sugar.get_ask(symbol)`
* **Geeft terug:** ASK-prijs als `float`
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Invoer / uitvoer

| Invoer | Type | Beschrijving |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Handelssymbool (bijv. "EURUSD"). Gebruikt default_symbol als None |

| Uitvoer | Type | Beschrijving |
|--------|------|-------------|
| `ask` | `float` | Huidige ASK-prijs |

---

## 🏛️ Essentie

* **Wat het is:** ASK-prijs - de prijs waartegen je kunt kopen (lange positie openen / korte positie sluiten).
* **Waarom je het nodig hebt:** lange posities openen, korte posities sluiten, uitvoeringsprijs controleren.
* **Onthoud:** ASK > BID altijd (je betaalt de spread)

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_ask(symbol)
    ↓ roept aan
MT5Service.get_symbol_tick(symbol)
    ↓ roept aan
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC-protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5-terminal
```

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Wanneer te gebruiken

**Lange posities openen** - koop tegen ASK-prijs

**Korte posities sluiten** - uitstapprijs voor korte posities

**Instapkosten berekenen** - ASK + spread

**Spreadbewaking** - ASK - BID

**Ordervalidatie** - verifieer een gunstige prijs

---

## 🔗 Gebruiksvoorbeelden

### 1) Lange positie openen tegen huidige ASK

```python
ask = await sugar.get_ask("EURUSD")
print(f"Lange positie openen tegen ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Positie opent tegen ASK-prijs
```

---

### 2) Totale instapkosten berekenen met spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Kosten: ASK + spread = {ask:.5f}")
```

---

### 3) Wachten op een gunstige ASK-prijs

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Goede prijs! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Gerelateerde methoden

**Prijsmethoden:**

* `get_bid()` - BID-prijs (verkoopprijs)
* `get_spread()` - spread in points
* `get_price_info()` - volledige prijsgegevens
* `wait_for_price()` - wacht op een prijsupdate

**Prijsverbanden:**
```python
# ASK = prijs waartegen je koopt
ask = await sugar.get_ask("EURUSD")

# BID = prijs waartegen je verkoopt
bid = await sugar.get_bid("EURUSD")

# Altijd waar:
assert ask > bid
```

---

## Veelvoorkomende valkuilen

### 1) ASK gebruiken terwijl je BID nodig hebt

```python
# FOUT - ASK gebruiken om een lange positie te sluiten
ask = await sugar.get_ask("EURUSD")
# Lange posities sluiten tegen BID, niet ASK!

# CORRECT - sluit lange posities tegen BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) De spreadkosten vergeten

```python
# FOUT - geen rekening houden met de spread
ask = await sugar.get_ask("EURUSD")
# Om break-even te draaien moet de prijs met de spread bewegen!

# CORRECT - houd rekening met de spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Heb {spread_pips:.1f} pips nodig om break-even te draaien")
```

---

## Pro-tips

1. **ASK voor het openen van lange posities** - je koopt tegen ASK-prijs

2. **ASK voor het sluiten van korte posities** - short-uitstap tegen ASK

3. **Altijd hoger dan BID** - ASK = BID + spread

4. **Spread is je kostenpost** - je moet de spread overwinnen om winst te maken

5. **Gebruik get_price_info()** - haal BID en ASK samen op

---

## 📚 Zie ook

- [get_bid](get_bid.md) - haal de BID-prijs op
- [get_spread](get_spread.md) - haal de bid-ask-spread op
- [get_price_info](get_price_info.md) - haal BID, ASK en spread samen op
