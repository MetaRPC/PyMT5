# SELL LIMIT order रखें (`sell_limit`)

> **Sugar method:** मौजूदा कीमत से ऊपर बेचने के लिए SELL LIMIT pending order रखता है।

**API जानकारी:**

* **विधि:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **रिटर्न:** Order ticket number (`int`)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def sell_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 इनपुट पैरामीटर

| Parameter | Type | Required | Default | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | trading symbol (न देने पर default symbol इस्तेमाल होगा) |
| `volume` | `float` | No | `0.01` | order का volume, lots में |
| `price` | `float` | Yes | `0.0` | limit price (मौजूदा BID से अधिक होना चाहिए) |
| `comment` | `str` | No | `""` | order comment (terminal में दिखाई देगा) |
| `magic` | `int` | No | `0` | order पहचानने के लिए magic number |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `int` | order का ticket number (unique identifier) |

**ये exceptions उठ सकते हैं:**

- `ValueError` symbol न दिया हो और default सेट न हो तो
- `RuntimeError` order placement विफल हो (returned_code != 10009) तो

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- pending SELL LIMIT order बनाता है
- BID price तय स्तर तक बढ़ने पर order trigger होता है
- trigger होने पर अपने-आप SELL position बन जाता है
- trigger या cancel होने तक order pending रहता है

**मुख्य व्यवहार:**

- SELL LIMIT price मौजूदा BID से अधिक होना चाहिए
- order केवल तय price या उससे बेहतर price पर execute होता है
- ऊँची कीमत पर बेचने के लिए (तेज़ी में बेचें)
- इसमें slippage नहीं होती (limit order तय price पर ही fill होता है)

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.sell_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Call chain:**

1. Sugar, TMT5_ORDER_TYPE_SELL_LIMIT के साथ OrderSendRequest बनाता है
2. Sugar request के साथ Service.place_order() call करता है
3. Service request को Account.order_send() तक पहुँचाता है
4. Account terminal को gRPC request भेजता है
5. Sugar returned_code == 10009 (TRADE_RETCODE_DONE) की पुष्टि करता है
6. result.order से order ticket लौटाता है
7. price तय स्तर तक पहुँचने तक order terminal में pending रहता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## कब उपयोग करें

**`sell_limit()` का उपयोग करें, जब:**

- ऊँची कीमत पर बेचना हो (तेज़ी की प्रतीक्षा करें)
- कीमत के उस स्तर पर पहुँचने से पहले entry की योजना बनानी हो
- कीमत पहले बढ़े और फिर गिरे, ऐसी उम्मीद हो (ऊँचाई पर बेचें)
- तेज़ी में बेचने की strategy लागू करनी हो

**इन स्थितियों में उपयोग न करें:**

- तुरंत position चाहिए (`sell_market()` लें)
- मौजूदा कीमत से नीचे बेचना हो (`sell_stop()` लें)
- कीमत limit level तक शायद न पहुँचे (market order पर विचार करें)

---

## 🔗 उदाहरण

### उदाहरण 1: बुनियादी SELL LIMIT order

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # मौजूदा BID: 1.0850
    # मौजूदा कीमत से ऊपर 1.0860 पर SELL LIMIT रखें
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT order लगाया गया: #{ticket}")

# Output:
# SELL LIMIT order placed: #123456792
```

### उदाहरण 2: Take Profit के लक्ष्य

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # पहले BUY position खोलें
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY position: #{buy_ticket}")

    # profit targets के रूप में SELL LIMIT orders रखें
    # मौजूदा कीमत: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # Take profit 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # Take profit 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Profit का लक्ष्य: #{ticket}, कीमत {price}")
```

### उदाहरण 3: resistance level पर SELL

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ज्ञात resistance level
    resistance = 1.0900

    # मौजूदा कीमत
    bid = await sugar.get_bid()

    # resistance से नीचे होने पर ही order रखें
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"Resistance पर SELL LIMIT {resistance}: #{ticket}")

        # resistance तक की दूरी
        pips_away = (resistance - bid) / 0.0001
        print(f"Resistance की दूरी {pips_away:.1f} pips है")
    else:
        print("कीमत पहले से resistance level से ऊपर है")
```

---

## आम गलतियाँ

**गलती 1: कीमत मौजूदा BID से नीचे रखना**
```python
# त्रुटि: SELL LIMIT की कीमत मौजूदा कीमत से ऊपर होनी चाहिए
# मौजूदा BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Below current price
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**समाधान:** Ensure limit price is above current BID
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (above current)
ticket = await sugar.sell_limit(price=limit_price)
```

**गलती 2: इसे BUY position बंद करने का तरीका समझना**
```python
# गलत: यह मानना कि SELL LIMIT से BUY position बंद हो जाएगी
buy_ticket = await sugar.buy_market()

# इससे BUY position बंद नहीं होती
# इससे नया pending SELL LIMIT order बनता है
sell_ticket = await sugar.sell_limit(price=1.0870)

# BUY position बंद करने के लिए यह इस्तेमाल करें:
await sugar.close_position(buy_ticket)
```

**गलती 3: मौजूदा कीमत से बहुत दूर होना**
```python
# कीमत बहुत दूर हो तो order शायद कभी fill न हो
bid = await sugar.get_bid()  # 1.0850

# 500 pips ऊपर रख रहे हैं (कीमत शायद वहाँ न पहुँचे)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# order अनिश्चित समय तक pending रह सकता है
```

**समाधान:** Use realistic price targets
```python
bid = await sugar.get_bid()

# उचित लक्ष्य: 20–50 pips ऊपर
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## उपयोगी सुझाव

**सुझाव 1: Grid selling strategy**
```python
# मौजूदा कीमत से ऊपर कई SELL LIMIT orders रखें
bid = await sugar.get_bid()

# हर 10 pips पर grid बनाएँ
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Grid स्तर {i}: {price}")
```

**सुझाव 2: Combine with support/resistance**
```python
# technical analysis: resistance पर order लगाएँ
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# ऊपर वाले सबसे नज़दीकी resistance पर SELL LIMIT रखें
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Resistance पर order लगाया गया: {level}")
        break
```

---

## 📚 यह भी देखें

- [buy_limit](buy_limit.md) - BUY LIMIT pending order रखें
- [sell_stop](sell_stop.md) - SELL STOP pending order रखें
- [sell_market](sell_market.md) — तुरंत SELL position खोलें
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) — SL/TP के साथ SELL LIMIT
