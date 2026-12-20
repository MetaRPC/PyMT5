# Kunin ang Presyo ng ASK (`get_ask`)

> **Metodong Sugar:** Nagbabalik ang kasalukuyang ASK price ng symbol.

**Impormasyon ng API:**

* **Metode:** `sugar.get_ask(symbol)`
* **Ibinabalik:** ASK price bilang `float`
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Input / Output

| Input | Uri | Paglalarawan |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Simbolo ng trading (hal. `"EURUSD"`). Gagamitin ang `default_symbol` kung `None` |

| Output | Uri | Paglalarawan |
|--------|------|-------------|
| `ask` | `float` | Kasalukuyang ASK price |

---

## 🏛️ Mahahalaga

* **Ano ito:** ASK price — presyo kung saan ka puwedeng mag-BUY (buksan ang long / isara ang short).
* **Bakit kailangan:** Buksan ang long, isara ang short, tingnan ang execution price.
* **Tandaan:** Laging ASK > BID (binabayaran mo ang spread)

---

## ⚡ Sa Likod ng mga Kulisa

```
MT5Sugar.get_ask(symbol)
    ↓ tumatawag sa
MT5Service.get_symbol_tick(symbol)
    ↓ tumatawag sa
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Kailan Gamitin

**Buksan ang long** — bumili sa ASK

**Isara ang short** — exit price para sa short

**Entry cost** — ASK + spread

**Spread monitoring** — ASK − BID

**Order validation** — favorable ba ang presyo

---

## 🔗 Mga Halimbawa

### 1) Buksan ang long sa kasalukuyang ASK

```python
ask = await sugar.get_ask("EURUSD")
print(f"Binubuksan ang long sa ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Binuksan ang posisyon sa ASK price
```

---

### 2) Kabuuang entry cost kasama ang spread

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

### 3) Maghintay ng favorable na ASK

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Magandang presyo! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Kaugnay na Method

**Mga method sa presyo:**

* `get_bid()` - BID price (presyo ng pagbenta)
* `get_spread()` - Spread sa points
* `get_price_info()` - Kumpletong data
* `wait_for_price()` - Maghintay ng update

**Relasyon ng presyo:**
```python
# ASK = presyo kung saan mag-BUY
ask = await sugar.get_ask("EURUSD")

# BID = presyo kung saan mag-SELL
bid = await sugar.get_bid("EURUSD")

# Palaging:
assert ask > bid
```

---

## Karaniwang Bitag

### 1) ASK ang ginamit kapag kailangan ng BID

```python
# MALI — ASK para isara ang long
ask = await sugar.get_ask("EURUSD")
# Ang long ay isinasara sa BID, hindi ASK!

# TAMA
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Hindi isinama ang spread cost

```python
# MALI — hindi binibilang ang spread
ask = await sugar.get_ask("EURUSD")
# Para break-even, kailangan gumalaw ang presyo ng spread!

# TAMA
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Kailangan ng {spread_pips:.1f} pips para lang break-even")
```

---

## Mga Tip

1. **ASK para buksan ang long** — bumibili ka sa ASK

2. **ASK para isara ang short** — lumalabas sa short sa ASK

3. **Laging mas mataas kaysa BID** — ASK = BID + Spread

4. **Spread ang cost mo** — kailangan lampasan ang spread para kumita

5. **Gamitin ang `get_price_info()`** — BID at ASK sabay

---

## 📚 Tingnan Rin

- [get_bid](get_bid.md) - Kunin ang BID price
- [get_spread](get_spread.md) - Kunin ang bid-ask spread
- [get_price_info](get_price_info.md) - BID, ASK, at Spread sabay