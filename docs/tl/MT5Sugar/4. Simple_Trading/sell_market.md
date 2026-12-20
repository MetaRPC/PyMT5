# Magbukas ng Posisyong SELL sa Market (`sell_market`)

> **Metodong Sugar:** Nagbubukas ng posisyong SELL sa kasalukuyang presyo ng market sa isang tawag lang.

**Impormasyon ng API:**

* **Metode:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Ibinabalik:** Numero ng ticket ng posisyon (`int`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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

- Kinukuha ang kasalukuyang presyong BID mula sa terminal
- Gumagawa ng request para sa SELL market order
- Ine-execute ang order na may toleransiyang 10 points na slippage
- Ibinabalik ang numero ng ticket kapag matagumpay

**Mahahalagang asal:**

- SELL = kumikita kapag BUMABA ang presyo
- Gumagamit ng presyong BID (mas mababang presyo)
- Default na slippage: 10 points
- Mag-throw ng exception kung nabigo ang order
- Agad na bubukas ang posisyon sa market

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.sell_market()
    ↓ kumukuha ng presyo
MT5Service.get_symbol_tick()
    ↓ gumagawa ng OrderSendRequest
MT5Service.place_order()
    ↓ tumatawag sa
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal ng MT5
```

**Kadena ng tawag:**

1. Kinukuha ng Sugar ang kasalukuyang tick sa pamamagitan ng layer na Service
2. Binubuo ng Sugar ang OrderSendRequest na may TMT5_ORDER_TYPE_SELL
3. Tinatawag ng Sugar ang Service.place_order() kasama ang request
4. Ipinapasa ng Service sa Account.order_send()
5. Ipinapadala ng Account ang gRPC request papunta sa terminal
6. Vine-validate ng Sugar na returned_code == 10009 (TRADE_RETCODE_DONE)
7. Ibinabalik ang numero ng ticket mula sa result.order

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kailan Gamitin

**Gamitin ang `sell_market()` kapag:**

- Inaasahan mong BABABA ang presyo
- Kailangan mo ng agarang pagbukas ng posisyon
- Hindi mo kailangan ng Stop Loss o Take Profit sa entry (simple entry lang)
- Gumagawa ka ng basic na trading strategy

**Huwag gamitin kapag:**

- Kailangan mo ng SL/TP sa entry (gamitin ang `sell_market_with_sltp()`)
- Gusto mong pumasok sa tiyak na presyo (gamitin ang `sell_limit()` o `sell_stop()`)
- Sarado ang market o hindi likido
- Masyadong mabilis gumalaw ang presyo (isipin ang pending order)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Basic na Posisyong SELL

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bukas ng posisyong SELL gamit ang default na volume (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Nabukas ang posisyon: #{ticket}")

# Output:
# Nabukas ang posisyon: #123456790
```

### Halimbawa 2: SELL na may Custom na Parameter

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Bukas ng 0.1 lot SELL sa GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### Halimbawa 3: Hedging Strategy (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Bukas ng magkasalungat na posisyon para sa hedge
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Nabuksan ang hedge: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Subaybayan at isara mamaya ang kumikitang side
        balance = await sugar.get_balance()
        print(f"Balance: ${balance}")

    except RuntimeError as e:
        print(f"Nabigo ang hedging: {e}")
```

---

## Mga Karaniwang Mali

**Mali 1: Pagkalito sa BUY at SELL**
```python
# MALI: Ang akala ay ang SELL ay "magbenta para isara" ang posisyon
# Ang SELL ay nagbubukas ng BAGONG posisyon na kumikita kapag bumaba ang presyo
ticket = await sugar.sell_market()  # Nagbubukas ng bagong SELL position

# Para isara ang posisyon, gamitin ang close_position()
await sugar.close_position(ticket)
```

**Solusyon:** Tandaan: SELL = magbukas ng short position
```python
# Bukas ng short (SELL) position
sell_ticket = await sugar.sell_market()  # Kumikita kapag bumaba ang presyo

# Isara ang posisyong iyon
await sugar.close_position(sell_ticket)
```

**Mali 2: Mentally gumagamit ng ASK imbes na BID**
```python
# Gumagamit ang SELL ng presyong BID (mas mababa)
# Kung presyo ngayon: BID=1.08430, ASK=1.08445
# Magbubukas ang SELL sa 1.08430 (BID)
# Kumikita kapag bumaba sa ibaba ng 1.08430
```

**Solusyon:** Tandaan: SELL gamit ang BID, BUY gamit ang ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# Magbubukas ang SELL sa BID
sell_ticket = await sugar.sell_market()  # Bubukas sa 1.08430
```

**Mali 3: Mali ang inaasahan sa direksyon ng kita**
```python
# MALI: Inaasahang kumita kapag tumataas ang presyo
ticket = await sugar.sell_market()
# Presyo mula 1.0843 → 1.0850
# Resulta: LUGI (hindi kita)

# TAMA: Kumikita kapag bumaba ang presyo
ticket = await sugar.sell_market()
# Presyo mula 1.0843 → 1.0835
# Resulta: KITA
```

---

## Mga Tip

**Tip 1: Suriin muna ang trend bago mag-SELL**
```python
# Simple moving average crossover para sa trend
current_price = await sugar.get_bid()

# SELL kapag nasa ibaba ng moving average ang presyo (downtrend)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Tip 2: Pagsamahin sa pagsubaybay sa posisyon**
```python
import asyncio

# Bukas ng SELL at subaybayan ang kita
ticket = await sugar.sell_market(volume=0.1)

# I-poll ang kita ng posisyon hanggang maabot ang target
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # sarado na ang posisyon
    print(f"Kasalukuyang kita: ${pos.profit:.2f}")

    # Isara kapag naabot ang target na kita
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Tip 3: Suriin muna ang spread bago mag-SELL**
```python
# Siguraduhing makitid ang spread bago magbenta
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips para sa EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Masyadong malawak ang spread para sa SELL: {spread}")
```

---

## 📚 Tingnan Din

- [buy_market](buy_market.md) - Magbukas ng posisyong BUY sa market
- [sell_limit](sell_limit.md) - Maglagay ng pending order na SELL LIMIT
- [sell_stop](sell_stop.md) - Maglagay ng pending order na SELL STOP
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - Magbukas ng SELL na may SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Isara ang posisyon gamit ang ticket