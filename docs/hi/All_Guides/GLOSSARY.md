# PyMT5 शब्दावली

> इस project में इस्तेमाल होने वाले खास शब्द और अवधारणाएँ। इसमें PyMT5 की architecture, components और codebase में प्रयुक्त trading automation terms शामिल हैं।

---

## 🏗️ Architecture से जुड़े शब्द

### तीन-tier architecture

PyMT5 का मुख्य design pattern, जिसमें abstraction के तीन levels हैं:

- **Tier 1 (MT5Account):** MT5 terminal के साथ low-level gRPC communication
- **Tier 2 (MT5Service):** dataclasses और Python types वाले wrapper methods
- **Tier 3 (MT5Sugar):** तैयार patterns वाले आसान high-level methods

---

### MT5Account

**🔹 स्तर 1 — Low-Level API**

यह base layer gRPC protocol के ज़रिए MT5 terminal तक सीधी पहुँच देती है।

**मुख्य विशेषताएँ:**

- MT5 terminal को सीधे raw gRPC calls
- automatic reconnection के साथ built-in connection resilience
- protobuf Request/Response objects के साथ काम करती है
- पूरा control, लेकिन सबसे अधिक complexity
- MT5 के सभी operations के लिए **43 async methods**
- protobuf Data objects लौटाती है
- exponential backoff के साथ automatic reconnection
- UUID tracking के साथ session management

**कब इस्तेमाल करें:** जब advanced users को बारीक control, custom integrations या अपने wrappers बनाने हों।

**फ़ाइल:** `package/MetaRpcMT5/mt5_account.py` (लगभग 1900 lines) — `MetaRpcMT5` से export होने वाली class

**दस्तावेज़:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Tier 2 — Wrappers API**

यह middle layer proto की complexity के बिना सरल method signatures देती है।

**मुख्य विशेषताएँ:**

- साफ़ Python types (float, int, str, datetime) लौटाती है
- protobuf के `.data` wrappers को अपने-आप unpack करती है
- Timestamp को datetime objects में बदलती है
- type conversion (proto से Python primitives/dataclasses में)
- सरल method names
- auto-normalization नहीं करती (precision आप तय करते हैं)
- आम उपयोगों के लिए **37 methods**
- मुख्य उद्देश्य: MT5Sugar के लिए architectural middleware layer

**Methods से मिलने वाला फ़ायदा:**

- ✅ **11 HIGH/VERY HIGH value methods** — कई RPC calls को एक करना, जटिल protobuf unpacking और datetime conversion

- ⚪ **25 NONE/LOW value methods** — सीधे pass-through या एक field निकालने वाले सरल methods

**कब इस्तेमाल करें:** ऐसी custom strategies बनाते समय जिन्हें Sugar से ज़्यादा control, लेकिन MT5Account से कम complexity चाहिए।

**फ़ाइल:** `src/pymt5/mt5_service.py` (1200+ lines)

**दस्तावेज़:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Tier 3 — आसान API**

आम trading operations के लिए high-level API।

**मुख्य विशेषताएँ:**

- तुरंत access के लिए properties (`await sugar.balance`)
- context manager का support (`async with MT5Sugar(service) as sugar`)
- magic numbers के बजाय Enums (`Period.TODAY`, `OrderType.BUY`)
- smart defaults वाले एकसमान methods
- एक line में होने वाले operations
- हर जगह type hints
- सबसे सरल API, edge cases भी संभालती है
- 95% उपयोगों के लिए **शुरुआत का सबसे अच्छा विकल्प**
- कुल **62 methods + 7 properties = 69**

**मुख्य सुविधाएँ:**

