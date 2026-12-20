# Spread lekérése (`get_spread`)

> **Sugar metódus:** Az aktuális spreadet (ASK − BID) áregységben adja vissza.

**API információk:**

* **Metódus:** `sugar.get_spread(symbol)`
* **Visszatér:** Spread `float` értékként (áregységben, nem pipben)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Bemenet / Kimenet

| Bemenet | Típus | Leírás |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Kereskedési szimbólum (pl. „EURUSD”). None esetén a `default_symbol` |

| Kimenet | Típus | Leírás |
|--------|------|-------------|
| `spread` | `float` | Aktuális spread (ASK − BID) áregységben |

---

## 🏛️ Lényeg

* **Mi ez:** Spread = ASK − BID, a bróker díja trade-enként.
* **Miért kell:** Kereskedési költségek felmérése, alacsony spreadű időszakok választása.
* **Képlet:** Spread (pip) = (ASK − BID) × 10000 (EURUSD-nél)

---

## ⚡ A motorháztető alatt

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

**Számítás:** A Sugar réteg kiszámítja: `tick.ask - tick.bid`

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Mikor használd

**Költségelemzés** — Kereskedési díjak megértése

**Időzítés** — Alacsony spreadű periódusok

**Bróker összehasonlítás** — Végrehajtási költségek

**Scalping** — Kritikus rövid távú stratégiáknál

**Kockázatszámítás** — Spread beépítése a P/L-be

---

## 🔗 Példák

### 1. példa: Aktuális spread ellenőrzése

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Pipre váltás

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Output: Spread (pips): 1.2
```

---

### 2. példa: Várakozás alacsony spreadre kereskedés előtt

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Good spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread too high: {spread_pips:.1f} pips - waiting")
```

---

### 3. példa: Nullszaldó ár számítása

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# ASK-on vétel után a spread mértékével kell emelkednie az árnak nullszaldóhoz
breakeven = ask + spread

print(f"Entry (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"Break-even:   {breakeven:.5f}")
print(f"Must move:    {spread * 10000:.1f} pips to profit")
```

---

## Kapcsolódó metódusok

**Ár metódusok:**

* `get_bid()` — BID ár
* `get_ask()` — ASK ár
* `get_price_info()` — Teljes áradat spreaddel együtt
* `get_symbol_info()` — Szimbólum paraméterek, tipikus spread

**Kézi számítás:**

```python
# A metódus ezt automatikusan visszaadja:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Vagy közvetlenül get_spread():
spread = await sugar.get_spread("EURUSD")
```

---

## Gyakori buktatók

### 1) Áregység és pip összekeverése

```python
# HIBÁS — a spread áregységben van, nem pipben
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Téves! 0.00012-t mutat, nem 1.2-t

# HELYES — pipre váltás
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) A spread figyelmen kívül hagyása profit számításnál

```python
# HIBÁS — spread nélkül
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Nem veszi figyelembe a spreadet!

# HELYES — a spread automatikus költség
# ASK-on vétel, BID-en eladás: a spread benne van
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Spread költséggel
```

---

## Pro tippek

1. **Időfüggő** — Alacsony likviditásnál nő (hír, nyitás/zárás)

2. **Minél alacsonyabb, annál jobb** — Tipikus EURUSD spread: 0,5–2 pip

3. **Rejtett költség** — Minden trade-en fizeted, belépésnél és kilépésnél is

4. **Scalping gyilkos** — Magas spread rövid távú kereskedést tesz unprofitálissá

5. **Használd a get_price_info()-t** — BID, ASK, spread egy hívásban

---

## 📚 Lásd még

- [get_bid](get_bid.md) — BID ár lekérése
- [get_ask](get_ask.md) — ASK ár lekérése
- [get_price_info](get_price_info.md) — BID, ASK és spread együtt