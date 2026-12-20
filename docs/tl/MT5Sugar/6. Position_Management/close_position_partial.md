# Bahagyang Isara ang Posisyon (`close_position_partial`)

> **Metodong Sugar:** Isinasara ang bahagi ng posisyon ayon sa tinukoy na volume.

**Impormasyon ng API:**

* **Metode:** `sugar.close_position_partial(ticket, volume)`
* **Ibinabalik:** `True` kung matagumpay ang bahagyang pagsara, `False` kung hindi
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Oo | - | Numero ng ticket ng posisyon |
| `volume` | `float` | Oo | - | Volume na isasara (dapat mas mababa kaysa volume ng posisyon) |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `bool` | `True` kung matagumpay ang bahagyang pagsara (return_code == 10009), `False` kung hindi |

**Maaaring mag-throw ng:**

- `ValueError` kung hindi nahanap ang posisyon
- `ValueError` kung ang volume ay >= volume ng posisyon

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Isinasara ang tinukoy na volume ng bukas na posisyon
- Nananatili ang natitirang volume bilang orihinal na posisyon
- Gumagawa ng kabaligtarang market order para sa tinukoy na volume
- Nananatili ang ticket ng orihinal na posisyon na may binawasang volume

**Mahahalagang asal:**

- Ang volume ay dapat mas mababa kaysa volume ng posisyon
- BUY: isinasara gamit ang SELL sa presyong BID
- SELL: isinasara gamit ang BUY sa presyong ASK
- Pinapanatili ng natitirang posisyon ang parehong ticket
- Default na 10 points ang slippage

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.close_position_partial()
    ↓ kumukuha ng posisyon
MT5Service.get_opened_orders()
    ↓ vine-validate na volume < position.volume
    ↓ tinutukoy ang kabaligtarang uri ng order
    ↓ kumukuha ng kasalukuyang presyo
MT5Service.get_symbol_tick()
    ↓ bumubuo ng OrderSendRequest (kabaligtaran)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal ng MT5
```

**Kadena ng tawag:**

1. Kinukuha ng Sugar ang lahat ng posisyon para hanapin ang ticket
2. Nag-throw ng `ValueError` kung hindi nahanap ang posisyon
3. Vine-validate na `volume < position.volume` (mag-throw kung >=)
4. Tinutukoy ang kabaligtarang uri ng order (BUY→SELL, SELL→BUY)
5. Kinukuha ang kasalukuyang tick (BID para sa SELL, ASK para sa BUY)
6. Gumagawa ng `OrderSendRequest` na may kabaligtarang operasyon at bahagyang volume
7. Ipinapadala ang order sa pamamagitan ng `Service.place_order()`
8. Nagbabalik ng `True` kung `returned_code == 10009`

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kailan Gamitin

**Gamitin ang `close_position_partial()` kapag:**

- Kumukuha ng bahagyang tubo sa mga target
- Unti-unting lumalabas sa posisyon
- Binabawasan ang exposure habang bukas pa ang posisyon
- May sunod-sunod na target sa paglabas (tiered exit)

**Huwag gamitin kapag:**

- Buong posisyon ang isasara (gamitin ang `close_position()`)
- Ang volume ay katumbas o lumampas sa volume ng posisyon
- Naisara na ang posisyon

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Kunin ang kalahating tubo

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buksan ng 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Nabuksan ang posisyon: #{ticket}, 0.10 lots")

    # Maghintay ng tubo (pinasimple)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Isara ang kalahati
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Naisara ang 0.05 lots, 0.05 lots ang natitira")
    else:
        print("Nabigo ang bahagyang pagsara")
```

### Halimbawa 2: Sunod-sunod na paglabas (tiered exit)

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Buksan ng 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Posisyon: #{ticket}, 0.30 lots sa {entry_price}")

    # Lumabas sa 3 yugto
    targets = [
        (entry_price + 0.0030, 0.10, "Target 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Target 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Target 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} — naisara ang {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("Natamaan ang lahat ng target, buo nang naisara ang posisyon")
```

### Halimbawa 3: Bawasan ang risk kapag may tubo

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Isara ang 75% kapag +50 pips, hayaang tumakbo ang 25%
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Naisara ang 75%; tumatakbo ang 25% na may trailing stop")

                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)
```

---

## Karaniwang Pagkakamali

**Pagkakamali 1: Sobrang laki ang volume**
```python
# May 0.10 lots ang posisyon
ticket = await sugar.buy_market(volume=0.10)

# ERROR: Hindi maaaring isara ang 0.10 o higit pa
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Solusyon:** Laging mas mababa kaysa buong volume
```python
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Pagkakamali 2: Hindi sinusubaybayan ang natitirang volume**
```python
ticket = await sugar.buy_market(volume=0.10)
await sugar.close_position_partial(ticket, volume=0.05)

# ERROR: Hindi maaaring isara ang 0.06 (0.05 na lang ang natitira)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Solusyon:** Subaybayan o suriin ang natitirang volume
```python
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Natitirang volume: {remaining}")

        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Pagkakamali 3: Maraming partial close nang hindi ina-update ang volume**
```python
ticket = await sugar.buy_market(volume=0.30)

await sugar.close_position_partial(ticket, 0.10)  # 0.20 natira
await sugar.close_position_partial(ticket, 0.10)  # 0.10 natira
await sugar.close_position_partial(ticket, 0.10)  # 0.00 — buo nang naisara

# ERROR: Invalid na ang ticket para sa partial
await sugar.close_position_partial(ticket, 0.05)
```

**Solusyon:** Suriin kung may posisyon pa
```python
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Buo nang naisara ang posisyon")
```

---

## Mga Tip

**Tip 1: Lumabas nang bahagi gamit ang porsyento**
```python
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Naisara ang 50%: {close_volume} lots")
```

**Tip 2: Pagsamahin sa pag-adjust ng SL**
```python
entry_price = 1.0850

await sugar.close_position_partial(ticket, volume=0.05)

await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Tip 3: Pyramid na paglabas**
```python
exits = [
    (0.15, "50%"),
    (0.10, "33%"),
    (0.05, "17%")
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Naisara ang {label}: {volume} lots")

    await asyncio.sleep(60)
```

---

## 📚 Tingnan Din

- [close_position](close_position.md) — isara ang buong posisyon
- [close_all_positions](close_all_positions.md) — isara ang lahat ng posisyon
- [modify_position_sltp](modify_position_sltp.md) — baguhin ang SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) — magbukas ng posisyong BUY