- `buy_market(symbol, volume)` — एक line में position खोलें
- `calculate_position_size(symbol, risk_percent, sl_pips)` — risk के आधार पर volume की automatic गणना
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` — pips में SL/TP के साथ position खोलें
- `get_balance()`, `get_equity()` — account की जानकारी पाने वाले async methods
- `close_all_positions()` — आपातकालीन exit

**कब इस्तेमाल करें:** तेज़ी से development, prototyping, सरल strategies और छोटे scripts के लिए।

**फ़ाइल:** `src/pymt5/mt5_sugar.py` (2100+ lines)

**दस्तावेज़:** [MT5Sugar Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python से जुड़ी अवधारणाएँ

### Async/Await pattern
Python का built-in asynchronous programming model।

**PyMT5 के सभी methods async हैं:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # बनाएँ और connect करें
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # सभी async operations के लिए `await` ज़रूरी है
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# async function चलाएँ
asyncio.run(main())
```

**async क्यों?**

- gRPC calls के लिए non-blocking I/O
- कई operations में बेहतर performance
- streaming data को कुशलता से संभाल सकता है
- network operations के लिए Python का standard pattern

**दस्तावेज़:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Python के structured data containers।

**MT5Service, साफ़ data structures के लिए dataclasses इस्तेमाल करता है:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # account का login number
    balance: float                                  # account का balance
    equity: float                                   # equity (balance + floating P&L)
    user_name: str                                  # ग्राहक का नाम
    leverage: int                                   # account का leverage (जैसे 100)
    trade_mode: Any                                 # trade mode (demo/real/contest)
    company_name: str                               # broker company का नाम
    currency: str                                   # जमा राशि की currency
    server_time: Optional[datetime]                 # server का समय
    utc_timezone_shift_minutes: int                 # UTC timezone का अंतर
    credit: float                                   # credit सुविधा
    margin: float                                   # इस्तेमाल किया गया margin
    free_margin: float                              # उपलब्ध margin
    margin_level: float                             # margin level %
    profit: float                                   # floating P&L

# इस्तेमाल का उदाहरण
summary = await service.get_account_summary()
print(f"शेष राशि: {summary.balance}")  # attribute को सीधे access करें
print(f"समय: {summary.server_time}")  # Already datetime object
```

**फ़ायदे:**

- IDE autocomplete के लिए type hints
- attribute को सीधे access करें (dict keys की ज़रूरत नहीं)
- `__repr__` और `__eq__` अपने-आप उपलब्ध
- `frozen=True` होने पर data बदला नहीं जा सकता

---

### Async generators
Python में data को asynchronous तरीके से stream करने का तरीका।

**Streaming methods async generators लौटाते हैं:**
```python
# stream से async generator मिलता है
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"समय: {tick.time}")

    # ज़रूरत पड़ने पर loop से बाहर निकल सकते हैं
    if some_condition:
        break

# loop से बाहर निकलने पर cleanup अपने-आप होता है
```

**ज़रूरी नियम:**

- data लेने के लिए `async for` इस्तेमाल करें
- `break` करने पर generator अपने-आप रुक जाता है
- manually cleanup करने की ज़रूरत नहीं
- सीमित scope वाली streaming के लिए `async with` इस्तेमाल कर सकते हैं

**timeout के साथ उदाहरण:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("प्रोसेसिंग का समय समाप्त हुआ")
```

---

### ➕ Properties
Python के ऐसे computed attributes जो साधारण fields जैसे दिखते हैं।

**MT5Sugar तुरंत access के लिए properties इस्तेमाल करता है:**

```python
# Properties — parentheses लगाने की ज़रूरत नहीं!
balance = await sugar.balance       # sugar.get_balance() लिखने की ज़रूरत नहीं
equity = await sugar.equity         # sugar.get_equity() लिखने की ज़रूरत नहीं
margin = await sugar.margin         # sugar.get_margin() लिखने की ज़रूरत नहीं
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# ये सभी async properties हैं
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**फ़ायदे:**

- ज़्यादा साफ़ syntax
- attribute access जैसा syntax
- अंदर से फिर भी async ही है
- छोटे scripts के लिए सुविधाजनक

---

### Context managers
Python में resources की automatic cleanup करने का तरीका।

**MT5Sugar, `async with` को support करता है:**
```python
# पूरा stack बनाएँ
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# context manager के साथ Sugar इस्तेमाल करें
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# काम पूरा होने पर cleanup करें
await account.disconnect()
```

**context managers क्यों?**

- code की संरचना साफ़ रहती है
- Python का standard pattern
- resources का इस्तेमाल तय scope तक सीमित रहता है

**ज़रूरी: cleanup manually करना होगा**

काम पूरा होने पर `await account.disconnect()` call करें। इससे persistent gRPC connection (`account.channel`) बंद होता है और resources release होते हैं:

- persistent gRPC connection बंद करें
- network resources release करें
- connection leaks रोकें
- बंद करते समय DEADLINE_EXCEEDED errors से बचें

`disconnect()` call न करने पर connection खुला रहता है, जिससे resource leaks या program बंद होते समय errors हो सकते हैं।

**सही cleanup वाला सुझाया गया तरीका:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # यहाँ अपना काम करें
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # हमेशा cleanup करें
```

