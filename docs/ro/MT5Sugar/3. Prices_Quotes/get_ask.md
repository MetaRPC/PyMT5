# Citirea prețului Ask (`get_ask`)

> **Metodă MT5Sugar:** citește prețul Ask din ultima cotație disponibilă pentru simbol.

**Informații despre API**

* **Metodă:** `sugar.get_ask(symbol)`
* **Rezultat:** Prețul Ask ca `float`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Parametri și rezultat

| Parametru | Tip | Descriere |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Numele simbolului, de exemplu `EURUSD`. Cu `None`, se folosește `default_symbol`. |

| Rezultat | Tip | Descriere |
|--------|------|-------------|
| `ask` | `float` | Prețul Ask. |

---

## 🏛️ Comportament

* **Ce reprezintă:** cotația de cumpărare, folosită ca referință când deschizi o poziție de cumpărare sau închizi una de vânzare.
* **La ce folosește:** estimarea prețului de intrare sau de ieșire înainte de trimiterea ordinului.
* **Relația cu Bid:** spreadul este diferența `Ask − Bid`.

---

## ⚡ Implementare

```
MT5Sugar.get_ask(symbol)
    ↓ apelează
MT5Service.get_symbol_tick(symbol)
    ↓ apelează
MT5Account.symbol_info_tick(symbol)
    ↓ trimite cererea gRPC
MarketInfoService.SymbolInfoTick()
    ↓ terminalul MT5
```

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:501`
- MT5Service: `src/pymt5/mt5_service.py:560`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:1165`

---

## Când se folosește

**Deschiderea pozițiilor de cumpărare** — Ask este cotația de referință la cumpărare.

**Închiderea pozițiilor de vânzare** — urmărește Ask ca preț de referință la ieșire.

**Estimarea prețului de intrare** — citește cotația disponibilă înaintea ordinului.

**Monitorizarea spreadului** — compară Ask și Bid din același tick.

**Verificarea unui prag de preț** — compară Ask cu un nivel stabilit în aplicație.

---

## 🔗 Exemple

### 1. Citirea Ask înainte de un ordin de cumpărare

```python
ask = await sugar.get_ask("EURUSD")
print(f"Preț Ask înainte de trimitere: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Prețul executării poate diferi de cotația citită anterior
```

---

### 2. Citirea cotațiilor și a spreadului la intrare

```python
price = await sugar.get_price_info("EURUSD")
bid = price.bid
ask = price.ask
spread = price.spread

print(f"Preț Bid: {bid:.5f}")
print(f"Preț Ask: {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Preț de referință la cumpărare: {ask:.5f}")
```

---

### 3. Așteptarea unui preț Ask sub prag

```python
import asyncio

max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Prețul Ask a atins pragul: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Metode conexe

**Metode pentru cotații:**

* `get_bid()` — cotația Bid pentru vânzare.
* `get_spread()` — spreadul în unități de preț.
* `get_price_info()` — Bid, Ask, spread și ora aceluiași tick.
* `wait_for_price()` — citește o cotație cu termen de așteptare configurabil.

**Relația dintre cotații**
```python
# Ask este cotația de referință la cumpărare
price = await sugar.get_price_info("EURUSD")
ask = price.ask

# Bid este cotația de referință la vânzare
bid = price.bid

# Diferența dintre cotațiile din același tick
spread = ask - bid
```

---

## Greșeli frecvente

### 1. Folosirea Ask ca referință la închiderea unei poziții de cumpărare

```python
# Ask este cotația de cumpărare
ask = await sugar.get_ask("EURUSD")
# Închiderea unei poziții de cumpărare presupune vânzare

# Citește Bid ca referință înainte de închidere
bid = await sugar.get_bid("EURUSD")
closed = await sugar.close_position(position_ticket)
```

### 2. Omiterea spreadului din estimarea rezultatului

```python
# Ask indică prețul de referință la intrare
ask = await sugar.get_ask("EURUSD")
# Pentru a evalua ieșirea dintr-o poziție de cumpărare, verifică și Bid

# Citește ambele cotații din același tick
price = await sugar.get_price_info("EURUSD")
ask = price.ask
bid = price.bid
spread_pips = (ask - bid) * 10000
print(f"Diferența de preț la momentul citirii: {spread_pips:.1f} pips")
```

---

## Recomandări de utilizare

1. **Deschiderea unei poziții de cumpărare.** Folosește Ask ca referință de intrare.

2. **Închiderea unei poziții de vânzare.** Folosește Ask ca referință de ieșire.

3. **Relația dintre cotații.** Pentru același tick, Ask = Bid + spread.

4. **Estimarea rezultatului.** Ia în calcul diferența dintre cotații și costurile aplicabile contului.

5. **O singură citire pentru Bid și Ask.** Folosește `get_price_info()`.

---

## 📚 Vezi și

- [get_bid](get_bid.md) — citește prețul Bid.
- [get_spread](get_spread.md) — citește diferența dintre Ask și Bid.
- [get_price_info](get_price_info.md) — citește Bid, Ask și spread împreună.
