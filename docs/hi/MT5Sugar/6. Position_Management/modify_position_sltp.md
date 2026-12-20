# position का SL/TP बदलें (`modify_position_sltp`)

> **Sugar method:** खुली position का Stop Loss और/या Take Profit बदलता है।

**API जानकारी:**

* **विधि:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **रिटर्न:** सफलतापूर्वक बदलाव होने पर `True`, अन्यथा `False`
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Yes | - | position का ticket number |
| `sl` | `Optional[float]` | No | `None` | Stop Loss की नई कीमत (None to keep current) |
| `tp` | `Optional[float]` | No | `None` | Take Profit की नई कीमत (None to keep current) |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `bool` | बदलाव सफल होने पर `True` (return_code == 10009), अन्यथा `False` |

**ये exceptions उठ सकते हैं:**
- दिए गए ticket वाली position न मिलने पर `ValueError`

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- ticket से मौजूदा position ढूँढ़ता है
- Stop Loss और/या Take Profit बदलता है
- जिन values में बदलाव नहीं किया, उन्हें जस का तस रखता है
- terminal से बदलाव की पुष्टि करता है

**मुख्य व्यवहार:**

- मौजूदा SL या TP को जस का तस रखने के लिए `None` दें
- broker का minimum stop level मानना ज़रूरी है
- SL/TP position की दिशा के अनुसार सही होना चाहिए
- बदलाव विफल होने पर False लौटाता है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.modify_position_sltp()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ finds position, preserves current SL/TP
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ calls
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Call chain:**

1. Sugar Service.get_opened_orders() से सभी positions लेता है
2. Sugar दिए गए ticket वाली position ढूँढ़ता है
3. position न मिलने पर ValueError उठाता है
4. नई value None हो तो मौजूदा SL/TP जस का तस रखता है
5. Sugar ticket और नए SL/TP के साथ OrderModifyRequest बनाता है
6. Sugar Service.modify_order() call करता है
7. Service request को Account.order_modify() तक पहुँचाता है
8. returned_code == 10009 होने पर True, अन्यथा False लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## कब उपयोग करें

**`modify_position_sltp()` का उपयोग करें, जब:**

- position profit में जाने के बाद Stop Loss बदलना हो
- position खुलने के बाद Take Profit सेट करना हो
- trailing stop strategy लागू करनी हो
- risk management में बदलाव करने हों

**इन स्थितियों में उपयोग न करें:**

- केवल SL बदलना हो (स्पष्टता के लिए `modify_position_sl()` लें)
- केवल TP बदलना हो (स्पष्टता के लिए `modify_position_tp()` लें)
- position पहले से बंद हो

---

## 🔗 उदाहरण

### उदाहरण 1: मौजूदा position में SL/TP जोड़ें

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

    # position खोलें without SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position खुली: #{ticket}")

    # खुलने के बाद SL/TP जोड़ें
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss at 1.0800
        tp=1.0950   # Take Profit at 1.0950
    )

    if success:
        print("SL/TP सफलतापूर्वक जोड़े गए")
    else:
        print("SL/TP जोड़ना विफल हुआ")

```

### उदाहरण 2: Stop Loss को breakeven पर ले जाएँ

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

    # 1.0850 पर BUY position खोलें
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Initial SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # position monitor करें
    while True:
        current_price = await sugar.get_bid()

        # 30 pips profit होने पर SL breakeven पर ले जाएँ
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Move SL to entry (breakeven)
                tp=None          # Keep TP unchanged
            )

            if success:
                print("Stop Loss breakeven पर ले जाया गया")
                break

        await asyncio.sleep(5)

```

### उदाहरण 3: trailing stop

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

    # BUY position खोलें
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Initial SL 50 pips

    # शुरुआती SL सेट करें
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # stop को price के साथ आगे बढ़ाएँ
    while True:
        current_price = await sugar.get_bid()

        # अब तक की सबसे अच्छी कीमत update करें
        if current_price > best_price:
            best_price = current_price

            # नया SL निकालें
            new_sl = best_price - trailing_distance

            # SL को केवल ऊपर ले जाएँ, नीचे नहीं
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL को यहाँ तक आगे बढ़ाया {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## आम गलतियाँ

**गलती 1: SL/TP की गलत दिशा चुनना**
```python
# BUY position 1.0850 पर खुली
ticket = await sugar.buy_market()

# त्रुटि: SL entry price से ऊपर और TP उससे नीचे है (क्रम उलटा है!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # गलत: SL above entry
    tp=1.0800   # गलत: TP below entry
)
# बदलाव संभवतः विफल होगा
```

**समाधान:** Remember BUY: SL below, TP above
```python
# 1.0850 पर BUY position
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Correct: SL below entry
    tp=1.0950   # Correct: TP above entry
)
```

**गलती 2: position न मिलने की स्थिति न संभालना**
```python
# position पहले ही बंद हो चुकी है या ticket अमान्य है
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**समाधान:** Check position exists first
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Position {ticket} नहीं मिली")
```

**गलती 3: SL/TP मौजूदा कीमत के बहुत पास रखना**
```python
# Broker के अनुसार stop level कम-से-कम 10 pips होना चाहिए
bid = await sugar.get_bid()  # 1.0850

# त्रुटि: SL only 2 pips away (broker minimum is 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Too close!
)
# False लौटाता है
```

**समाधान:** Respect broker's minimum stop level
```python
bid = await sugar.get_bid()

# कम से कम broker का minimum रखें (जैसे, 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips away
)
```

---

## उपयोगी सुझाव

**सुझाव 1: Modify only what you need**
```python
# केवल SL बदलें, TP को जस का तस रखें
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# केवल TP बदलें, SL को जस का तस रखें
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# दोनों बदलें
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**सुझाव 2: Remove SL/TP by setting to 0**
```python
# Stop Loss और Take Profit हटाएँ
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**सुझाव 3: Batch modify multiple positions**
```python
# सभी positions का SL बदलें
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # सभी मुनाफ़े वाली positions का SL breakeven पर ले जाएँ
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Entry price
            tp=None
        )
        print(f"Position #{pos.ticket} का SL breakeven पर ले जाया गया")
```

---

## 📚 यह भी देखें

- [modify_position_sl](modify_position_sl.md) - केवल Stop Loss बदलें
- [modify_position_tp](modify_position_tp.md) - केवल Take Profit बदलें
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP के साथ खोलें
- [close_position](close_position.md) - position पूरी तरह बंद करें