---

## 📦 Technical अवधारणाएँ

### Auto-normalization
trading parameters को broker की ज़रूरतों के अनुसार अपने-आप adjust करना।

**क्या-क्या normalize होता है:**

- **Volumes:** broker के volume step के अनुसार round होते हैं (जैसे 0.01 lot)
- **Prices:** सिम्बल के tick size/digits के अनुसार round होते हैं (जैसे EURUSD के लिए 5 decimal places)
- **Stop Loss / Take Profit:** सिम्बल की precision के अनुसार adjust होते हैं

**कहाँ:** normalization MT5 terminal खुद करता है (MT5Service और MT5Sugar, दोनों को इसका लाभ मिलता है।)

**उदाहरण:**
```python
# आप देते हैं: volume=0.0234
# terminal इसे volume=0.02 में normalize करता है (अगर broker का step 0.01 हो)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**ज़रूरत पड़ने पर manually normalize करें:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# volume step पाएँ
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# step के अनुसार round करें
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# नतीजा: 0.02

# price normalize करने के लिए सिम्बल के digits पाएँ
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# price को digits के अनुसार round करें
price = 1.09876543
normalized_price = round(price, digits)
# नतीजा: 1.09877 (5-digit broker के लिए)
```

---

### Risk के आधार पर volume की गणना

fixed lot size की जगह तय monetary risk के आधार पर position size की गणना करें।

**सूत्र:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parameters:**

- `risk_amount` — वह रकम जिसे आप risk में डालने को तैयार हैं (जैसे $50)
- `stop_loss_pips` — SL की दूरी, pips में (जैसे 20 pips)
- नतीजा: ऐसा lot size जिसमें SL hit होने पर ठीक $50 का risk हो

**Methods (MT5Sugar):**

```python
# तय risk के लिए volume निकालें
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 50-pip SL पर 2% risk

# risk के आधार पर calculation करके BUY करें
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**कब उपयोगी है:** सभी trades में risk management एकसमान रखने के लिए।

---

### Points और Pips में अंतर
**Point:** किसी सिम्बल की कीमत में सबसे छोटा बदलाव (1 tick)।

**Pip:** forex में इस्तेमाल होने वाली पारंपरिक इकाई (अधिकांश pairs में 0.0001)।

**इनका संबंध:**

- **5-digit brokers:** 1 pip = 10 points (EURUSD में 1.10000 से 1.10010 = 1 pip)
- **3-digit brokers:** 1 pip = 1 point (USDJPY में 110.00 से 110.01 = 1 pip)

**PyMT5 में:** एकरूपता बनाए रखने के लिए सभी APIs **points** का इस्तेमाल करती हैं।

**रूपांतरण:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# point का size पाएँ
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# 5-digit broker में point = 0.00001

# pips को points में बदलें
pips = 20
points = pips * 10  # 5-digit pairs के लिए
```

**Points क्यों?** ये सभी instruments (forex, metals, indices, crypto) में लागू होते हैं।

---

### Pip के आधार पर काम करने वाले methods
forex traders के लिए सुविधाजनक methods, जो points की जगह pips इस्तेमाल करते हैं।

**Methods (MT5Sugar):**

