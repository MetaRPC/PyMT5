# Magbukas ng Posisyong SELL na may SL/TP (`sell_market_with_sltp`)

> **Metodong Sugar:** Nagbubukas ng posisyong SELL sa market na may Stop Loss at Take Profit sa isang tawag lang.

**Impormasyon ng API:**

* **Metode:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Ibinabalik:** Numero ng ticket ng posisyon (`int`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hindi | `None` | Simbolo ng trading (gagamitin ang default kung hindi ibinigay) |
| `volume` | `float` | Hindi | `0.01` | Dami ng posisyon sa lot |
| `sl` | `Optional[float]` | Hindi | `None` | Presyo ng Stop Loss (absolute price) |
| `tp` | `Optional[float]` | Hindi | `None` | Presyo ng Take Profit (absolute price) |
| `sl_pips` | `Optional[float]` | Hindi | `None` | Stop Loss sa pips (alternatibo sa sl) |
| `tp_pips` | `Optional[float]` | Hindi | `None` | Take Profit sa pips (alternatibo sa tp) |
| `comment` | `str` | Hindi | `""` | Komento sa order (makikita sa terminal) |
| `magic` | `int` | Hindi | `0` | Magic number para makilala ang order |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `int` | Numero ng ticket ng posisyon (natatanging identifier) |

**Maaaring mag-throw ng:**

- `ValueError` kung walang simbolo at walang naka-set na default
- `RuntimeError` kung nabigo ang pag-execute ng order (returned_code != 10009)

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Nagbubukas ng posisyong SELL sa kasalukuyang presyong BID
- Awtomatikong nagse-set ng Stop Loss at Take Profit
- Suportado ang absolute price at pips notation
- Kinakalkula ang SL/TP mula sa pips gamit ang point value ng simbolo

**Mahahalagang asal:**

- SELL: ang SL ay nasa itaas ng entry, ang TP ay nasa ibaba ng entry
- Puwedeng gumamit ng absolute price (sl, tp) O pips (sl_pips, tp_pips)
- Kalkulasyon ng pips: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Kumukuha ng symbol info kung gagamit ng pips
- Default na slippage: 10 points

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.sell_market_with_sltp()
    ↓ kumukuha ng presyo
MT5Service.get_symbol_tick()
    ↓ kung may pips, kumukuha ng
MT5Sugar.get_symbol_info()
    ↓ kinakalkula ang presyo ng SL/TP
    ↓ gumagawa ng OrderSendRequest na may SL/TP
MT5Service.place_order()
    ↓ tumatawag sa
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal ng MT5
```

**Kadena ng tawag:**

1. Kinukuha ng Sugar ang kasalukuyang tick (presyong BID)
2. Kung may sl_pips o tp_pips, kinukuha ang symbol info para sa point value
3. Kinakalkula ang presyo ng SL/TP: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Binubuo ang OrderSendRequest na may stop_loss at take_profit
5. Ipinapadala ang order sa Service → Account → gRPC
6. Ibinabalik ang numero ng ticket kapag matagumpay

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kailan Gamitin

**Gamitin ang `sell_market_with_sltp()` kapag:**

- Kailangan mo ng risk management mula sa entry (kailangan ng SL/TP)
- Gusto mong mag-set ng SL/TP sa pips (mas madali kaysa kalkulahin ang presyo)
- Gumagamit ng automated strategy na may fixed risk/reward
- Inaasahan mong bababa ang presyo na may tiyak na risk

**Huwag gamitin kapag:**

- Gusto mong idagdag ang SL/TP mamaya (gamitin ang `sell_market()` tapos `modify_position_sltp()`)
- Kailangan mo ng mas komplikadong logic sa pag-modify ng order
- Hindi pa kailangan ang SL/TP sa simula

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Gamit ang Pips (Inirerekomenda)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bukas ng SELL na may SL na 50 pips at TP na 100 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss na 50 pips sa itaas ng entry
        tp_pips=100,  # Take Profit na 100 pips sa ibaba ng entry
        comment="1:2 risk/reward"
    )

    print(f"Nabukas ang posisyong SELL: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Output:
# Nabukas ang posisyong SELL: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Halimbawa 2: Gamit ang Absolute na Presyo

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Kunin ang kasalukuyang presyo
    bid = await sugar.get_bid()  # 1.0850

    # Bukas ng SELL na may tiyak na presyo ng SL/TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss sa 1.0900 (sa itaas ng entry)
        tp=1.0750,  # Take Profit sa 1.0750 (sa ibaba ng entry)
        comment="Resistance/Support levels"
    )

    print(f"SELL sa {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Halimbawa 3: Downtrend Strategy

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Suriin kung nasa downtrend (pinasimple)
    bid = await sugar.get_bid()

    # Bukas ng SELL na inaasahang magpapatuloy ang galaw
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Makitid na stop
        tp_pips=120,  # 3x reward
        comment="Downtrend continuation"
    )

    print(f"Posisyong SELL: #{ticket}")
    print(f"Risk/Reward: 1:3")

    # Subaybayan ang posisyon
    floating_profit = await sugar.get_floating_profit()
    print(f"Kasalukuyang P&L: ${floating_profit:.2f}")
```

---

## Mga Karaniwang Mali

**Mali 1: Mali ang direksyon ng SL/TP para sa SELL**
```python
# ERROR: SL sa ibaba ng entry, TP sa itaas ng entry (baliktad!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # MALI: SL sa ibaba ng entry
    tp=1.0900   # MALI: TP sa itaas ng entry
)
# Malamang mabibigo ang order o agad na ma-trigger
```

**Solusyon:** Tandaan sa SELL: SL sa itaas, TP sa ibaba
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Tama: SL sa itaas ng entry (50 pips)
    tp=1.0750   # Tama: TP sa ibaba ng entry (100 pips)
)
```

**Mali 2: Pagkalito sa logic ng SL/TP ng BUY at SELL**
```python
# BUY: SL sa ibaba, TP sa itaas
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips SA IBABA ng entry
    tp_pips=100  # 100 pips SA ITAAS ng entry
)

