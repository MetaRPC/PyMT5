# De spread ophalen (`get_spread`)

> **Sugar-methode:** geeft de huidige spread (ASK - BID) in prijseenheden terug.

**API-informatie:**

* **Methode:** `sugar.get_spread(symbol)`
* **Geeft terug:** spread als `float` (in prijseenheden, niet in pips)
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Invoer / uitvoer

| Invoer | Type | Beschrijving |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Handelssymbool (bijv. "EURUSD"). Gebruikt default_symbol als None |

| Uitvoer | Type | Beschrijving |
|--------|------|-------------|
| `spread` | `float` | Huidige spread (ASK - BID) in prijseenheden |

---

## 🏛️ Essentie

* **Wat het is:** Spread = ASK - BID, de vergoeding van de broker per transactie.
* **Waarom je het nodig hebt:** handelskosten inschatten, momenten met lage spread kiezen.
* **Formule:** spread (pips) = (ASK - BID) × 10000 (voor EURUSD)

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_spread(symbol)
    ↓ roept aan
MT5Service.get_symbol_tick(symbol)
    ↓ roept aan
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC-protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5-terminal
```

**Berekening:** de Sugar-laag berekent `tick.ask - tick.bid`

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Wanneer te gebruiken

**Kostenanalyse** - begrijp de handelskosten

**Timing van transacties** - kies periodes met lage spread

**Brokervergelijking** - vergelijk uitvoeringskosten

**Scalping** - cruciaal voor kortetermijnstrategieën

**Risicoberekening** - verwerk de spread in de P/L

---

## 🔗 Gebruiksvoorbeelden

### 1) Huidige spread controleren

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Omrekenen naar pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Uitvoer: Spread (pips): 1.2
```

---

### 2) Wachten op een lage spread vóór het handelen

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Goede spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread te hoog: {spread_pips:.1f} pips - wachten")
```

---

### 3) Break-evenprijs berekenen

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Na het kopen tegen ASK moet de prijs met de spread stijgen om break-even te draaien
breakeven = ask + spread

print(f"Instap (ASK):  {ask:.5f}")
print(f"Spread:        {spread:.5f}")
print(f"Break-even:    {breakeven:.5f}")
print(f"Moet bewegen:  {spread * 10000:.1f} pips om winst te maken")
```

---

## Gerelateerde methoden

**Prijsmethoden:**

* `get_bid()` - BID-prijs
* `get_ask()` - ASK-prijs
* `get_price_info()` - volledige prijsgegevens inclusief spread
* `get_symbol_info()` - symboolparameters inclusief typische spread

**Handmatige berekening:**

```python
# De methode geeft dit automatisch terug:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Of gebruik get_spread() rechtstreeks:
spread = await sugar.get_spread("EURUSD")
```

---

## Veelvoorkomende valkuilen

### 1) Prijseenheden met pips verwarren

```python
# FOUT - spread is in prijseenheden, niet in pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Fout! Toont 0.00012, niet 1.2

# CORRECT - reken om naar pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) De spread niet meerekenen in winstberekeningen

```python
# FOUT - de spread negeren
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Houdt geen rekening met de spread!

# CORRECT - spread al meegerekend
# Als je koopt tegen ASK en verkoopt tegen BID, is de spread een automatische kostenpost
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Bevat de spreadkosten
```

---

## Pro-tips

1. **Varieert per tijdstip** - spread stijgt bij lage liquiditeit (nieuws, opening/sluiting van de markt)

2. **Lager is beter** - typische EURUSD-spread: 0,5-2 pips

3. **Verborgen kosten** - de spread wordt bij elke transactie betaald, zowel instap als uitstap

4. **Scalping-killer** - een hoge spread maakt kortetermijnhandel onrendabel

5. **Gebruik get_price_info()** - haal BID, ASK en spread in één aanroep op

---

## 📚 Zie ook

- [get_bid](get_bid.md) - haal de BID-prijs op
- [get_ask](get_ask.md) - haal de ASK-prijs op
- [get_price_info](get_price_info.md) - haal BID, ASK en spread samen op