```python
# pips में SL/TP के साथ Market orders
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# या alias इस्तेमाल करें
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# या alias इस्तेमाल करें
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# pips में SL/TP वाले pending orders (absolute price देना ज़रूरी है)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**फ़ायदे:**

- SL/TP pips में तय करें (forex traders के लिए परिचित तरीका)
- price में automatic conversion
- manually calculation करने से कम errors

---

### Trailing Stop

ऐसा dynamic Stop Loss जो profit की दिशा में price के साथ आगे बढ़ता है।

**यह कैसे काम करता है:**

1. Position शुरुआती SL के साथ खुलती है
2. Profit तय सीमा तक पहुँचता है (जैसे +40 pips)
3. SL breakeven या उससे बेहतर स्तर पर चला जाता है
4. SL तय दूरी बनाए रखते हुए price के साथ आगे बढ़ता रहता है
5. Price अनुकूल दिशा में जाने पर profit सुरक्षित होता जाता है

**इसे लागू करने का उदाहरण:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # profit जाँचने के लिए position पाएँ
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollars
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # For 5-digit

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # SL को केवल ऊपर ले जाएँ (BUY position के लिए)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**कब उपयोगी है:** trend वाले markets में profit सुरक्षित रखने के लिए।

---

### Hedging
मौजूदा profit/loss के स्तर को स्थिर करने के लिए उलटी दिशा में position खोलना।

**यह कैसे काम करता है:**

1. मुख्य position खुली है (जैसे BUY EURUSD, 0.1 lot)
2. Price आपके विरुद्ध जाती है (-50 pips)
3. Hedge खुलता है: SELL EURUSD, 0.1 lot
4. Net position = 0 (नुकसान -50 pips पर स्थिर हो जाता है)

**उद्देश्य:**

- stop-loss पर बंद करने के बजाय नुकसान को स्थिर करना
- volatility/news के दौरान position की रक्षा करना
- बाहर निकलने के बेहतर मौके का इंतज़ार करना

**इसे लागू करना:**
```python
# मुख्य position
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... price आपके विरुद्ध जाती है ...

# hedge खोलें
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# net position = 0, नुकसान स्थिर
```

**WARNING:** हर broker या regulation hedging की अनुमति नहीं देता। आम तौर पर US brokers hedging support नहीं करते।

---

### Pending order
ऐसा order जो price तय स्तर पर पहुँचने पर अपने-आप execute होता है।

**प्रकार:**

- **BUY LIMIT:** मौजूदा price से नीचे खरीदें (पहले गिरावट, फिर बढ़त की उम्मीद)
- **SELL LIMIT:** मौजूदा price से ऊपर बेचें (पहले बढ़त, फिर गिरावट की उम्मीद)
- **BUY STOP:** मौजूदा price से ऊपर खरीदें (ऊपर की ओर breakout की उम्मीद)
- **SELL STOP:** मौजूदा price से नीचे बेचें (नीचे की ओर breakout की उम्मीद)

**Methods (MT5Sugar):**

```python
# SL/TP के बिना BUY LIMIT
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# SL/TP के साथ BUY LIMIT
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# SL/TP के बिना SELL STOP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# SL/TP के साथ SELL STOP (इसके लिए अलग method नहीं है; sell_stop और modify इस्तेमाल करें)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC और protocol से जुड़े शब्द

### gRPC

HTTP/2 का इस्तेमाल करने वाला high-performance RPC (Remote Procedure Call) framework।

**PyMT5 में:**

- MT5Account tier, MT5 terminal को gRPC requests भेजता है
- terminal पर gRPC server चलता है (gateway के ज़रिए configure किया जाता है)
- सभी operations में Request/Response pattern
- non-blocking calls के लिए Async/await

**Connection सेटअप:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**दस्तावेज़:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers — Google का language-neutral data serialization format।

**PyMT5 में:**

- MT5Account के सभी methods protobuf Request/Response इस्तेमाल करते हैं
- `.proto` files से generate होते हैं
- कुशल binary serialization
- type-safe message structures (जिनके type की जाँच की जा सके)

