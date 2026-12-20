# Hämta spread (`get_spread`)

> **Sugar-metod:** Returnerar aktuellt spread (ASK - BID) i prisenheter.

**API-information:**

* **Metod:** `sugar.get_spread(symbol)`
* **Returnerar:** Spread som `float` (i prisenheter, inte pips)
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Indata/Utdata

| Indata | Typ | Beskrivning |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Handelssymbol (t.ex. "EURUSD"). Använder default_symbol om None |

| Utdata | Typ | Beskrivning |
|--------|------|-------------|
| `spread` | `float` | Aktuellt spread (ASK - BID) i prisenheter |

---

## 🏛️ Grunderna

* **Vad det är:** Spread = ASK - BID, mäklarens avgift per affär.
* **Varför du behöver det:** Bedöma handelskostnader, välja tider med låg spread.
* **Formel:** Spread (pips) = (ASK - BID) × 10000 (för EURUSD)

---

## ⚡ Under huven

```
MT5Sugar.get_spread(symbol)
    ↓ anropar
MT5Service.get_symbol_tick(symbol)
    ↓ anropar
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Beräkning:** Sugar-lagret beräknar `tick.ask - tick.bid`

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## När du ska använda den

**Kostnadsanalys** - Förstå handelsavgifter

**Timing av affärer** - Välj perioder med låg spread

**Jämförelse av mäklare** - Jämför exekveringskostnader

**Scalping** - Kritiskt för kortsiktiga strategier

**Riskberäkning** - Räkna in spreaden i P/L

---

## 🔗 Användningsexempel

### 1) Kontrollera aktuellt spread

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Konvertera till pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Utdata: Spread (pips): 1.2
```

---

### 2) Vänta på låg spread innan du handlar

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Bra spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread för hög: {spread_pips:.1f} pips - väntar")
```

---

### 3) Beräkna break-even-pris

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Efter köp till ASK måste priset stiga med spreaden för att gå plus minus noll
breakeven = ask + spread

print(f"Ingång (ASK): {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"Break-even:   {breakeven:.5f}")
print(f"Måste röra:   {spread * 10000:.1f} pips för vinst")
```

---

## Relaterade metoder

**Prismetoder:**

* `get_bid()` - BID-pris
* `get_ask()` - ASK-pris
* `get_price_info()` - Komplett prisdata inklusive spread
* `get_symbol_info()` - Symbolparametrar inklusive typisk spread

**Manuell beräkning:**

```python
# Metoden returnerar detta automatiskt:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Eller använd get_spread() direkt:
spread = await sugar.get_spread("EURUSD")
```

---

## Vanliga fallgropar

### 1) Att förväxla prisenheter med pips

```python
# FEL - spread är i prisenheter, inte pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Fel! Visar 0.00012, inte 1.2

# KORREKT - konvertera till pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) Att inte ta hänsyn till spread i vinstberäkningar

```python
# FEL - att ignorera spreaden
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Tar inte hänsyn till spread!

# KORREKT - spreaden redan inräknad
# När du köper till ASK och säljer till BID är spreaden en automatisk kostnad
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Inkluderar spread-kostnad
```

---

## Proffstips

1. **Varierar över tid** - Spread ökar vid låg likviditet (nyheter, marknadsöppning/-stängning)

2. **Lägre är bättre** - Typisk EURUSD-spread: 0,5-2 pips

3. **Dold kostnad** - Spread betalas på varje affär, både ingång och utgång

4. **Scalping-dödare** - Hög spread gör kortsiktig handel olönsam

5. **Använd get_price_info()** - Hämta BID, ASK och spread i ett anrop

---

## 📚 Se även

- [get_bid](get_bid.md) - Hämta BID-pris
- [get_ask](get_ask.md) - Hämta ASK-pris
- [get_price_info](get_price_info.md) - Hämta BID, ASK och spread tillsammans