# SELL: SL sa itaas, TP sa ibaba (kabaligtaran!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips SA ITAAS ng entry
    tp_pips=100  # 100 pips SA IBABA ng entry
)
```

**Mali 3: Parehong absolute price sa maraming trade**
```python
# ERROR: Gumalaw na ang market, hindi na valid ang lumang SL/TP
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# Isang oras mamaya, presyo sa 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Valid pa pero napakalayo (100 pips!)
    tp=1.0750   # Na-hit na! Mabibigo ang order
)
```

**Solusyon:** Gamitin ang pips para consistent ang asal
```python
# Gumagana kahit ano ang kasalukuyang presyo
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Mamaya, tama pa rin
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Mga Tip

**Tip 1: Trailing SELL na may mas magandang entry**
```python
# Kung bumababa ang presyo, maghintay ng mas magandang entry
initial_bid = await sugar.get_bid()  # 1.0850

# Maghintay ng 60 segundo
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Mas magandang entry (bumaba ang presyo)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Tip 2: Pagsamahin sa resistance level**
```python
# Magbenta sa resistance na may SL sa itaas ng resistance
resistance = 1.0900
bid = await sugar.get_bid()

# Mag-trade lang kung malapit sa resistance
if abs(bid - resistance) < 0.0010:  # Sa loob ng 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL na 10 pips sa itaas ng resistance
        tp=resistance - 0.0100,  # TP na 100 pips sa ibaba
        comment="Sell at resistance"
    )
```

**Tip 3: Scale in na may maraming posisyon**
```python
# Magbukas ng maraming SELL na may magkakaibang TP level
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # TP na 50, 75, 100 pips

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"Nagbukas ng {len(tickets)} scaled position")
```

---

## 📚 Tingnan Din

- [buy_market_with_sltp](buy_market_with_sltp.md) - Magbukas ng BUY na may SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT na may SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Magbukas ng SELL nang walang SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - I-modify ang SL/TP pagkatapos magbukas