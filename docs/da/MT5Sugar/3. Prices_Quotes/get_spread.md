# Hent spread (`get_spread`)

> **Sugar-metode:** Returnerer den aktuelle spread (ASK - BID) i kursenheder.

**API-information:**

* **Metode:** `sugar.get_spread(symbol)`
* **Returnerer:** Spread som `float` (i kursenheder, ikke pips)
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Input / Output

| Input | Type | Beskrivelse |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Handelssymbol (f.eks. "EURUSD"). Bruger default_symbol hvis None |

| Output | Type | Beskrivelse |
|--------|------|-------------|
| `spread` | `float` | Aktuel spread (ASK - BID) i kursenheder |

---

## 🏛️ Det væsentlige

* **Hvad det er:** Spread = ASK - BID, brokerens gebyr pr. handel.
* **Hvorfor du har brug for det:** Vurdere handelsomkostninger, vælge tidspunkter med lav spread.
* **Formel:** Spread (pips) = (ASK - BID) × 10000 (for EURUSD)

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_spread(symbol)
    ↓ kalder
MT5Service.get_symbol_tick(symbol)
    ↓ kalder
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Beregning:** Sugar-laget beregner `tick.ask - tick.bid`

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Hvornår skal det bruges

**Omkostningsanalyse** - Forstå handelsgebyrer

**Timing af handler** - Vælg perioder med lav spread

**Broker-sammenligning** - Sammenlign udførelsesomkostninger

**Scalping** - Afgørende for kortsigtede strategier

**Risikoberegning** - Medregn spread i P/L

---

## 🔗 Anvendelseseksempler

### 1) Kontrollér den aktuelle spread

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Konvertér til pips

print(f"EURUSD spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Output: Spread (pips): 1.2
```

---

### 2) Vent på lav spread før handel

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"God spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread for høj: {spread_pips:.1f} pips - venter")
```

---

### 3) Beregn break-even-kurs

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Efter køb til ASK skal kursen stige med spread for at gå i nul
breakeven = ask + spread

print(f"Indgang (ASK): {ask:.5f}")
print(f"Spread:        {spread:.5f}")
print(f"Break-even:    {breakeven:.5f}")
print(f"Skal bevæge sig: {spread * 10000:.1f} pips for at tjene")
```

---

## Relaterede metoder

**Kursmetoder:**

* `get_bid()` - BID-kurs
* `get_ask()` - ASK-kurs
* `get_price_info()` - Komplette kursdata inkl. spread
* `get_symbol_info()` - Symbolparametre inkl. typisk spread

**Manuel beregning:**

```python
# Metoden returnerer dette automatisk:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Eller brug get_spread() direkte:
spread = await sugar.get_spread("EURUSD")
```

---

## Almindelige faldgruber

### 1) Forveksler kursenheder med pips

```python
# FORKERT - spread er i kursenheder, ikke pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Forkert! Viser 0.00012, ikke 1.2

# KORREKT - konvertér til pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) Tager ikke højde for spread i profitberegninger

```python
# FORKERT - ignorerer spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Tager ikke højde for spread!

# KORREKT - spread allerede medregnet
# Når du køber til ASK og sælger til BID, er spread en automatisk omkostning
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Inkluderer spread-omkostning
```

---

## Pro-tips

1. **Varierer efter tidspunkt** - Spread stiger under lav likviditet (nyheder, markedsåbning/-lukning)

2. **Lavere er bedre** - Typisk EURUSD-spread: 0.5-2 pips

3. **Skjult omkostning** - Spread betales ved hver handel, både indgang og udgang

4. **Scalping-dræber** - Høj spread gør kortsigtet handel urentabel

5. **Brug get_price_info()** - Hent BID, ASK og spread i ét kald

---

## 📚 Se også

- [get_bid](get_bid.md) - Hent BID-kurs
- [get_ask](get_ask.md) - Hent ASK-kurs
- [get_price_info](get_price_info.md) - Hent BID, ASK og spread samlet
