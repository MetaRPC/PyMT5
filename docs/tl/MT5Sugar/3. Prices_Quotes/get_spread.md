# Kunin ang Spread (`get_spread`)

> **Metodong Sugar:** Nagbabalik ang kasalukuyang spread (ASK − BID) sa price units.

**Impormasyon ng API:**

* **Metode:** `sugar.get_spread(symbol)`
* **Ibinabalik:** Spread bilang `float` (sa price units, hindi pips)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Input / Output

| Input | Uri | Paglalarawan |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Simbolo ng trading (hal. `"EURUSD"`). Gagamitin ang `default_symbol` kung `None` |

| Output | Uri | Paglalarawan |
|--------|------|-------------|
| `spread` | `float` | Kasalukuyang spread (ASK − BID) sa price units |

---

## 🏛️ Mahahalaga

* **Ano ito:** Spread = ASK − BID, bayad ng broker bawat trade.
* **Bakit kailangan:** Tasahin ang trading cost, pumili ng oras na mababa ang spread.
* **Formula:** Spread (pips) = (ASK − BID) × 10000 (para sa EURUSD)

---

## ⚡ Sa Likod ng mga Kulisa

```
MT5Sugar.get_spread(symbol)
    ↓ tumatawag sa
MT5Service.get_symbol_tick(symbol)
    ↓ tumatawag sa
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Pagkalkula:** Kinakalkula ng Sugar layer ang `tick.ask - tick.bid`

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Kailan Gamitin

**Cost analysis** — unawain ang gastos sa trading

**Trade timing** — pumili ng panahong mababa ang spread

**Broker comparison** — ihambing ang execution cost

**Scalping** — kritikal para sa short-term na strategy

**Risk calculation** — isama ang spread sa P/L

---

## 🔗 Mga Halimbawa

### 1) Suriin ang kasalukuyang spread

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Sa pips

print(f"EURUSD spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Output: Spread (pips): 1.2
```

---

### 2) Maghintay ng mababang spread bago mag-trade

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Magandang spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Masyadong mataas ang spread: {spread_pips:.1f} pips — naghihintay")
```

---

### 3) Kalkulahin ang break-even price

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Pagkatapos bumili sa ASK, kailangan tumaas ng spread para break-even
breakeven = ask + spread

print(f"Entry (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"Break-even:   {breakeven:.5f}")
print(f"Dapat gumalaw: {spread * 10000:.1f} pips para kumita")
```

---

## Kaugnay na Method

**Mga method sa presyo:**

* `get_bid()` - BID price
* `get_ask()` - ASK price
* `get_price_info()` - Kumpletong data kasama ang spread
* `get_symbol_info()` - Parameter ng symbol kasama ang tipikal na spread

**Manual na pagkalkula:**

```python
# Awtomatikong ibinabalik ng method:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# O direkta:
spread = await sugar.get_spread("EURUSD")
```

---

## Karaniwang Bitag

### 1) Pakakamaluan ang price units at pips

```python
# MALI — spread sa price units, hindi pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Mali! 0.00012 ang lalabas, hindi 1.2

# TAMA
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) Hindi isinama ang spread sa profit

```python
# MALI — hindi binibilang ang spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Walang spread!

# TAMA — automatic na kasama ang spread
# Bumili sa ASK, magbenta sa BID — spread ang cost
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Kasama ang spread cost
```

---

## Mga Tip

1. **Nag-iiba sa oras** — tumataas ang spread kapag mababa ang liquidity (balita, open/close ng market)

2. **Mas mababa, mas mabuti** — tipikal na EURUSD spread: 0.5–2 pips

3. **Nakatagong cost** — binabayaran sa bawat trade, papasok at labas

4. **Pumatay sa scalping** — mataas na spread = hindi kumikita ang short-term trading

5. **Gamitin ang `get_price_info()`** — BID, ASK, spread sa isang tawag

---

## 📚 Tingnan Rin

- [get_bid](get_bid.md) - Kunin ang BID price
- [get_ask](get_ask.md) - Kunin ang ASK price
- [get_price_info](get_price_info.md) - BID, ASK, at Spread sabay