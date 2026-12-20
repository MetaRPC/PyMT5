# Position-ஐ முழுமையாக மூடுதல் (`close_position`)

> கொடுத்த ticket எண்ணுக்குரிய திறந்த வர்த்தக நிலையை மூடுகிறது.

**API தகவல்:**

* **முறை:** `sugar.close_position(ticket: int)`
* **திருப்பும் மதிப்பு:** மூடல் உறுதிசெய்யப்பட்டால் `True`; வேறு முடிவுக் குறியீடு கிடைத்தால் `False`
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ஆம் | - | மூட வேண்டிய வர்த்தக நிலையின் ticket எண் |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `bool` | `True` position மூடப்பட்டால் (return_code == 10009); இல்லையெனில் `False` |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- Ticket எண் மூலம் முழு position-ஐயும் மூடுகிறது
- எதிர்த் திசையில் market order-ஐத் தானாக உருவாக்குகிறது (BUY→SELL, SELL→BUY)
- வெற்றிநிலையை boolean ஆகத் திருப்புகிறது
- Terminal தரும் return code-ஐச் சரிபார்க்கிறது

**முக்கிய அம்சங்கள்:**

- BUY positions, BID விலையில் SELL மூலம் மூடப்படும்
- SELL positions, ASK விலையில் BUY மூலம் மூடப்படும்
- மூடல் தோல்வியடைந்தால் exception எழுப்பாமல் False திருப்புகிறது
- வெற்றியடைந்ததும் terminal-இலிருந்து position நீக்கப்படும்

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.close_position()
    ↓ builds OrderCloseRequest
MT5Service.close_order()
    ↓ அழைக்கிறது
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar, ticket உடன் `OrderCloseRequest` உருவாக்குகிறது
2. Sugar, `Service.close_order()` அழைக்கிறது
3. Service, `Account.order_close()`-க்கு அனுப்புகிறது
4. Account, terminal-க்கு gRPC request அனுப்புகிறது
5. Position-ஐ மூட terminal எதிர்த் திசையில் market order உருவாக்குகிறது
6. Sugar, `return_code` மதிப்பு `10009` (`TRADE_RETCODE_DONE`) ஆக உள்ளதா என்று சரிபார்க்கிறது.
7. வெற்றியடைந்தால் True, தோல்வியடைந்தால் False திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## எப்போது பயன்படுத்துவது?

**`close_position()` எப்போது பயன்படுத்துவது:**

- Position-இலிருந்து முழுமையாக வெளியேற வேண்டும்போது
- Profit எடுக்க அல்லது losses-ஐக் குறைக்க நேரடியாக மூடும்போது
- அவசரமாக position மூடும்போது
- Trading session முடிவில் positions-ஐ மூடும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- ஒரு பகுதியை மட்டும் மூட `close_position_partial()` பயன்படுத்தவும்
- எல்லா positions-ஐயும் மூட `close_all_positions()` பயன்படுத்தவும்
- Position ஏற்கெனவே மூடப்பட்டிருந்தால்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: அடிப்படை position மூடல்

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

    # Position திறக்கவும்
    ticket = await sugar.buy_market(volume=0.1)
    print(f"வர்த்தக நிலை திறக்கப்பட்டது: #{ticket}")

    # Position மூடவும்
    success = await sugar.close_position(ticket)

    if success:
        print(f"வர்த்தக நிலை #{ticket} மூடப்பட்டது")
    else:
        print(f"வர்த்தக நிலை #{ticket}-ஐ மூட முடியவில்லை")
```

### எடுத்துக்காட்டு 2: Profit சரிபார்த்து மூடுதல்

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

    # Position திறக்கவும்
    ticket = await sugar.buy_market(volume=0.1)

    # லாபத்தைக் கண்காணியுங்கள்.
    while True:
        profit = await sugar.get_floating_profit()
        print(f"தற்போதைய லாபம்: ${profit:.2f}")

        # லாபம் $50 அல்லது இழப்பு $20 எட்டினால் நிலையை மூடுங்கள்.
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"மூடுவதற்கு முன் பதிவான நிகர முடிவு: ${profit:.2f}")
                break
            else:
                print("மூடல் தோல்வியடைந்தது; மீண்டும் முயல்கிறது...")

        await asyncio.sleep(5)
```

