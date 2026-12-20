# Hent ASK-pris (`get_ask`)

> **Sugar-metode:** returnerer gjeldende ASK-pris for et symbol.

**API-informasjon:**

* **Metode:** `sugar.get_ask(symbol)`
* **Returverdi:** ASK-pris som `float`
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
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
| `float` | Gjeldende ASK-pris |

---

## 🏛️ Det viktigste

* **Hva det er:** ASK-pris — prisen du kan KJØPE til (åpne long / lukke short).
* **Hvorfor du trenger den:** åpne long-posisjoner, lukke short-posisjoner og sjekke utførelsesprisen.
* **Husk:** ASK > BID alltid (du betaler spreaden)

---

## ⚡ Under panseret

```
MT5Sugar.get_ask(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Når du bruker den

**Åpne long-posisjoner** — kjøp til ASK-pris

**Lukke short-posisjoner** — utgangspris for short

**Regn ut inngangskostnad** — ASK + spread

**Overvåk spread** — ASK − BID

**Valider ordrer** — sjekk at prisen er gunstig

---

## 🔗 Eksempler

### Eksempel 1: åpne long-posisjon til gjeldende ASK

```python
ask = await sugar.get_ask("EURUSD")
print(f"Åpner long til ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Posisjonen åpnes til ASK-pris
```

---

### Eksempel 2: regn ut total inngangskostnad med spread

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

### Eksempel 3: vent på gunstig ASK-pris

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"God pris! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Relaterte metoder

**Prismetoder:**

* `get_bid()` — BID-pris (salgspris)
* `get_spread()` — spread i punkter
* `get_price_info()` — fullstendige prisdata
* `wait_for_price()` — vent på prisoppdatering

**Prissammenhenger:**
```python
# ASK = prisen du KJØPER til
ask = await sugar.get_ask("EURUSD")

# BID = prisen du SELGER til
bid = await sugar.get_bid("EURUSD")

# Alltid sant:
assert ask > bid
```

---

## Vanlige feil

**Feil 1: ASK brukes når du trenger BID**

```python
# FEIL — bruker ASK for å lukke long
ask = await sugar.get_ask("EURUSD")
# Long-posisjoner lukkes til BID, ikke ASK!

# RIKTIG — lukk long til BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

**Feil 2: spreadkostnaden glemmes**

```python
# FEIL — spreadkostnaden er ikke med
ask = await sugar.get_ask("EURUSD")
# For å gå i null må prisen bevege seg like mye som spreaden!

# RIKTIG — ta spread med i regnestykket
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Trenger {spread_pips:.1f} pip bare for å gå i null")
```

---

## Tips

**Tips 1:** ASK for å åpne long — du kjøper til ASK-pris

**Tips 2:** ASK for å lukke short — short avsluttes til ASK

**Tips 3:** alltid høyere enn BID — ASK = BID + spread

**Tips 4:** spreaden er kostnaden din — du må overvinne spreaden for å tjene

**Tips 5:** bruk `get_price_info()` — hent BID og ASK sammen

---

## 📚 Se også

- [get_bid](get_bid.md) — hent BID-pris
- [get_spread](get_spread.md) — hent spread mellom bid og ask
- [get_price_info](get_price_info.md) — hent BID, ASK og spread sammen