**उदाहरण:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account level — protobuf response को अंदर ही unpack कर लेता है
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# float लौटाता है (जैसे 10000.0)
# NOTE: return करने से पहले method अंदरूनी तौर पर res.data.requested_value निकालता है

# MT5Service level — नतीजा वही, केवल method का नाम अलग
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# float लौटाता है (जैसे 10000.0)
```

**MT5Account और MT5Service दोनों साफ़ Python types (float, int, str) लौटाते हैं, protobuf objects नहीं।**

---

### ℹ️ Return codes

Protobuf return codes बताते हैं कि operation सफल हुआ या नहीं।

**आम codes:**

- **10009** = सफल (TRADE_RETCODE_DONE)
- **10008** = pending order लगाया गया (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Request अस्वीकार हुई
- **10013** = अमान्य request
- **10014** = अमान्य volume
- **10015** = अमान्य price
- **10016** = अमान्य stops
- **10018** = market बंद है
- **10019** = पर्याप्त funds नहीं हैं
- **10031** = trade server से connection नहीं है

**हर trading operation में returned_code ज़रूर जाँचें।**

**उदाहरण:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Trade सफल हुआ! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("पर्याप्त funds नहीं हैं")
else:
    print(f"Trade विफल हुआ: code {result.returned_code}")
```

**दस्तावेज़:** [रिटर्न कोड संदर्भ](RETURN_CODES_REFERENCE.md)

---

### 📡 Streaming pattern
async generators के ज़रिए real-time data streams।

**Streaming methods:**
```python
# tick data stream करें
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # cleanup अपने-आप होता है

# trade events stream करें
async for trade_data in account.on_trade():
    print(f"प्रकार: {trade_data.type}")
    if trade_data.event_data:
        print(f"नए orders: {len(trade_data.event_data.new_orders)}")

# position profit stream करें (हर 500ms पर poll करें)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**ज़रूरी नियम:**

- stream से data लेने के लिए `async for` इस्तेमाल करें
- stream रोकने के लिए `break` करें (cleanup अपने-आप होता है)
- manually cleanup करने की ज़रूरत नहीं
- समय सीमा तय करने के लिए asyncio.timeout इस्तेमाल कर सकते हैं (Python 3.11+)

**timeout के साथ:**
```python
import asyncio

