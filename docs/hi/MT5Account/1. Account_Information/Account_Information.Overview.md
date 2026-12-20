# MT5Account - खाते की जानकारी - सारांश

> खाते के balance, equity, margin, leverage, currency और अन्य properties की जानकारी। खाते की स्थिति देखने के लिए सही API चुनने में यह पेज मदद करता है।

## 📁 इस समूह में क्या है

* **[account_summary](./account_summary.md)** - एक call में **खाते की पूरी जानकारी** (balance, equity, leverage, credit, server time आदि)। **अनुशंसित**
* **[account_info_double](./account_info_double.md)** - खाते की **एक double मान** (balance, equity, margin, profit, credit, margin level, आदि).
* **[account_info_integer](./account_info_integer.md)** - खाते की **एक integer प्रॉपर्टी** (login, leverage, trade mode, limit orders, trade allowed, आदि).
* **[account_info_string](./account_info_string.md)** - खाते की **एक string प्रॉपर्टी** (name, server, currency, company)।

---

## 📚 चरण-दर-चरण ट्यूटोरियल

हर पंक्ति के code की विस्तृत व्याख्या के लिए ये guides देखें:

* **[account_summary - यह कैसे काम करता है](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - यह कैसे काम करता है](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - यह कैसे काम करता है](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - यह कैसे काम करता है](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 आसान शब्दों में

* **account_summary** - खाते का पूरा snapshot (balance, equity, leverage, currency आदि) एक ही जगह पाने का तरीका है।
* **account_info_double** - केवल balance या margin जैसी **एक संख्यात्मक प्रॉपर्टी** चाहिए तो इसे लें।
* **account_info_integer** - login नंबर या leverage जैसी **एक integer प्रॉपर्टी** चाहिए तो इसे लें।
* **account_info_string** - खाते का नाम या currency जैसी **एक text प्रॉपर्टी** चाहिए तो इसे लें।

> सामान्य नियम: **पूरा snapshot** चाहिए तो `account_summary()`; **एक खास value** चाहिए तो `account_info_*` (double/integer/string) इस्तेमाल करें।

---

## जल्दी चुनें

| आपकी ज़रूरत                                          | इस्तेमाल करें                       | लौटाया गया मान                    | ज़रूरी इनपुट                          |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| खाते का पूरा snapshot (सभी मान)               | `account_summary`         | AccountSummaryData         | *(कोई नहीं)*                            |
| एक numeric प्रॉपर्टी (balance, equity, margin आदि)    | `account_info_double`     | Single `float`             | Property enum (BALANCE, EQUITY, आदि) |
| एक integer प्रॉपर्टी (login, leverage आदि)            | `account_info_integer`    | एक `int`               | Property enum (LOGIN, LEVERAGE, आदि) |
| एक text प्रॉपर्टी (नाम, currency, server आदि)        | `account_info_string`     | एक `str`               | Property enum (NAME, CURRENCY, आदि) |

---

## ℹ️ संबंधित जानकारी और ध्यान देने योग्य बातें

* **Margin level** - प्रतिशत में पाने के लिए `account_info_double(ACCOUNT_MARGIN_LEVEL)` इस्तेमाल करें।
* **Free margin** - उपलब्ध margin पाने के लिए `account_info_double(ACCOUNT_MARGIN_FREE)` इस्तेमाल करें।
* **account_summary** में बुनियादी जानकारी (balance, equity, leverage) शामिल है; margin की जानकारी के लिए `account_info_double` इस्तेमाल करें।
* केवल एक प्रॉपर्टी चाहिए तो **account_info_*** methods इस्तेमाल करने पर सिर्फ माँगी गई property मिलती है।
* **Currency** से profit की गणना प्रभावित होती है — खाते की currency हमेशा जाँचें।
* **Leverage** से margin की ज़रूरत तय होती है — leverage जितना अधिक, आवश्यक margin उतना कम।
* **Deadline/timeout** - async calls के लिए उचित deadline तय करना न भूलें।

---

## 🟢 छोटे उदाहरण

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# खाते का पूरा snapshot लें
summary = await account.account_summary()

print(f"खाते का balance: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Leverage: 1:{summary.account_leverage}")
```

```python
# एक प्रॉपर्टी लें — खाते का balance
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"खाते का balance: ${balance:.2f}")
```

```python
# खाते का leverage प्राप्त करें
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"leverage: 1:{leverage}")
```

```python
# खाते की currency प्राप्त करें
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"मुद्रा: {currency}")
```

```python
# खाते की स्थिति जाँचें
summary = await account.account_summary()

# margin level लें (account_summary में margin शामिल नहीं, अलग call करना होगा)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] margin level गंभीर है!")
elif margin_level < 200:
    print("[WARNING] margin level कम है")
else:
    print("[OK] margin level ठीक है")
```

```python
# ट्रेड करने से पहले खाते की जाँच करें
summary = await account.account_summary()

# जाँचें कि ट्रेडिंग की अनुमति है या नहीं
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("इस खाते पर trading बंद है")

# न्यूनतम balance जाँचें
if summary.account_balance < 100:
    raise ValueError(f"Balance बहुत कम है: ${summary.account_balance:.2f}")

print(f"[OK] खाता trading के लिए तैयार है")
print(f"   balance: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   leverage: 1:{summary.account_leverage}")
```

```python
# खाते की equity पर real-time में नज़र रखें
async def monitor_equity(interval: float = 5.0):
    """हर N सेकंड में equity पर नज़र रखें"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"Floating P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# logging के लिए खाते की पूरी जानकारी लें
async def log_account_details():
    """खाते की पूरी जानकारी log करें"""
    summary = await account.account_summary()

    # margin की अतिरिक्त जानकारी लें
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"खाते की जानकारी")
    print(f"{'='*60}")
    print(f"login:          #{summary.account_login}")
    print(f"नाम:             {summary.account_user_name}")
    print(f"broker:         {summary.account_company_name}")
    print(f"mode:           {mode}")
    print(f"मुद्रा:           {summary.account_currency}")
    print(f"leverage:       1:{summary.account_leverage}")
    print(f"")
    print(f"balance:        ${summary.account_balance:,.2f}")
    print(f"equity:         ${summary.account_equity:,.2f}")
    print(f"credit:         ${summary.account_credit:,.2f}")
    print(f"उपलब्ध free margin: ${free_margin:,.2f}")
    print(f"margin level:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 यह भी देखें

* **Symbol की जानकारी:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - symbol/market का data प्राप्त करें
* **Positions और Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - positions और orders manage करें
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - trades दें और manage करें
