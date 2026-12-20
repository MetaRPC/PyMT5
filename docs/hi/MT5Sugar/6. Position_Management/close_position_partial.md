# position का कुछ हिस्सा बंद करें (`close_position_partial`)

> **Sugar method:** दिए गए volume के अनुसार position का कुछ हिस्सा बंद करता है।

**API जानकारी:**

* **विधि:** `sugar.close_position_partial(ticket, volume)`
* **रिटर्न:** आंशिक close सफल होने पर `True`, अन्यथा `False`
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Yes | - | position का ticket number |
| `volume` | `float` | Yes | - | बंद करने का volume (position के कुल volume से कम होना चाहिए) |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `bool` | partial close सफल होने पर `True` (return_code == 10009), अन्यथा `False` |

**ये exceptions उठ सकते हैं:**

- position न मिलने पर `ValueError`
- volume >= position volume होने पर `ValueError`

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- खुली position का दिया गया volume बंद करता है
- बचा हुआ volume उसी position में रहता है
- दिए गए volume के लिए उलटी दिशा का market order बनाता है
- position का वही ticket रहता है, लेकिन volume घट जाता है

**मुख्य व्यवहार:**

- volume, position के कुल volume से कम होना चाहिए
- BUY positions BID price पर SELL करके बंद होती हैं
- SELL positions ASK price पर BUY करके बंद होती हैं
- बची हुई position का ticket number वही रहता है
- default 10 points slippage का उपयोग करता है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.close_position_partial()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ validates volume < position.volume
    ↓ determines opposite order type
    ↓ fetches current price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest (opposite direction)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Call chain:**

1. Sugar मिलते हुए ticket को ढूँढ़ने के लिए सभी positions लेता है
2. position न मिलने पर ValueError उठाता है
3. volume < position.volume की पुष्टि करता है (>= होने पर error उठाता है)
4. उलटी दिशा का order type तय करता है (BUY→SELL, SELL→BUY)
5. मौजूदा tick price लेता है (SELL के लिए BID, BUY के लिए ASK)
6. उलटी दिशा और आंशिक volume के साथ OrderSendRequest बनाता है
7. Service.place_order() के ज़रिए order भेजता है
8. returned_code == 10009 होने पर True लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## कब उपयोग करें

**`close_position_partial()` का उपयोग करें, जब:**

- target पर कुछ profit लेना हो
- position से धीरे-धीरे बाहर निकलना हो
- position खुली रखते हुए exposure कम करना हो
- चरणबद्ध exit strategy लागू करनी हो

**इन स्थितियों में उपयोग न करें:**

- पूरी position बंद करनी हो (`close_position()` लें)
- volume, position के बराबर या उससे अधिक हो
- position पहले से बंद हो

---

## 🔗 उदाहरण

### उदाहरण 1: आधा profit लें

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

    # 0.1 lot की position खोलें
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Position खुली: #{ticket}, 0.10 lots")

    # profit आने की प्रतीक्षा करें (सरल उदाहरण)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # position का आधा हिस्सा बंद करें
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("0.05 lots बंद की गईं; 0.05 lots बाकी हैं")
    else:
        print("Partial close विफल हुआ")

```

### उदाहरण 2: चरणबद्ध exit strategy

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

    # 0.3 lot की position खोलें
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"position: #{ticket}, entry price {entry_price} पर 0.30 lots")

    # 3 चरणों में बाहर निकलें
    targets = [
        (entry_price + 0.0030, 0.10, "Target 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Target 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Target 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # कीमत के target तक पहुँचने की प्रतीक्षा करें
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} — {close_volume} lots बंद की गईं")
                    break

            await asyncio.sleep(5)

    print("सभी target मिले, position पूरी तरह बंद हुई")

```

### उदाहरण 3: profit होने पर risk घटाएँ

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

    # position खोलें
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # 50 pips profit पर 75% बंद करें, 25% चलने दें
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # 0.15 lots (75%) बंद करें और 0.05 lots (25%) रखें
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("75% बंद की गई; बाकी 25% trailing stop के साथ चलने दें")

                # बचे हुए 0.05 lots का SL breakeven पर ले जाएँ
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## आम गलतियाँ

**गलती 1: बहुत बड़ी volume देना**
```python
# position में 0.10 lots हैं
ticket = await sugar.buy_market(volume=0.10)

# त्रुटि: Can't close 0.10 or more
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**समाधान:** position के कुल volume से हमेशा कम बंद करें
```python
# पूरा नहीं, केवल कुछ हिस्सा बंद करें
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**गलती 2: बची हुई volume का हिसाब न रखना**
```python
# 0.10 lots की position खोलें
ticket = await sugar.buy_market(volume=0.10)

# 0.05 lots बंद करें
await sugar.close_position_partial(ticket, volume=0.05)

# त्रुटि: 0.06 बंद नहीं कर सकते (केवल 0.05 बाकी है)
await sugar.close_position_partial(ticket, volume=0.06)
```

**समाधान:** Track or check remaining volume
```python
# बंद करने से पहले position volume जाँचें
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"बाकी volume: {remaining}")

        # बचा हुआ volume ही बंद करें
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**गलती 3: हर partial close के बाद volume अपडेट न करना**
```python
# 0.30 lots की position खोलें
ticket = await sugar.buy_market(volume=0.30)

# चरणों में बंद करें
await sugar.close_position_partial(ticket, 0.10)  # 0.20 left
await sugar.close_position_partial(ticket, 0.10)  # 0.10 left
await sugar.close_position_partial(ticket, 0.10)  # 0.00 left

# त्रुटि: position पूरी तरह बंद हो चुकी है; आगे partial close के लिए ticket मान्य नहीं है
await sugar.close_position_partial(ticket, 0.05)
```

**समाधान:** Check if position still exists
```python
# हर partial close के बाद जाँचें कि position अभी खुली है
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # जाँचें कि position अभी खुली है या नहीं
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Position पूरी तरह बंद हुई")
```

---

## उपयोगी सुझाव

**सुझाव 1: Scale out with percentage**
```python
# मौजूदा position की volume लें
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # position का 50% बंद करें
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"{close_volume} lots बंद की गईं (50%)")
```

**सुझाव 2: Combine with SL adjustment**
```python
# position का कुछ हिस्सा बंद करें और SL को breakeven पर ले जाएँ
entry_price = 1.0850

# Close 50%
await sugar.close_position_partial(ticket, volume=0.05)

# बाकी position का SL breakeven पर ले जाएँ
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**सुझाव 3: Pyramid exit strategy**
```python
# pyramid तरीके से बाहर निकलें (पहले बड़ा volume बंद करें)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Close half
    (0.10, "33%"),  # Close third of remaining
    (0.05, "17%")   # Let small amount run
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"बंद कीं {label}: {volume} lots")

    await asyncio.sleep(60)  # Wait between exits
```

---

## 📚 यह भी देखें

- [close_position](close_position.md) - पूरी position बंद करें
- [close_all_positions](close_all_positions.md) - सभी positions बंद करें
- [modify_position_sltp](modify_position_sltp.md) - SL/TP बदलें
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY position खोलें
