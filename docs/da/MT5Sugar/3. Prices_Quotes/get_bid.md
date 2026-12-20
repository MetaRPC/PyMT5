# Hent BID-kurs (`get_bid`)

> **Sugar-metode:** Returnerer den aktuelle BID-kurs for et symbol.

**API-information:**

* **Metode:** `sugar.get_bid(symbol)`
* **Returnerer:** BID-kurs som `float`
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Input / Output

| Input | Type | Beskrivelse |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Handelssymbol (f.eks. "EURUSD"). Bruger default_symbol hvis None |

| Output | Type | Beskrivelse |
|--------|------|-------------|
| `bid` | `float` | Aktuel BID-kurs |

---

## 🏛️ Det væsentlige

* **Hvad det er:** BID-kurs - den kurs, du kan SÆLGE til (lukke long / åbne short).
* **Hvorfor du har brug for det:** Kontrollere den aktuelle markedskurs, beregne indgangs-/udgangspunkter.
* **Husk:** BID < ASK altid (spread = ASK - BID)

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_bid(symbol)
    ↓ kalder
MT5Service.get_symbol_tick(symbol)
    ↓ kalder
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Hvad der sker:**

1. **Sugar-lag:** Validerer symbol, udtrækker bid-feltet fra tick
2. **Service-lag:** Returnerer SymbolTick-dataclass
3. **Account-lag:** gRPC-kald for at hente seneste tick
4. **Resultat:** Aktuel BID-kurs

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Hvornår skal det bruges

**Luk long-positioner** - Sælg til BID-kurs

**Åbn short-positioner** - Indgangskurs for shorts

**Kursovervågning** - Følg den aktuelle markedskurs

**Spread-beregning** - Sammenlign BID og ASK

**Ordrevalidering** - Kontrollér, om kursen er gunstig

---

## 🔗 Anvendelseseksempler

### 1) Hent den aktuelle BID-kurs

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Output: EURUSD BID: 1.08530
```

---

### 2) Kontrollér, om kursen er gunstig, før en long lukkes

```python
# Du har en long-position på 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Mål nået! Profit: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Venter... Aktuel profit: {profit_pips:.1f} pips")
```

---

### 3) Beregn spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Konvertér til pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Relaterede metoder

**Kursmetoder:**

* `get_ask()` - ASK-kurs (købskurs)
* `get_spread()` - Spread i points
* `get_price_info()` - Komplette kursdata (BID, ASK, spread, tid)
* `wait_for_price()` - Vent på kursopdatering

**BID vs. ASK:**

```python
# BID = kursen du SÆLGER til (luk long, åbn short)
bid = await sugar.get_bid("EURUSD")

# ASK = kursen du KØBER til (åbn long, luk short)
ask = await sugar.get_ask("EURUSD")

# Spread = brokerens kommission
spread = ask - bid
```

---

## Almindelige faldgruber

### 1) Bruger BID, når du har brug for ASK

```python
# FORKERT - bruger BID til at åbne long-position
bid = await sugar.get_bid("EURUSD")
# Long-positioner åbnes til ASK, ikke BID!

# KORREKT - brug ASK til at åbne longs
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Angiver ikke symbol

```python
# FORKERT - intet default-symbol sat
sugar = MT5Sugar(service)  # Ingen default_symbol
bid = await sugar.get_bid()  # ValueError!

# KORREKT - angiv symbol eller sæt default
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Virker
# ELLER
bid = await sugar.get_bid("EURUSD")  # Virker altid
```

---

## Pro-tips

1. **BID til at lukke longs** - Du sælger til BID-kurs

2. **BID til at åbne shorts** - Short-indgang til BID

3. **Altid lavere end ASK** - BID + spread = ASK

4. **Brug get_price_info()** - Hent BID, ASK, spread på én gang

5. **Opdateres i realtid** - Kursen ændres ved hvert tick

---

## 📚 Se også

- [get_ask](get_ask.md) - Hent ASK-kurs
- [get_spread](get_spread.md) - Hent bid-ask-spread
- [get_price_info](get_price_info.md) - Hent BID, ASK og spread samlet
