# Hent BID-pris (`get_bid`)

> **Sugar-metode:** returnerer gjeldende BID-pris for et symbol.

**API-informasjon:**

* **Metode:** `sugar.get_bid(symbol)`
* **Returverdi:** BID-pris som `float`
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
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
| `float` | Gjeldende BID-pris |

---

## 🏛️ Det viktigste

* **Hva det er:** BID-pris — prisen du kan SELGE til (lukke long / åpne short).
* **Hvorfor du trenger den:** sjekke gjeldende markedspris og regne ut inn- og utgangspunkter.
* **Husk:** BID < ASK alltid (spread = ASK − BID)

---

## ⚡ Under panseret

```
MT5Sugar.get_bid(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Hva som skjer:**

1. **Sugar-laget:** validerer symbolet og henter bid-feltet fra ticken
2. **Service-laget:** returnerer SymbolTick-dataklassen
3. **Account-laget:** gRPC-kall som henter siste tick
4. **Resultat:** gjeldende BID-pris

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Når du bruker den

**Lukke long-posisjoner** — selg til BID-pris

**Åpne short-posisjoner** — inngangspris for short

**Prisovervåking** — følg gjeldende markedspris

**Spreadberegning** — sammenlign BID og ASK

**Ordrevalidering** — sjekk om prisen er gunstig

---

## 🔗 Eksempler

### Eksempel 1: hent gjeldende BID-pris

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Utdata: EURUSD BID: 1.08530
```

---

### Eksempel 2: sjekk om prisen er gunstig før du lukker long

```python
# Du har en long-posisjon på 1.08000
entry_price = 1.08000
target_profit = 50  # pip

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Målet er nådd! Fortjeneste: {profit_pips:.1f} pip")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Venter... Gjeldende fortjeneste: {profit_pips:.1f} pip")
```

---

### Eksempel 3: regn ut spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Gjør om til pip

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pip")
```

---

## Relaterte metoder

**Prismetoder:**

* `get_ask()` — ASK-pris (kjøpspris)
* `get_spread()` — spread i punkter
* `get_price_info()` — fullstendige prisdata (BID, ASK, spread, tid)
* `wait_for_price()` — vent på prisoppdatering

**BID mot ASK:**

```python
# BID = prisen du SELGER til (lukke long, åpne short)
bid = await sugar.get_bid("EURUSD")

# ASK = prisen du KJØPER til (åpne long, lukke short)
ask = await sugar.get_ask("EURUSD")

# Spread = brokerens gebyr
spread = ask - bid
```

---

## Vanlige feil

**Feil 1: BID brukes når du trenger ASK**

```python
# FEIL — bruker BID for å åpne long
bid = await sugar.get_bid("EURUSD")
# Long-posisjoner åpnes til ASK, ikke BID!

# RIKTIG — bruk ASK for å åpne long
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

**Feil 2: symbol er ikke angitt**

```python
# FEIL — ingen standardsymbol er satt
sugar = MT5Sugar(service)  # ingen default_symbol
bid = await sugar.get_bid()  # ValueError!

# RIKTIG — angi symbol, eller sett standard
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # virker
# ELLER
bid = await sugar.get_bid("EURUSD")  # virker alltid
```

---

## Tips

**Tips 1:** BID for å lukke long — du selger til BID-pris

**Tips 2:** BID for å åpne short — short går inn til BID

**Tips 3:** alltid lavere enn ASK — BID + spread = ASK

**Tips 4:** bruk `get_price_info()` — hent BID, ASK og spread på én gang

**Tips 5:** oppdateres i sanntid — prisen endres for hver tick

---

## 📚 Se også

- [get_ask](get_ask.md) — hent ASK-pris
- [get_spread](get_spread.md) — hent spread mellom bid og ask
- [get_price_info](get_price_info.md) — hent BID, ASK og spread sammen
