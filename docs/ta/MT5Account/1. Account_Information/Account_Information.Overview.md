# MT5Account - Account தகவல் - அறிமுகம்

> கணக்கு இருப்பு, equity, மார்ஜின், leverage, நாணயம் ஆகிய விவரங்களைப் பெற எந்த API-ஐப் பயன்படுத்துவது என்பதை இங்கே பார்க்கலாம்.

## 📁 இந்தப் பிரிவில் உள்ளவை

* **[account_summary](./account_summary.md)** - **account தகவல்கள் அனைத்தையும்** ஒரே அழைப்பில் பெறலாம் (balance, equity, leverage, credit, server time போன்றவை). **பரிந்துரைக்கப்படுகிறது**
* **[account_info_double](./account_info_double.md)** - account-இலிருந்து **ஒரு double மதிப்பை** மட்டும் பெறலாம் (balance, equity, margin, profit, credit, margin level போன்றவை).
* **[account_info_integer](./account_info_integer.md)** - account-இலிருந்து **ஒரு integer மதிப்பை** மட்டும் பெறலாம் (login, leverage, trade mode, order வரம்பு, trading அனுமதி போன்றவை).
* **[account_info_string](./account_info_string.md)** - account-இலிருந்து **ஒரு string மதிப்பை** மட்டும் பெறலாம் (பெயர், server, நாணயம், நிறுவனம்).

---

## 📚 படிப்படியான வழிகாட்டிகள்

ஒவ்வொரு code வரியும் விளக்கப்பட்டுள்ள வழிகாட்டிகள் கீழே உள்ளன.

* **[account_summary - செயல்படும் விதம்](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - செயல்படும் விதம்](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - செயல்படும் விதம்](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - செயல்படும் விதம்](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 எளிமையான விளக்கம்

* **account_summary** - account snapshot முழுவதையும் ஒரே இடத்தில் பெறும் **முழுமையான வழி** (balance, equity, leverage, currency போன்றவை).
* **account_info_double** - கணக்கு இருப்பு அல்லது மார்ஜின் போன்ற **ஒரு `double` மதிப்பு** மட்டும் தேவைப்பட்டால் இதைப் பயன்படுத்துங்கள்.
* **account_info_integer** - உள்நுழைவு எண் அல்லது leverage போன்ற **ஒரு முழு எண் மதிப்பை** பெறலாம்.
* **account_info_string** - கணக்குப் பெயர் அல்லது நாணயக் குறியீடு போன்ற **ஒரு உரை மதிப்பை** பெறலாம்.

> பொதுவான வழிகாட்டல்: **முழு snapshot** தேவைப்பட்டால் `account_summary()`; **ஒரு குறிப்பிட்ட மதிப்பு** மட்டும் தேவைப்பட்டால் `account_info_*` (double/integer/string) பயன்படுத்துங்கள்.

---

## விரைவான தேர்வு

| தேவைப்படுவது                                        | பயன்படுத்துவது            | திரும்புவது                | முக்கிய உள்ளீடுகள்                  |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| account snapshot முழுவதும் (எல்லா மதிப்புகளும்)      | `account_summary`         | AccountSummaryData         | *(எதுவுமில்லை)*                     |
| ஒரு எண் மதிப்பு (balance, equity, margin போன்றவை)    | `account_info_double`     | ஒற்றை `float`              | Property enum (BALANCE, EQUITY போன்றவை) |
| ஒரு integer மதிப்பு (login, leverage போன்றவை)        | `account_info_integer`    | ஒற்றை `int`                | Property enum (LOGIN, LEVERAGE போன்றவை) |
| ஒரு text மதிப்பு (பெயர், நாணயம், server போன்றவை)     | `account_info_string`     | ஒற்றை `str`                | Property enum (NAME, CURRENCY போன்றவை) |

---

## ℹ️ தொடர்புடைய குறிப்புகள் மற்றும் கவனிக்க வேண்டியவை

* **Margin Level** - சதவீத மதிப்பைப் பெற `account_info_double(ACCOUNT_MARGIN_LEVEL)` பயன்படுத்துங்கள்.
* **Free Margin** - பயன்படுத்தக் கிடைக்கும் margin-ஐப் பெற `account_info_double(ACCOUNT_MARGIN_FREE)` பயன்படுத்துங்கள்.
* **account_summary** அடிப்படை தகவல்களை (balance, equity, leverage) தரும்; margin-க்கு `account_info_double` பயன்படுத்துங்கள்.
* ஒரு பண்பு மட்டும் தேவைப்பட்டால் அதற்குரிய `account_info_*` செயல்முறையைப் பயன்படுத்துங்கள்.
* **Currency** profit கணக்கீட்டை பாதிக்கும்; account நாணயத்தை எப்போதும் சரிபார்க்கவும்.
* **Leverage**-ஐப் பொறுத்தே தேவையான margin அமையும்; leverage அதிகமாக இருந்தால் குறைந்த margin போதும்.
* **Deadline/timeout** - async call-களுக்கு பொருத்தமான deadline அமைக்க மறக்காதீர்கள்.

---

## 🟢 குறைந்தபட்ச code துணுக்குகள்

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# account snapshot முழுவதையும் பெறுதல்
summary = await account.account_summary()

print(f"இருப்பு: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Leverage: 1:{summary.account_leverage}")
```

```python
# ஒரு property மட்டும் பெறுதல் - account balance
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"இருப்பு: ${balance:.2f}")
```

```python
# account leverage-ஐப் பெறுதல்
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"கடன் பெருக்க விகிதம்: 1:{leverage}")
```

```python
# account நாணயத்தைப் பெறுதல்
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"நாணயம்: {currency}")
```

```python
# account நிலையைச் சரிபார்த்தல்
summary = await account.account_summary()

