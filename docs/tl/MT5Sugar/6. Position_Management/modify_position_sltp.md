# Baguhin ang SL/TP ng Posisyon (`modify_position_sltp`)

> **Metodong Sugar:** Binabago ang Stop Loss at/o Take Profit ng bukas na posisyon.

**Impormasyon ng API:**

* **Metode:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Ibinabalik:** `True` kung matagumpay ang pagbabago, `False` kung hindi
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Oo | - | Numero ng ticket ng posisyon |
| `sl` | `Optional[float]` | Hindi | `None` | Bagong Stop Loss (`None` = panatilihin ang kasalukuyan) |
| `tp` | `Optional[float]` | Hindi | `None` | Bagong Take Profit (`None` = panatilihin ang kasalukuyan) |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `bool` | `True` kung matagumpay ang pagbabago (return_code == 10009), `False` kung hindi |

**Maaaring mag-throw ng:**
- `ValueError` kung hindi nahanap ang posisyon para sa ticket

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Kinukuha ang kasalukuyang posisyon gamit ang ticket
- Binabago ang Stop Loss at/o Take Profit
- Pinapanatili ang mga value na hindi binago
- Vine-validate ang pagbabago sa terminal

**Mahahalagang asal:**

- Ipasok ang `None` para hindi baguhin ang kasalukuyang SL o TP
- Dapat sumunod sa minimum stop level ng broker
- Ang SL/TP ay dapat wasto para sa direksyon ng posisyon
- Nagbabalik ng `False` kung nabigo ang pagbabago

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.modify_position_sltp()
    ↓ kumukuha ng posisyon
MT5Service.get_opened_orders()
    ↓ hanapin ang posisyon, panatilihin ang SL/TP
    ↓ bumubuo ng OrderModifyRequest
MT5Service.modify_order()
    ↓ tumatawag sa
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ Terminal ng MT5
```

**Kadena ng tawag:**

1. Kinukuha ng Sugar ang lahat ng posisyon sa `Service.get_opened_orders()`
2. Hinahanap ang posisyon na tumutugma sa ticket
3. Kung wala, nag-throw ng `ValueError`
4. Pinapanatili ang kasalukuyang SL/TP kung `None` ang bagong value
5. Gumagawa ng `OrderModifyRequest` na may ticket at bagong SL/TP
6. Tinatawag ang `Service.modify_order()`
7. Ipinapasa sa `Account.order_modify()`
8. Nagbabalik ng `True` kung `returned_code == 10009`, `False` kung hindi

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Kailan Gamitin

**Gamitin ang `modify_position_sltp()` kapag:**

- Ina-adjust ang Stop Loss pagkatapos kumita ang posisyon
- Nagse-set ng Take Profit pagkatapos magbukas
- May trailing stop na estratehiya
- Pag-aayos sa pamamahala ng risk

**Huwag gamitin kapag:**

- SL lang ang babaguhin (mas malinaw ang `modify_position_sl()`)
- TP lang ang babaguhin (mas malinaw ang `modify_position_tp()`)
- Naisara na ang posisyon

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Magdagdag ng SL/TP sa umiiral na posisyon

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market(volume=0.1)
    print(f"Nabuksan ang posisyon: #{ticket}")

    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,
        tp=1.0950
    )

    if success:
        print("Matagumpay na naidagdag ang SL/TP")
    else:
        print("Nabigo ang pagdadagdag ng SL/TP")
```

### Halimbawa 2: Ilipat ang Stop Loss sa breakeven

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()

    while True:
        current_price = await sugar.get_bid()

        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,
                tp=None
            )

            if success:
                print("Nailipat ang Stop Loss sa breakeven")
                break

        await asyncio.sleep(5)
```

### Halimbawa 3: Trailing stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030

    best_price = entry_price
    current_sl = entry_price - 0.0050

    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    while True:
        current_price = await sugar.get_bid()

        if current_price > best_price:
            best_price = current_price
            new_sl = best_price - trailing_distance

            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"Na-trail ang SL sa {new_sl:.5f}")

        await asyncio.sleep(5)
```

---

## Karaniwang Pagkakamali

**Pagkakamali 1: Mali ang direksyon ng SL/TP**
```python
ticket = await sugar.buy_market()

# ERROR: SL sa itaas, TP sa ibaba (baliktad!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,
    tp=1.0800
)
```

**Solusyon:** BUY — SL sa ibaba, TP sa itaas
```python
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,
    tp=1.0950
)
```

**Pagkakamali 2: Hindi hinahawakan ang hindi nahanap na posisyon**
```python
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)
```

**Solusyon:** Suriin muna kung may posisyon
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Hindi nahanap ang posisyon {ticket}")
```

**Pagkakamali 3: Masyadong malapit ang SL/TP sa kasalukuyang presyo**
```python
bid = await sugar.get_bid()

await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002
)
```

**Solusyon:** Sundin ang minimum stop level (hal. 10 pips)
```python
bid = await sugar.get_bid()

await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010
)
```

---

## Mga Tip

**Tip 1: Baguhin lang ang kailangan**
```python
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Tip 2: Alisin ang SL/TP sa pamamagitan ng 0**
```python
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Tip 3: Panggrupong pagbabago para sa maraming posisyon**
```python
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,
            tp=None
        )
        print(f"Nailipat sa breakeven ang posisyon #{pos.ticket}")
```

---

## 📚 Tingnan Din

- [modify_position_sl](modify_position_sl.md) — baguhin ang Stop Loss lamang
- [modify_position_tp](modify_position_tp.md) — baguhin ang Take Profit lamang
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — magbukas na may SL/TP
- [close_position](close_position.md) — isara ang posisyon nang buo