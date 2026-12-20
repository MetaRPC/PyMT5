# ASK ár lekérése (`get_ask`)

> **Sugar metódus:** Egy szimbólum aktuális ASK árát adja vissza.

**API információk:**

* **Metódus:** `sugar.get_ask(symbol)`
* **Visszatér:** ASK ár `float` értékként
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Bemenet / Kimenet

| Bemenet | Típus | Leírás |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Kereskedési szimbólum (pl. „EURUSD”). None esetén a `default_symbol` |

| Kimenet | Típus | Leírás |
|--------|------|-------------|
| `ask` | `float` | Aktuális ASK ár |

---

## 🏛️ Lényeg

* **Mi ez:** ASK ár — az ár, amelyen VEHETSZ (long nyitás / short zárás).
* **Miért kell:** Long pozíció nyitása, short zárása, végrehajtási ár ellenőrzése.
* **Emlékeztető:** ASK > BID mindig (a spreadet fizeted)

---

## ⚡ A motorháztető alatt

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

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Mikor használd

**Long nyitása** — Vétel ASK áron

**Short zárása** — Short kilépési ár

**Belépési költség** — ASK + spread

**Spread monitorozás** — ASK − BID

**Megbízás validálás** — Kedvező ár ellenőrzése

---

## 🔗 Példák

### 1. példa: Long nyitása aktuális ASK-on

```python
ask = await sugar.get_ask("EURUSD")
print(f"Opening long at ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# A pozíció ASK áron nyílik
```

---

### 2. példa: Teljes belépési költség spreaddel

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Cost:   ASK + spread = {ask:.5f}")
```

---

### 3. példa: Várakozás kedvező ASK-ra

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Good price! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Kapcsolódó metódusok

**Ár metódusok:**

* `get_bid()` — BID ár (eladási ár)
* `get_spread()` — Spread pontokban
* `get_price_info()` — Teljes áradat
* `wait_for_price()` — Várakozás árfrissítésre

**Ár összefüggések:**
```python
# ASK = az ár, amelyen VESZEL
ask = await sugar.get_ask("EURUSD")

# BID = az ár, amelyen ELADSZ
bid = await sugar.get_bid("EURUSD")

# Mindig igaz:
assert ask > bid
```

---

## Gyakori buktatók

### 1) ASK használata, amikor BID kell

```python
# HIBÁS — ASK long zárásához
ask = await sugar.get_ask("EURUSD")
# A long pozíciók BID-en záródnak, nem ASK-on!

# HELYES — long zárás BID-en
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) A spread költség elfelejtése

```python
# HIBÁS — spread nincs figyelembe véve
ask = await sugar.get_ask("EURUSD")
# Nullszaldóhoz az árnak a spread mértékével kell mozognia!

# HELYES — spreaddel számolj
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Need {spread_pips:.1f} pips just to break even")
```

---

## Pro tippek

1. **ASK long nyitáshoz** — ASK áron vásárolsz

2. **ASK short záráshoz** — Short kilépés ASK-on

3. **Mindig magasabb, mint a BID** — ASK = BID + spread

4. **A spread a költséged** — Profitért le kell küzdeni a spreadet

5. **Használd a get_price_info()-t** — BID és ASK együtt

---

## 📚 Lásd még

- [get_bid](get_bid.md) — BID ár lekérése
- [get_spread](get_spread.md) — Bid-ask spread
- [get_price_info](get_price_info.md) — BID, ASK és spread együtt