# margin level-ஐப் பெறுதல் (account_summary-இல் margin இல்லை; தனியாக அழைக்க வேண்டும்)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[எச்சரிக்கை] Margin level அபாயகரமான அளவில் உள்ளது!")
elif margin_level < 200:
    print("[எச்சரிக்கை] Margin level குறைவாக உள்ளது")
else:
    print("[OK] Margin level பாதுகாப்பான அளவில் உள்ளது")
```

```python
# trading-க்கு முன் account-ஐச் சரிபார்த்தல்
summary = await account.account_summary()

# trading அனுமதி உள்ளதா எனச் சரிபார்த்தல்
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("இந்த account-இல் trading முடக்கப்பட்டுள்ளது")

# குறைந்தபட்ச balance-ஐச் சரிபார்த்தல்
if summary.account_balance < 100:
    raise ValueError(f"Balance குறைவாக உள்ளது: ${summary.account_balance:.2f}")

print(f"[OK] Account trading-க்கு தயார்")
print(f"   இருப்பு: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   கடன் பெருக்க விகிதம்: 1:{summary.account_leverage}")
```

```python
# account equity-ஐ நேரடியாகக் கண்காணித்தல்
async def monitor_equity(interval: float = 5.0):
    """ஒவ்வொரு N விநாடிக்கும் equity-ஐக் கண்காணிக்கிறது."""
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
# பதிவுக்குத் தேவையான account விவரங்கள் அனைத்தையும் பெறுதல்
async def log_account_details():
    """account தகவல்களை முழுமையாகப் பதிவு செய்கிறது."""
    summary = await account.account_summary()

    # கூடுதல் margin தகவலைப் பெறுதல்
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"ACCOUNT விவரங்கள்")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"பெயர்:           {summary.account_user_name}")
    print(f"தரகர்:         {summary.account_company_name}")
    print(f"வகை:           {mode}")
    print(f"நாணயம்:       {summary.account_currency}")
    print(f"கடன் பெருக்க விகிதம்:       1:{summary.account_leverage}")
    print(f"")
    print(f"இருப்பு:        ${summary.account_balance:,.2f}")
    print(f"கணக்கின் நிகர மதிப்பு:         ${summary.account_equity:,.2f}")
    print(f"Credit:         ${summary.account_credit:,.2f}")
    print(f"கிடைக்கும் மார்ஜின்:    ${free_margin:,.2f}")
    print(f"மார்ஜின் அளவு:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 மேலும் பார்க்க

* **Symbol தகவல்:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - symbol/சந்தைத் தகவலைப் பெற
* **Position-கள் மற்றும் Order-கள்:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - position-கள் மற்றும் order-களை நிர்வகிக்க
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - trade-களை இடவும் நிர்வகிக்கவும்
