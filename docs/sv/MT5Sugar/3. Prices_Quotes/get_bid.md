# Hämta BID-pris (`get_bid`)

> **Sugar-metod:** Returnerar aktuellt BID-pris för ett symbol.

**API-information:**

* **Metod:** `sugar.get_bid(symbol)`
* **Returnerar:** BID-pris som `float`
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Indata/Utdata

| Indata | Typ | Beskrivning |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Handelssymbol (t.ex. "EURUSD"). Använder default_symbol om None |

| Utdata | Typ | Beskrivning |
|--------|------|-------------|
| `bid` | `float` | Aktuellt BID-pris |

---

## 🏛️ Grunderna

* **Vad det är:** BID-pris - priset du kan sälja till (stänga long / öppna short).
* **Varför du behöver det:** Kontrollera aktuellt marknadspris, beräkna in-/utgångspunkter.
* **Kom ihåg:** BID < ASK alltid (spread = ASK - BID)

---

## ⚡ Under huven

```
MT5Sugar.get_bid(symbol)
    ↓ anropar
MT5Service.get_symbol_tick(symbol)
    ↓ anropar
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Vad som händer:**

1. **Sugar-lagret:** Validerar symbol, extraherar bid-fältet från tick
2. **Service-lagret:** Returnerar en SymbolTick-dataclass
3. **Account-lagret:** gRPC-anrop för att hämta senaste tick
4. **Resultat:** Aktuellt BID-pris

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## När du ska använda den

**Stäng long-positioner** - Sälj till BID-pris

**Öppna short-positioner** - Ingångspris för shorts

**Prisövervakning** - Följ aktuellt marknadspris

**Spread-beräkning** - Jämför BID mot ASK

**Ordervalidering** - Kontrollera om priset är gynnsamt

---

## 🔗 Användningsexempel

### 1) Hämta aktuellt BID-pris

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Utdata: EURUSD BID: 1.08530
```

---

### 2) Kontrollera om priset är gynnsamt innan du stänger long

```python
# Du har en long-position på 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Mål uppnått! Vinst: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Väntar... Aktuell vinst: {profit_pips:.1f} pips")
```

---

### 3) Beräkna spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Konvertera till pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Relaterade metoder

**Prismetoder:**

* `get_ask()` - ASK-pris (köppris)
* `get_spread()` - Spread i points
* `get_price_info()` - Komplett prisdata (BID, ASK, spread, tid)
* `wait_for_price()` - Vänta på prisuppdatering

**BID vs ASK:**

```python
# BID = priset du SÄLJER till (stänga long, öppna short)
bid = await sugar.get_bid("EURUSD")

# ASK = priset du KÖPER till (öppna long, stänga short)
ask = await sugar.get_ask("EURUSD")

# Spread = mäklarens kommission
spread = ask - bid
```

---

## Vanliga fallgropar

### 1) Att använda BID när du behöver ASK

```python
# FEL - att använda BID för att öppna long-position
bid = await sugar.get_bid("EURUSD")
# Long-positioner öppnas till ASK, inte BID!

# KORREKT - använd ASK för att öppna long
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Att inte ange symbol

```python
# FEL - inget standardsymbol inställt
sugar = MT5Sugar(service)  # Inget default_symbol
bid = await sugar.get_bid()  # ValueError!

# KORREKT - ange symbol eller ställ in standard
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Fungerar
# ELLER
bid = await sugar.get_bid("EURUSD")  # Fungerar alltid
```

---

## Proffstips

1. **BID för att stänga long** - Du säljer till BID-pris

2. **BID för att öppna short** - Short-ingång till BID

3. **Alltid lägre än ASK** - BID + spread = ASK

4. **Använd get_price_info()** - Hämta BID, ASK, spread på en gång

5. **Uppdateras i realtid** - Priset ändras vid varje tick

---

## 📚 Se även

- [get_ask](get_ask.md) - Hämta ASK-pris
- [get_spread](get_spread.md) - Hämta bid-ask-spread
- [get_price_info](get_price_info.md) - Hämta BID, ASK och spread tillsammans
