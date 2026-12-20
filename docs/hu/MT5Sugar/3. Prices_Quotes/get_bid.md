# BID ár lekérése (`get_bid`)

> **Sugar metódus:** Egy szimbólum aktuális BID árát adja vissza.

**API információk:**

* **Metódus:** `sugar.get_bid(symbol)`
* **Visszatér:** BID ár `float` értékként
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Bemenet / Kimenet

| Bemenet | Típus | Leírás |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Kereskedési szimbólum (pl. „EURUSD”). None esetén a `default_symbol` |

| Kimenet | Típus | Leírás |
|--------|------|-------------|
| `bid` | `float` | Aktuális BID ár |

---

## 🏛️ Lényeg

* **Mi ez:** BID ár — az ár, amelyen ELADHATSZ (long zárás / short nyitás).
* **Miért kell:** Piaci ár ellenőrzése, belépési/kilépési pontok számítása.
* **Emlékeztető:** BID < ASK mindig (spread = ASK − BID)

---

## ⚡ A motorháztető alatt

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

**Mi történik:**

1. **Sugar réteg:** Validálja a szimbólumot, kinyeri a bid mezőt a tickből
2. **Service réteg:** SymbolTick dataclass-t ad vissza
3. **Account réteg:** gRPC hívás az utolsó tickhez
4. **Eredmény:** Aktuális BID ár

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Mikor használd

**Long zárása** — Eladás BID áron

**Short nyitása** — Short belépési ár

**Ármonitorozás** — Piaci ár követése

**Spread számítás** — BID vs ASK összehasonlítás

**Megbízás validálás** — Kedvező-e az ár

---

## 🔗 Példák

### 1. példa: Aktuális BID ár

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Output: EURUSD BID: 1.08530
```

---

### 2. példa: Kedvező ár long zárása előtt

```python
# Long pozíciód van 1.08000-n
entry_price = 1.08000
target_profit = 50  # pip

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Target reached! Profit: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Waiting... Current profit: {profit_pips:.1f} pips")
```

---

### 3. példa: Spread számítása

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Pipre váltás

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Kapcsolódó metódusok

**Ár metódusok:**

* `get_ask()` — ASK ár (vételi ár)
* `get_spread()` — Spread pontokban
* `get_price_info()` — Teljes áradat (BID, ASK, spread, idő)
* `wait_for_price()` — Várakozás árfrissítésre

**BID vs ASK:**

```python
# BID = az ár, amelyen ELADSZ (long zárás, short nyitás)
bid = await sugar.get_bid("EURUSD")

# ASK = az ár, amelyen VESZEL (long nyitás, short zárás)
ask = await sugar.get_ask("EURUSD")

# Spread = bróker jutaléka
spread = ask - bid
```

---

## Gyakori buktatók

### 1) BID használata, amikor ASK kell

```python
# HIBÁS — BID long nyitásához
bid = await sugar.get_bid("EURUSD")
# A long pozíciók ASK-on nyílnak, nem BID-en!

# HELYES — ASK long nyitáshoz
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Szimbólum megadása nélkül

```python
# HIBÁS — nincs default szimbólum
sugar = MT5Sugar(service)  # Nincs default_symbol
bid = await sugar.get_bid()  # ValueError!

# HELYES — adj meg szimbólumot vagy állíts defaultot
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Működik
# VAGY
bid = await sugar.get_bid("EURUSD")  # Mindig működik
```

---

## Pro tippek

1. **BID long záráshoz** — BID áron adsz el

2. **BID short nyitáshoz** — Short belépés BID-en

3. **Mindig alacsonyabb, mint az ASK** — BID + spread = ASK

4. **Használd a get_price_info()-t** — BID, ASK, spread egyszerre

5. **Valós időben frissül** — Az ár minden tickkel változik

---

## 📚 Lásd még

- [get_ask](get_ask.md) — ASK ár lekérése
- [get_spread](get_spread.md) — Bid-ask spread
- [get_price_info](get_price_info.md) — BID, ASK és spread együtt