# Python 3.11 या नया version
async with asyncio.timeout(60):  # अधिकतम 60 seconds
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 या पुराने version में asyncio.wait_for इस्तेमाल करें
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**दस्तावेज़:** [gRPC stream प्रबंधन](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Trading से जुड़े शब्द

### Trading के मूल शब्द

MT5 के साथ काम शुरू करने से पहले हर trader को इन बुनियादी अवधारणाओं को समझना चाहिए।

| Term | विवरण | उदाहरण / जानकारी |
|------|-------------|-------------------|
| **Bid** | वह price जिस पर broker आपसे **खरीदता** है (आप Bid पर **बेचते** हैं) | EURUSD Bid: 1.10000 |
| **Ask** | वह price जिस पर broker आपको **बेचता** है (आप Ask पर **खरीदते** हैं) | EURUSD Ask: 1.10002 |
| **Spread** | Ask और Bid के बीच का अंतर (broker का commission) | Ask 1.10002 - Bid 1.10000 = 2 pips का spread |
| **Long / Buy** | BUY position खोलना (price बढ़ने पर profit होता है) | 1.10000 पर EURUSD खरीदें और 1.10050 पर बंद करें = +50 pips profit |
| **Short / Sell** | SELL position खोलना (price गिरने पर profit होता है) | 1.10000 पर EURUSD बेचें और 1.09950 पर बंद करें = +50 pips profit |
| **Position** | खुला trade (BUY या SELL), जिसमें profit या loss हो सकता है | 1.10000 पर BUY 0.1 lot EURUSD (अभी +$50 profit में) |
| **Order** | position खोलने का निर्देश | Market Order (तुरंत), Pending Order (तय price पर) |
| **Market Order** | ऐसा order जो मौजूदा price पर तुरंत execute होता है | मौजूदा Ask price पर BUY EURUSD |
| **Pending Order** | ऐसा order जो price तय level पर पहुँचने पर अपने-आप trigger होता है | 1.09950 पर BUY LIMIT (जब price उस स्तर तक गिर जाए) |
| **Lot / Volume** | position का size (1 lot = base currency की 100,000 units) | 0.01 lot = 1,000 units (micro lot) |
| **Stop Loss (SL)** | loss सीमित करने के लिए automatic exit का price level | 1.09950 पर SL लगाने से नुकसान 50 pips तक सीमित रहता है |
| **Take Profit (TP)** | profit लेने के लिए automatic exit का price level | 1.10050 पर TP लगाने से 50 pips का profit सुरक्षित होता है |
| **Pip** | price movement की मानक इकाई (अधिकांश forex pairs में 0.0001) | EURUSD में 1.10000 से 1.10001 = 1 pip |
| **Point** | price का सबसे छोटा movement (1 tick) | 5-digit broker में: 1 pip = 10 points |
| **Leverage** | broker से मिला उधार capital (जैसे 1:100) | 1:100 leverage पर $1,000 margin से $100,000 की position control कर सकते हैं |
| **Margin** | खुली positions के लिए collateral के रूप में रोकी गई रकम | 1:100 leverage पर 1 lot EURUSD खोलने के लिए $1,000 margin चाहिए |
| **Free Margin** | नई positions खोलने के लिए उपलब्ध रकम | Balance $10,000 - Margin $1,000 = Free Margin $9,000 |
| **Balance** | खुली positions को गिने बिना account में मौजूद funds | शुरुआती जमा + बंद trades का profit/loss |
| **Equity** | account की मौजूदा value (Balance +/- floating profit/loss) | Balance $10,000 + Floating profit $500 = Equity $10,500 |
| **Floating P/L** | खुली positions का unrealized profit/loss | Position अभी +$50 profit में है (अभी बंद नहीं हुई) |
| **Margin Level** | Equity और Margin का अनुपात (%) | Equity $10,500 / Margin $1,000 = 1050% |
| **Margin Call** | Margin Level तय सीमा से नीचे आने पर मिलने वाली चेतावनी | Margin Level 100% होने पर broker चेतावनी देता है |
| **Stop Out** | Margin Level बहुत कम होने पर positions को ज़बरदस्ती बंद करना | Margin Level 50% होने पर broker positions बंद करता है |
| **Drawdown** | सबसे ऊँचे balance/equity से आई गिरावट | Peak $11,000 से मौजूदा $10,000 तक = $1,000 drawdown (9.09%) |
| **Slippage** | अपेक्षित और execute हुई price के बीच का अंतर | 1.10000 की request, 1.10003 पर execute हुई = 3 pips slippage |

**API इस्तेमाल करते समय ध्यान दें:**

```python
# prices पाएँ
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# account की स्थिति पाएँ
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# positions खोलें
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# positions बंद करें
await sugar.close_position(buy_ticket)

# SL/TP बदलें
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Risk की रकम
Stop Loss hit होने पर आप जितनी रकम का risk लेने को तैयार हैं।

**उदाहरण:** $50 risk per trade means if SL hits, you lose exactly $50.

**इसमें इस्तेमाल:**

```python
# 50-pip SL पर 2% risk के लिए volume निकालें
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# risk के आधार पर calculation करके खोलें
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# balance का ठीक 2% risk
```

---

### Breakeven
risk हटाने के लिए Stop Loss को entry price पर ले जाना।

**उदाहरण:**

- Entry: 1.10000 पर BUY
- Price बढ़कर 1.10050 पहुँचती है (+50 pips profit)
- SL को 1.09950 से 1.10000 पर ले जाएँ (breakeven)
- अब risk नहीं: सबसे खराब स्थिति में breakeven होगा

**इसे लागू करना:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid trading
ऐसी strategy जिसमें मौजूदा price के ऊपर और नीचे बराबर अंतराल पर कई pending orders लगाए जाते हैं।

**यह कैसे काम करता है:**

1. मौजूदा price से नीचे Buy Limit orders लगाएँ (जैसे हर 20 pips पर)
2. मौजूदा price से ऊपर Sell Limit orders लगाएँ (जैसे हर 20 pips पर)
3. Price के ऊपर-नीचे होने पर orders trigger होते हैं और TP पर बंद होते हैं
4. यह ranging markets में सबसे अच्छा काम करती है

**उदाहरण:**
```
Price: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**इसे लागू करना:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # pips को points में बदलें

    # Ask से नीचे Buy Limit लगाएँ
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Bid से ऊपर Sell Limit लगाएँ
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**WARNING:** ज़्यादा volatility में कई orders trigger हो सकते हैं, जिससे exposure बढ़ता है।

---

### Scalping
छोटे profits (5–25 pips) और पास के stops (10–20 pips) वाली तेज़ trading strategy।

**विशेषताएँ:**

- बहुत कम समय तक position खुली रखना (कुछ seconds से minutes तक)
- ज़्यादा winning trades, हर trade में कम profit
- आम तौर पर Risk:Reward अनुपात 1:1 से 1:2
- कम spread ज़रूरी है

**इसे लागू करना:**
```python
# 10-pip SL और 15-pip TP के साथ scalping करें
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News trading
बड़ी news आने से पहले price के दोनों ओर orders लगाना।

**यह कैसे काम करता है:**

1. News से पहले: ऊपर Buy Stop और नीचे Sell Stop लगाएँ
2. News जारी होने पर price एक दिशा में तेज़ी से बढ़ती है
3. एक order trigger हो तो दूसरा cancel करें
4. volatility के तेज़ उछाल का फ़ायदा लें

**उदाहरण:**
```
मौजूदा price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> price 1.10050 तक उछलती है -> Buy Stop trigger होता है -> Sell Stop cancel करें
```

**इसे लागू करना:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... news का इंतज़ार करें ...

# NOTE: MT5Sugar में delete_order method नहीं है
# pending orders cancel करने के लिए MT5Service या MT5Account level methods इस्तेमाल करें
```

**WARNING:** News के समय slippage से दोनों orders trigger हो सकते हैं।

---

### Volume limits
position size पर broker की सीमाएँ।

**यहाँ से पाएँ:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**इस्तेमाल:** volume की जाँच के लिए।

**जाँच:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # step के अनुसार round करें
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Configuration से जुड़े शब्द

### settings.json

Examples अपना configuration **`examples/0_common/settings.json`** से पढ़ते हैं। यह plain JSON है, जिसे `examples/0_common/demo_helpers.py` में `load_settings()` load करता है। इस project में `.env` या environment-variable layer नहीं है।

**Fields:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **ज़रूरी** (`load_settings()` से validate होते हैं): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **वैकल्पिक:** `api_key` — न मिलने पर पहले `MRPC_API_KEY` environment variable, फिर `"TRIAL"` इस्तेमाल होता है।
- `host`, `port` और `test_volume` केवल reference के लिए हैं; `load_settings()` / `create_and_connect_mt5()` इन्हें **नहीं पढ़ते**।

`grpc_server`, MetaRPC gateway का address है; `mt_cluster` वह MT5 server name है जो `connect_by_server_name()` को दिया जाता है।

**इस्तेमाल:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # settings.json पढ़ता है
account = await create_and_connect_mt5(config)  # MT5Account बनाता है, फिर connect_by_server_name(server_name=config["mt_cluster"]) call करता है
```

**WARNING:** `settings.json` में असली credentials होते हैं — इसे git में न डालें (`.gitignore` में जोड़ें)।

---

## Components के बीच इस्तेमाल होने वाले शब्द

### Batch operations
एक साथ कई positions/orders पर action करना।

**Methods (MT5Sugar):**
```python
# सभी positions बंद करें
count = await sugar.close_all_positions()          # सभी positions
count = await sugar.close_all_positions("EURUSD")  # केवल दिए गए symbol की positions
```

**ध्यान दें:** pending orders delete करने के लिए MT5Service या MT5Account level methods इस्तेमाल करें।

**कब उपयोगी है:** emergency exit, session खत्म होने पर cleanup और strategy reset के लिए।

---

### 📝 History queries
analysis के लिए पुराने orders और positions का data लेना।

**Methods (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# order history पाएँ
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# position history पाएँ
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**कब उपयोगी है:** performance analysis, trade logs और strategy की जाँच के लिए।

---

### शैक्षिक project

PyMT5 के examples और helpers सीखने तथा API दिखाने के लिए हैं; ये production trading systems नहीं हैं।

**इसका मतलब:**

- code और patterns का अध्ययन करें (हाँ)
- अपनी ज़रूरत के अनुसार बदलाव करें (हाँ)
- demo accounts पर test करें (हाँ)
- अपनी strategies बनाने के लिए इन्हें template की तरह इस्तेमाल करें (हाँ)
- बिना बदलाव किए असली पैसे के साथ इस्तेमाल न करें (नहीं)
- production-grade risk management की अपेक्षा न करें (नहीं)
- हर edge case के लिए सही error-handling की अपेक्षा न करें (नहीं)

**याद रखें:** ये सीखने के examples हैं, वास्तविक production में परखे गए systems नहीं।

---

## Python के खास patterns

### Exception handling
API errors संभालने का Python तरीका।

**Custom exceptions:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Connection नहीं हो सका: {e}")
except ApiExceptionMT5 as e:
    print(f"API में त्रुटि: {e}")
```

**Trading operation errors:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Position खुली: ticket {ticket}")
except RuntimeError as e:
    # returned_code != 10009 होने पर MT5Sugar, RuntimeError raise करता है
    print(f"Trade विफल हुआ: {e}")
except Exception as e:
    print(f"अनपेक्षित error: {e}")
```

---

### Type hints
IDE support बेहतर बनाने के लिए Python की optional static typing।

**PyMT5 के सभी code में type hints हैं:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Account का balance पाएँ।"""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Market price पर BUY position खोलें।

    Returns:
        int: Ticket number
    """
    pass
```

**फ़ायदे:**

- IDE autocomplete
- static type checking (mypy से type की जाँच)
- बेहतर documentation
- runtime से पहले errors पकड़ें

---

### 🧱 Enums
नाम वाले constants के लिए Python के enumeration types।

**PyMT5 magic numbers की जगह enums इस्तेमाल करता है:**
```python
# MT5Sugar के enums
from pymt5.mt5_sugar import OrderType, Period

# Protobuf enums
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# magic numbers के बजाय
order_type = OrderType.BUY  # 0 नहीं
period = Period.TODAY       # 0 नहीं

# Symbol की properties
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # 1 नहीं
)

# Account की properties
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # 0 नहीं
)
```

**दस्तावेज़:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## संबंधित जानकारी

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** — low-level API का पूरा संदर्भ
- **[MT5Service API का परिचय](../MT5Service/MT5Service.Overview.md)** — mid-level wrapper API का परिचय
- **[MT5Sugar API संदर्भ](../MT5Sugar/MT5Sugar.Master.Overview.md)** — high-level Sugar API का संदर्भ
- **[gRPC stream प्रबंधन](GRPC_STREAM_MANAGEMENT.md)** — streaming subscriptions के लिए मार्गदर्शिका
- **[रिटर्न कोड संदर्भ](RETURN_CODES_REFERENCE.md)** — सभी return codes का संदर्भ
- **[यूज़र कोड सैंडबॉक्स गाइड](USERCODE_SANDBOX_GUIDE.md)** — custom code लिखने का तरीका
- **[आपका पहला प्रोजेक्ट](Your_First_Project.md)** — setup और quick start guide
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** — उपलब्ध सभी enums
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** — protobuf types देखें

---

"सुरक्षित trading करें, code साफ़ रखें और आपकी async functions हमेशा सहजता से await हों।"
