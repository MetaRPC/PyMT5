# Hent spread (`get_spread`)

> **Sugar-metode:** returnerer gjeldende spread (ASK − BID) i prisenheter.

**API-informasjon:**

* **Metode:** `sugar.get_spread(symbol)`
* **Returverdi:** spread som `float` (i prisenheter, ikke pip)
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `Optional[str]` | Nei | `None` | Handelssymbol (f.eks. "EURUSD"). Bruker default_symbol hvis None |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Gjeldende spread (ASK − BID) i prisenheter |

---

## 🏛️ Det viktigste

* **Hva det er:** spread = ASK − BID, brokerens gebyr per handel.
* **Hvorfor du trenger den:** vurdere handelskostnader og velge tidspunkter med lav spread.
* **Formel:** spread (pip) = (ASK − BID) × 10000 (for EURUSD)

---

## ⚡ Under panseret

```
MT5Sugar.get_spread(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Beregning:** Sugar-laget regner ut `tick.ask - tick.bid`

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Når du bruker den

**Kostnadsanalyse** — forstå hva handelen koster

**Velg tidspunkt** — handle når spreaden er lav

**Sammenlign brokere** — sammenlign utførelseskostnader

**Scalping** — avgjørende for kortsiktige strategier

**Risikoberegning** — ta spread med i gevinst og tap

---

## 🔗 Eksempler

### Eksempel 1: sjekk gjeldende spread

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Gjør om til pip

print(f"EURUSD-spread: {spread:.5f}")
print(f"Spread (pip): {spread_pips:.1f}")
# Utdata: Spread (pip): 1.2
```

---

### Eksempel 2: vent på lav spread før handel

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"God spread: {spread_pips:.1f} pip")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spreaden er for høy: {spread_pips:.1f} pip — venter")
```

---

### Eksempel 3: regn ut nullpunkt

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Etter kjøp til ASK må prisen stige med spreaden for å gå i null
breakeven = ask + spread

print(f"Inngang (ASK): {ask:.5f}")
print(f"Spread:        {spread:.5f}")
print(f"Nullpunkt:     {breakeven:.5f}")
print(f"Må bevege seg: {spread * 10000:.1f} pip for gevinst")
```

---

## Relaterte metoder

**Prismetoder:**

* `get_bid()` — BID-pris
* `get_ask()` — ASK-pris
* `get_price_info()` — fullstendige prisdata, inkludert spread
* `get_symbol_info()` — symbolparametere, inkludert typisk spread

**Manuell beregning:**

```python
# Metoden returnerer dette automatisk:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Eller bruk get_spread() direkte:
spread = await sugar.get_spread("EURUSD")
```

---

## Vanlige feil

**Feil 1: prisenheter forveksles med pip**

```python
# FEIL — spread er i prisenheter, ikke pip
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pip")  # Feil! Viser 0.00012, ikke 1.2

# RIKTIG — gjør om til pip
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pip")
```

**Feil 2: spread tas ikke med i gevinstberegningen**

```python
# FEIL — spread ignoreres
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Tar ikke hensyn til spread!

# RIKTIG — spread er allerede med
# Når du kjøper til ASK og selger til BID, er spreaden en automatisk kostnad
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Inkluderer spreadkostnaden
```

---

## Tips

**Tips 1:** varierer med tiden — spreaden øker ved lav likviditet (nyheter, åpning og stenging)

**Tips 2:** lavere er bedre — typisk EURUSD-spread: 0,5–2 pip

**Tips 3:** skjult kostnad — spread betales på hver handel, både ved inngang og utgang

**Tips 4:** ødelegger scalping — høy spread gjør kortsiktig handel ulønnsom

**Tips 5:** bruk `get_price_info()` — hent BID, ASK og spread i ett kall

---

## 📚 Se også

- [get_bid](get_bid.md) — hent BID-pris
- [get_ask](get_ask.md) — hent ASK-pris
- [get_price_info](get_price_info.md) — hent BID, ASK og spread sammen
