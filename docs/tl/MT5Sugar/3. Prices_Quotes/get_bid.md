# Kunin ang Presyo ng BID (`get_bid`)

> **Metodong Sugar:** Nagbabalik ang kasalukuyang BID price ng symbol.

**Impormasyon ng API:**

* **Metode:** `sugar.get_bid(symbol)`
* **Ibinabalik:** BID price bilang `float`
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Input / Output

| Input | Uri | Paglalarawan |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Simbolo ng trading (hal. `"EURUSD"`). Gagamitin ang `default_symbol` kung `None` |

| Output | Uri | Paglalarawan |
|--------|------|-------------|
| `bid` | `float` | Kasalukuyang BID price |

---

## 🏛️ Mahahalaga

* **Ano ito:** BID price — presyo kung saan ka puwedeng mag-SELL (isara ang long / buksan ang short).
* **Bakit kailangan:** Tingnan ang presyo ng market, kalkulahin ang entry/exit.
* **Tandaan:** Laging BID < ASK (Spread = ASK − BID)

---

## ⚡ Sa Likod ng mga Kulisa

```
MT5Sugar.get_bid(symbol)
    ↓ tumatawag sa
MT5Service.get_symbol_tick(symbol)
    ↓ tumatawag sa
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Ano ang nangyayari:**

1. **Sugar layer:** Validates symbol, kinukuha ang `bid` mula sa tick
2. **Service layer:** `SymbolTick` dataclass
3. **Account layer:** gRPC para sa pinakabagong tick
4. **Resulta:** Kasalukuyang BID

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Kailan Gamitin

**Isara ang long** — magbenta sa BID

**Buksan ang short** — entry price para sa short

**Price monitoring** — subaybayan ang market

**Spread calculation** — ihambing ang BID at ASK

**Order validation** — favorable ba ang presyo

---

## 🔗 Mga Halimbawa

### 1) Kunin ang kasalukuyang BID

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Output: EURUSD BID: 1.08530
```

---

### 2) Suriin kung favorable bago isara ang long

```python
# May long ka sa 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Naabot ang target! Kita: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Naghihintay... Kasalukuyang kita: {profit_pips:.1f} pips")
```

---

### 3) Kalkulahin ang spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Sa pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Kaugnay na Method

**Mga method sa presyo:**

* `get_ask()` - ASK price (presyo ng pagbili)
* `get_spread()` - Spread sa price units
* `get_price_info()` - Kumpletong data (BID, ASK, spread, time)
* `wait_for_price()` - Maghintay ng price update

**BID vs ASK:**

```python
# BID = presyo kung saan mag-SELL (isara long, buksan short)
bid = await sugar.get_bid("EURUSD")

# ASK = presyo kung saan mag-BUY (buksan long, isara short)
ask = await sugar.get_ask("EURUSD")

# Spread = bayad sa broker
spread = ask - bid
```

---

## Karaniwang Bitag

### 1) BID ang ginamit kapag kailangan ng ASK

```python
# MALI — BID para sa pagbukas ng long
bid = await sugar.get_bid("EURUSD")
# Ang long ay binubuksan sa ASK, hindi BID!

# TAMA — ASK para sa long
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Walang tinukoy na symbol

```python
# MALI — walang default_symbol
sugar = MT5Sugar(service)  # Walang default_symbol
bid = await sugar.get_bid()  # ValueError!

# TAMA — tumukoy ng symbol o mag-set ng default
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Gumagana
# O
bid = await sugar.get_bid("EURUSD")  # Palaging gumagana
```

---

## Mga Tip

1. **BID para isara ang long** — nagbebenta ka sa BID

2. **BID para buksan ang short** — short entry sa BID

3. **Laging mas mababa kaysa ASK** — BID + Spread = ASK

4. **Gamitin ang `get_price_info()`** — BID, ASK, Spread sabay

5. **Real-time** — nagbabago sa bawat tick

---

## 📚 Tingnan Rin

- [get_ask](get_ask.md) - Kunin ang ASK price
- [get_spread](get_spread.md) - Kunin ang bid-ask spread
- [get_price_info](get_price_info.md) - BID, ASK, at Spread sabay