### எடுத்துக்காட்டு 3: பல positions-ஐ மூடுதல்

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

    # பல positions திறக்கவும்
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"வர்த்தக நிலை {i+1}: #{ticket}")

    # ஒவ்வொரு position-ஐயும் மூடவும்
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"#{ticket} மூடப்பட்டது")
        else:
            print(f"#{ticket} தோல்வியடைந்தது")
```

---

## பொதுவான தவறுகள்

**தவறு 1: Return value-ஐச் சரிபார்க்காமல் விடுதல்**
```python
# தவறு: மூடல் எப்போதும் வெற்றியடையும் எனக் கருதுதல்
await sugar.close_position(ticket)
# மூடல் தோல்வியடைந்தால் position இன்னும் திறந்திருக்கலாம்!
```

**தீர்வு:** திரும்பும் மதிப்பை எப்போதும் சரிபார்க்கவும்
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"வர்த்தக நிலை {ticket}-ஐ மூட முடியவில்லை")
    # தோல்வியைக் கையாளுங்கள். உதாரணமாக, நிலையைச் சரிபார்த்து மீண்டும் முயலலாம் அல்லது எச்சரிக்கை அனுப்பலாம்.
```

**தவறு 2: ஏற்கெனவே மூடிய position-ஐ மீண்டும் மூட முயற்சித்தல்**
```python
# Position மூடவும்
await sugar.close_position(ticket)

# தவறு: மீண்டும் மூட முயற்சிக்கிறது
await sugar.close_position(ticket)  # முடிவு: False.
```

**தீர்வு:** மூடப்பட்ட positions-ஐக் கண்காணிக்கவும்
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# பின்னர்: மூடும் முன் சரிபார்க்கவும்
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**தவறு 3: சந்தை நிலையைப் புறக்கணித்தல்**
```python
# வார இறுதியில் சந்தை மூடப்பட்டுள்ளது
success = await sugar.close_position(ticket)  # முடிவு: False.
```

**தீர்வு:** சந்தை நேரத்தைச் சரிபார்க்கவும் அல்லது நிலையைச் சரியாகக் கையாளவும்
```python
success = await sugar.close_position(ticket)

if not success:
    # சந்தை மூடப்பட்டிருத்தல் அல்லது connection சிக்கல் போன்றவை காரணமாக இருக்கலாம்
    print("மூடல் தோல்வியடைந்தது - சந்தை நிலையைச் சரிபார்க்கவும்")
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: தோல்விகளைக் கையாள try-except பயன்படுத்தவும்**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("வர்த்தக நிலை மூடப்பட்டது")
    else:
        print("மூடும் கோரிக்கை வெற்றிபெறவில்லை")

except Exception as e:
    print(f"நிலையை மூடும்போது ஏற்பட்ட பிழை: {e}")
```

**குறிப்பு 2: Position profit சரிபார்ப்புடன் பயன்படுத்தவும்**
```python
# மூடும் முன் இறுதி profit-ஐப் பெறவும்
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"மூடுவதற்கு முன் பதிவான லாபம்: ${profit:.2f}")
```

**குறிப்பு 3: Magic number மூலம் positions-ஐ மூடவும்**
```python
# எல்லா positions-ஐயும் பெறவும்
positions_data = await sugar._service.get_opened_orders()

# குறிப்பிட்ட magic கொண்ட positions-ஐ மட்டும் மூடவும்
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"அடையாள எண் {magic_to_close} கொண்ட வர்த்தக நிலை மூடப்பட்டது: #{pos.ticket}")
```

---

## 📚 மேலும் படிக்க

- [close_all_positions](close_all_positions.md) - திறந்த positions அனைத்தையும் மூடவும்
- [close_position_partial](close_position_partial.md) - Position-இன் ஒரு பகுதியை மூடவும்
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY position திறக்கவும்
- [sell_market](../4.%20Simple_Trading/sell_market.md) - SELL position திறக்கவும்
