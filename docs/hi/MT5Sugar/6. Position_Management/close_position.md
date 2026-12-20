# position पूरी तरह बंद करें (`close_position`)

> **Sugar method:** एक call में ticket number से खुली position बंद करता है।

**API जानकारी:**

* **विधि:** `sugar.close_position(ticket: int)`
* **रिटर्न:** सफलतापूर्वक बंद होने पर `True`, अन्यथा `False`
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Yes | - | position का ticket number to close |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `bool` | position बंद होने पर `True` (return_code == 10009), अन्यथा `False` |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- ticket number से पूरी position बंद करता है
- अपने-आप उलटी दिशा का market order बनाता है (BUY→SELL, SELL→BUY)
- सफलता का नतीजा boolean में लौटाता है
- terminal से मिले return code की पुष्टि करता है

**मुख्य व्यवहार:**

- BUY positions BID price पर SELL करके बंद होती हैं
- SELL positions ASK price पर BUY करके बंद होती हैं
- close विफल होने पर False लौटाता है (exception नहीं उठाता)
- सफल होने पर position terminal से हट जाती है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.close_position()
    ↓ builds OrderCloseRequest
MT5Service.close_order()
    ↓ calls
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Call chain:**

1. Sugar ticket के साथ OrderCloseRequest बनाता है
2. Sugar Service.close_order() call करता है
3. Service request को Account.order_close() तक पहुँचाता है
4. Account terminal को gRPC request भेजता है
5. terminal position बंद करने के लिए उलटी दिशा का market order बनाता है
6. Sugar return_code == 10009 (TRADE_RETCODE_DONE) की पुष्टि करता है
7. सफल होने पर True और विफल होने पर False लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## कब उपयोग करें

**`close_position()` का उपयोग करें, जब:**

- position पूरी तरह बंद करनी हो
- profit लेने या नुकसान सीमित करने के लिए खुद बंद करना हो
- emergency में position बंद करनी हो
- trading session के अंत में cleanup करना हो

**इन स्थितियों में उपयोग न करें:**

- कुछ volume ही बंद करना हो (`close_position_partial()` लें)
- सभी positions बंद करनी हों (`close_all_positions()` लें)
- position पहले से बंद हो

---

## 🔗 उदाहरण

### उदाहरण 1: position को सामान्य तरीके से बंद करना

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position खोलें
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position खुली: #{ticket}")

    # position बंद करें
    success = await sugar.close_position(ticket)

    if success:
        print(f"Position #{ticket} सफलतापूर्वक बंद कर दी गई")
    else:
        print(f"position बंद नहीं हो सकी #{ticket}")
```

### उदाहरण 2: profit जाँचकर बंद करें

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position खोलें
    ticket = await sugar.buy_market(volume=0.1)

    # profit पर नज़र रखें
    while True:
        profit = await sugar.get_floating_profit()
        print(f"मौजूदा profit: ${profit:.2f}")

        # Close if profit >= $50 or loss >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Position बंद हुई, profit: ${profit:.2f}")
                break
            else:
                print("Close विफल हुआ, फिर कोशिश करेंगे...")

        await asyncio.sleep(5)
```

### उदाहरण 3: कई positions बंद करें

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # कई positions खोलें
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Position {i+1}: #{ticket}")

    # हर position बंद करें
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"बंद किया #{ticket}")
        else:
            print(f"बंद नहीं हुआ #{ticket}")
```

---

## आम गलतियाँ

**गलती 1: रिटर्न वैल्यू न जाँचना**
```python
# गलत: यह मानना कि position हमेशा बंद हो जाएगी
await sugar.close_position(ticket)
# close विफल होने पर position अभी भी खुली हो सकती है!
```

**समाधान:** Always check return value
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Position {ticket} बंद नहीं हो सकी")
    # विफलता संभालें (दोबारा कोशिश करें, alert दें आदि)
```

**गलती 2: पहले से बंद position को फिर बंद करने की कोशिश**
```python
# position बंद करें
await sugar.close_position(ticket)

# त्रुटि: दोबारा बंद करने की कोशिश
await sugar.close_position(ticket)  # Returns False
```

**समाधान:** बंद positions पर नज़र रखें
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# बंद करने से पहले दोबारा जाँचें
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**गलती 3: market की स्थितियों को नज़रअंदाज़ करना**
```python
# weekend में market बंद रहता है
success = await sugar.close_position(ticket)  # Returns False
```

**समाधान:** Check market hours or handle gracefully
```python
success = await sugar.close_position(ticket)

if not success:
    # market बंद हो सकता है, connection में दिक्कत हो सकती है आदि।
    print("Position बंद नहीं हुई — market की स्थिति जाँचें")
```

---

## उपयोगी सुझाव

**सुझाव 1: मजबूती के लिए try-except इस्तेमाल करें**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Position बंद हुई")
    else:
        print("Close ने False लौटाया")

except Exception as e:
    print(f"Close के दौरान exception: {e}")
```

**सुझाव 2: Combine with position profit check**
```python
# बंद करने से पहले अंतिम profit लें
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Profit लेकर position बंद हुई: ${profit:.2f}")
```

**सुझाव 3: Close positions by magic number**
```python
# सभी positions लें
positions_data = await sugar._service.get_opened_orders()

# केवल दिए गए magic number वाली positions बंद करें
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"magic number {magic_to_close} वाली position बंद हुई: #{pos.ticket}")
```

---

## 📚 यह भी देखें

- [close_all_positions](close_all_positions.md) - सभी खुली positions बंद करें
- [close_position_partial](close_position_partial.md) - position का कुछ हिस्सा बंद करें
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY position खोलें
- [sell_market](../4.%20Simple_Trading/sell_market.md) - SELL position खोलें
