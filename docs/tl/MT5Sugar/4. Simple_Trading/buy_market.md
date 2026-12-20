# Magbukas ng Posisyong BUY sa Market (`buy_market`)

> **Metodong Sugar:** Nagbubukas ng posisyong BUY sa kasalukuyang presyo ng market sa isang tawag lang.

**Impormasyon ng API:**

* **Metode:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Ibinabalik:** Numero ng ticket ng posisyon (`int`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def buy_market(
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

- Kinukuha ang kasalukuyang presyong ASK mula sa terminal
- Gumagawa ng request para sa BUY market order
- Ine-execute ang order na may toleransiyang 10 points na slippage
- Ibinabalik ang numero ng ticket kapag matagumpay

**Mahahalagang asal:**

- BUY = kumikita kapag TUMATAAS ang presyo
- Gumagamit ng presyong ASK (mas mataas na presyo)
- Default na slippage: 10 points
- Mag-throw ng exception kung nabigo ang order
- Agad na bubukas ang posisyon sa market

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.buy_market()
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
2. Binubuo ng Sugar ang OrderSendRequest na may TMT5_ORDER_TYPE_BUY
3. Tinatawag ng Sugar ang Service.place_order() kasama ang request
4. Ipinapasa ng Service sa Account.order_send()
5. Ipinapadala ng Account ang gRPC request papunta sa terminal
6. Vine-validate ng Sugar na returned_code == 10009 (TRADE_RETCODE_DONE)
7. Ibinabalik ang numero ng ticket mula sa result.order

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kailan Gamitin

**Gamitin ang `buy_market()` kapag:**

- Inaasahan mong TATAAS ang presyo
- Kailangan mo ng agarang pagbukas ng posisyon
- Hindi mo kailangan ng Stop Loss o Take Profit sa entry (simple entry lang)
- Gumagawa ka ng basic na trading strategy

**Huwag gamitin kapag:**

- Kailangan mo ng SL/TP sa entry (gamitin ang `buy_market_with_sltp()`)
- Gusto mong pumasok sa tiyak na presyo (gamitin ang `buy_limit()` o `buy_stop()`)
- Sarado ang market o hindi likido
- Masyadong mabilis gumalaw ang presyo (isipin ang pending order)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Basic na Posisyong BUY

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Bukas ng posisyong BUY gamit ang default na volume (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Nabukas ang posisyon: #{ticket}")

# Output:
# Nabukas ang posisyon: #123456789
```

### Halimbawa 2: BUY na may Custom na Parameter

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Bukas ng 0.1 lot BUY sa GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### Halimbawa 3: Error Handling

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Tagumpay! Ticket: {ticket}")

        # Kunin ang balance pagkatapos ng trade
        balance = await sugar.get_balance()
        print(f"Bagong balance: ${balance}")

    except RuntimeError as e:
        print(f"Nabigo ang order: {e}")
        # Ayusin ang kabiguan (hal. kulang ang margin, sarado ang market)
```

---

## Mga Karaniwang Mali

**Mali 1: Walang tinukoy na simbolo**
```python
# ERROR: Walang naka-set na default na simbolo
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Mag-throw ng ValueError
```

**Solusyon:** Laging mag-set ng default o magbigay ng simbolo nang direkta
```python
# Opsyon 1: Mag-set ng default
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Opsyon 2: Ibigay nang direkta
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Mali 2: Kulang ang margin**
```python
# ERROR: Susubukang buksan ang posisyong mas malaki kaysa pinapayag ng margin
try:
    ticket = await sugar.buy_market(volume=10.0)  # Sobrang laki
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Solusyon:** Suriin muna ang free margin bago mag-trade
```python
free_margin = await sugar.get_free_margin()
# Kalkulahin ang ligtas na volume base sa free margin
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Mali 3: Sarado ang market**
```python
# ERROR: Nagte-trade sa weekend o holiday
try:
    ticket = await sugar.buy_market()  # Sarado ang market
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Solusyon:** Suriin ang oras ng market o i-handle nang maayos
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Sarado ang market, susubukan ulit mamaya")
    else:
        raise
```

---

## Mga Tip

**Tip 1: I-save ang ticket para sa susunod na operasyon**
```python
# Bukas ng posisyon at i-save ang ticket
ticket = await sugar.buy_market(volume=0.1)

# Mamaya: isara ang partikular na posisyong ito
await sugar.close_position(ticket)
```

**Tip 2: Gamitin ang magic number para i-grupo ang mga trade**
```python
# Mga trade ng Strategy 1 ay gumagamit ng magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Mga trade ng Strategy 2 ay gumagamit ng magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Isara lang ang trade ng strategy 1 sa pamamagitan ng magic number
```

**Tip 3: Suriin muna ang presyo bago magbukas**
```python
# Siguraduhing makatwiran ang entry price
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Mag-trade lang kung makitid ang spread
if spread < 0.0005:  # 5 pips para sa EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Masyadong malawak ang spread: {spread}")
```

---

## 📚 Tingnan Din

- [sell_market](sell_market.md) - Magbukas ng posisyong SELL sa market
- [buy_limit](buy_limit.md) - Maglagay ng pending order na BUY LIMIT
- [buy_stop](buy_stop.md) - Maglagay ng pending order na BUY STOP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Magbukas ng BUY na may SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Isara ang posisyon gamit ang ticket