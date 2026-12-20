# ابتدائیوں کے لیے MT5: ٹریڈنگ میں پہلے قدم

خوش آمدید! یہ گائیڈ مکمل ابتدائیوں کے لیے ہے جنہوں نے MetaTrader 5 یا ٹریڈنگ پہلے نہیں کی۔ شروعات کے لیے جو کچھ چاہیے وہ قدم بہ قدم۔

---

## MetaTrader 5 (MT5) کیا ہے؟

**MetaTrader 5** ایک طاقتور ٹریڈنگ پلیٹ فارم ہے جسے دنیا بھر کے لاکھوں ٹریڈرز استعمال کرتے ہیں۔ یہ آپ کو یہ کرنے دیتا ہے:

- فاریکس، اسٹاکس، commodities، اور cryptocurrencies ٹریڈ کریں
- charts اور indicators سے markets کا تجزیہ
- automated trading strategies چلائیں
- positions حقیقی وقت میں monitor کریں

MT5 کو markets تک اپنے «cockpit» سمجھیں۔ PyMT5 Python سے اس cockpit کو programmatically کنٹرول کرتا ہے۔

---

## Demo بمقابلہ Live اکاؤنٹ: محفوظ آغاز

### ڈیمو اکاؤنٹ سے کیوں شروعیں؟

**Demo account** virtual پیسے والا بے‌خطر practice اکاؤنٹ ہے۔ **سختی سے تجویز** ہے:

- ✅ **صفر risk** — virtual funds (عام طور پر $10,000 - $100,000)
- ✅ **حقیقی market conditions** — live prices اور market behavior
- ✅ **پلیٹ فارم سیکھیں** — real پیسے سے پہلے MT5 سمجھیں
- ✅ **code ٹیسٹ** — PyMT5 apps بنانے اور ٹیسٹ کے لیے بہترین

### Live اکاؤنٹ

**Live account** آپ کا اصل پیسہ۔ live پر تب جائیں جب:

- MT5 کیسے کام کرتا ہے سمجھ آئے
- strategies ڈیمو پر اچھی طرح ٹیسٹ ہو چکی ہوں
- risks کا شعور ہو

---

## Quick Start: ڈیمو اکاؤنٹ بنائیں

ڈیمو دو طریقوں سے — MetaRPC Explorer پر **$1 میں فوری**، یا MT5 ٹرمینل میں **مفت** (نیچے step-by-step)۔

### ⚡ تیز ترین — mrpc.pro پر ایک کلک ($1)

**[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (live API playground) فوری ڈیمو بناتا ہے — ٹرمینل انسٹال نہیں:

1. **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** کھولیں (پہلے sign in)۔ اوپر **API key** (*Active* · **Copy key**)۔
2. ڈیمو **server ہمیشہ `MetaQuotes-Demo`**۔ **Open demo account ($1)**۔ **$1 آپ کے MetaRPC balance** سے (API key والا اکاؤنٹ) — بروکر سے نہیں۔
3. ڈیمو **فوری** **login / password / server** کے ساتھ — اسی صفحے پر API calls چل سکتے ہیں (key خود attach)۔

ڈیمو **login / password / server** کاپی کریں اور Python سے connect کے لیے [شروعات](GETTING_STARTED.md) پر جائیں۔

### 🖥️ مفت — MT5 ٹرمینل میں ڈیمو

بغیر لاگت: MT5 ایپ سے MetaQuotes ڈیمو۔ باقی سیکشن step-by-step۔

### Step 1️⃣: MT5 ٹرمینل ڈاؤن لوڈ اور انسٹال

1. [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. اپنے OS کے لیے ڈاؤن لوڈ (Windows/Mac/Linux)

3. انسٹال

---

### Step 2️⃣: MT5 لانچ اور Navigator پینل

MT5 کھولنے پر عام طور پر popup:

- MQL community register

- نیا اکاؤنٹ یا existing login

popup نہ آئے تو **Navigator** پینل تلاش کریں۔

![Navigator Panel Location](../Guide_Images/1.%20NAV.png)

**Navigator** عام طور پر **بائیں**، **Market Watch** کے نیچے۔

**Navigator** میں:

- Accounts
- Subscriptions
- Indicators
- Expert Advisors
- اور دیگر

---

### Step 3️⃣: نیا ڈیمو اکاؤنٹ

1. **Navigator** میں **Accounts**
2. **Accounts** پر **Right-click**
3. **"Open an account"**

broker server search کھلے گا۔

---

### Step 4️⃣: MetaQuotes Demo سرور

broker search میں MT5 servers کی فہرست۔

**پہلے ڈیمو کے لیے آسان آپشن:**

- **"MetaQuotes-Demo"** یا **"MetaQuotes Ltd"**
- MetaTrader developers کا standard ڈیمو سرور
- نہ نظر آئے تو اوپر search

**MetaQuotes server** منتخب، **Next**۔

![MetaQuotes Server Selection](../Guide_Images/2.%20META.png)

---

### Step 5️⃣: اکاؤنٹ کی قسم

اگلی سکرین:

- **Open a new demo account** (اوپر)
- existing login (demo یا live)

**"Open a new demo account"**، **Next**۔

![Open New Demo Account](../Guide_Images/3.%20OPEN.png)

---

### Step 6️⃣: ذاتی معلومات

form:

- **Name**, **Last Name**, **Email**
- **Phone**: اختیاری (ڈیمو skip)
- **Account Type**, **Deposit** (مثلاً $10,000), **Leverage**: 1:100 شروع میں ٹھیک, **Currency**

terms پر **check**، **Next**۔

![Personal Information Form](../Guide_Images/4.%20creator.png)

---

### Step 7️⃣: credentials محفوظ کریں

MT5 ڈیمو بناتا ہے اور credentials دکھاتا ہے:

**اہم:**

- **Login**: اکاؤنٹ نمبر (مثلاً 591129415)
- **Password**: master password (ٹریڈنگ)
- **Investor Password**: read-only
- **Server**: مثلاً "MetaQuotes-Demo"

**⚠️ فوری محفوظ کریں!** ضرورت:

- MT5 میں دوبارہ login
- PyMT5 `examples/0_common/settings.json`

**Finish**۔

![Account Credentials](../Guide_Images/5.%20OKK.png)

---

### Step 8️⃣: PyMT5 میں credentials

1. PyMT5 پروجیکٹ کھولیں
2. **`examples/0_common/settings.json`**
3. محفوظ شدہ credentials بھریں:

```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

**نوٹس:**

- **user**: اپنے login نمبر سے بدلیں
- **password**: اپنا password
- **mt_cluster**: MT5 سے exact server name
- **host, port, grpc_server**: MetaRPC (جوں کا توں)
- **api_key**: MetaRPC key؛ `"TRIAL"` آزمائش کے لیے (یا `MRPC_API_KEY`)

---

### Step 9️⃣: MT5 کنکشن verify

MT5 ٹرمینل میں:

1. نئے ڈیمو میں خود login
2. **نیچے دائیں**:
   - **سبز connection** (سرور سے جڑا)
   - **balance** (مثلاً $10,000)

**ٹیسٹ کے لیے تیار!**

---

### Step 🔟: PyMT5 ٹیسٹ شروع

ڈیمو + `settings.json` تیاز examples:

```bash
# examples فولڈر
cd examples

# پہلا example
python main.py 1

# یا interactive
python main.py
```

ٹریڈنگ operations پر ڈیمو balance بدلتا ہے۔ **آزادانہ experiment** — virtual پیسہ، کوئی risk نہیں!

PyMT5 کی ٹریڈز MT5 ٹرمینل میں real-time نظر آئیں گی۔

---

## 💡 Core Trading Concepts

automate کرنے سے پہلے یہ تصورات باقی docs سمجھنے میں مدد کرتے ہیں۔

### پیسے والی اصطلاحات

| اصطلاح | ایک لائن |
| ---- | ----------- |
| **Balance** | طے شدہ رقم (open trades شمار نہیں)۔ |
| **Equity** | Balance **اور** کھلی trades کا ابھی کا profit/loss۔ |
| **Margin** | کھلی trade پر «reserved» رقم۔ |
| **Free margin** | نئی trades کے لیے بچا ہوا۔ |

trade کھولنے پر equity tick بہ tick۔ بند کرنے پر نتیجہ balance میں۔ PyMT5: `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()`, `sugar.get_free_margin()`۔

### خرید و فروخت

* **Buy** (long) — قیمت **بڑھے** تو منافع۔
* **Sell** (short) — قیمت **گرے** تو منافع۔

**lots** (volume) میں trade۔ `0.01` micro lot — سیکھنے کے لیے بہترین۔

دو entry طریقے:

* **Market order** — **اب** current price (`sugar.buy_market` / `sugar.sell_market`)۔
* **Pending order** — قیمت کا انتظار۔ **LIMIT** بہتر قیمت؛ **STOP** breakout (`sugar.buy_limit` / `sugar.sell_stop`, …)۔

### trade کی حفاظت

* **Stop-Loss (SL)** — قیمت اتنی خلاف جائے تو auto-close۔ نقصان محدود۔
* **Take-Profit (TP)** — target پہنچے تو auto-close۔

price کے طور پر، یا SDK **pip** فاصلے سے:

```python
# 20-pip stop, 40-pip target, خود sizing (balance کا 1% risk)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Orders، positions، deals

نئے لوگوں کو الجھاتا ہے:

* **Order** = *ہدایت*۔
* **Position** = نتیجہ *کھلی trade*۔
* **Deal** = ہر *execution* (fill)۔

MT5 پر یہ **الگ** (MT4 سے مختلف)۔ filled market BUY **position** دیتی ہے، **ticket** سے — `buy_market()` جو لوٹاتا ہے، `close_position(ticket)` لیتا ہے۔

---

## 🧩 MT5 Password اقسام

MT5 **دو passwords**:

### Master Password

- trading اکاؤنٹ **مکمل رسائی**
- trades، deposit/withdraw، settings
- **رجسٹریشن پر جو بنایا**
- استعمال: trading (PyMT5 سمیت)، settings، withdraw (live)

### Investor Password (Read-Only)

- **صرف دیکھنا**
- trades، balance، history — **trade نہیں**
- کارآمد: performance share، بغیر risk monitor، audit tools

**investor password:**

1. MT5: **Tools → Options**
2. **Server** tab
3. "Investor Password" کے ساتھ **Change**
4. نیا investor password

---

## بروکر منتخب کرنا (اختیاری)

MetaQuotes ڈیمو practice کے لیے کافی؛ مخصوص بروکر چاہیں تو:

- بعد میں live
- بہتر ڈیمو (spreads، instruments)
- علاقائی support

### مشہور MT5 بروکرز:

**نوٹ:** مالی مشورہ نہیں۔ خود research۔

- **IC Markets** — فاریکس، کم spreads
- **Pepperstone** — regulated، beginner-friendly
- **OANDA** — US clients
- **XM** — آسان opening
- **RoboForex** — automated trading
- **FxPro** — ڈیمو conditions (PyMT5 examples)

### کیا دیکھیں:

- ✅ **Regulation** — FCA، ASIC، CySEC، وغیرہ

- ✅ **MT5 Support** — صرف MT4 نہیں

- ✅ **Demo Account** — مفت (عام طور پر ~30 دن پھر inactive)

- ✅ **Good Spreads** — کم لاگت

- ✅ **Customer Support** — آپ کی زبان

---

## آگے کیا؟

ڈیمو + basics کے بعد:

### 1. PyMT5 سیٹ اپ

👉 **[PyMT5 کے ساتھ شروعات](GETTING_STARTED.md)**

### 2. API Architecture

PyMT5 **تین levels** — ضرورت کے مطابق:

#### Level 1: MT5Account (کم سطح gRPC)
👉 **[MT5Account Overview](../MT5Account/MT5Account.Master.Overview.md)**

- **براہِ راست gRPC**
- **سب کی بنیاد** — اندرونی طور پر سب استعمال
- زیادہ کنٹرول
- بہترین: advanced users

#### Level 2: MT5Service (Wrappers)
👉 **[MT5Service Overview](../MT5Service/MT5Service.Overview.md)**

- MT5Account پر **wrappers**
- آسان error handling اور parsing
- خام gRPC سے آسان
- بہترین: زیادہ تر scenarios

#### Level 3: MT5Sugar (اعلیٰ Helpers)
👉 **[MT5Sugar API Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **syntactic sugar**
- chainable operations، smart defaults
- سب سے intuitive
- بہترین: rapid prototyping

---

## Important Reminders

### 🛡️ Security

- **master password کسی کو نہ دیں**
- monitor/analytics کے لیے investor password
- credentials محفوظ (password managers)

### 📊 Risk Management

- ڈیمو **بے‌خطر**، مگر اچھی عادتیں:
  - ہمیشہ Stop Loss
  - فی trade 1-2% سے زیادہ risk نہیں
  - position sizing سمجھیں

### 🧪 Testing

- PyMT5 code **پہلے ڈیمو**
- strategies ہفتوں/مہینوں verify
- paper trading live کی guarantee نہیں

### 📚 Education

- ٹریڈنگ سیکھنے کا منحنی slope
- سیکھنے پر focus، کمائی پر نہیں
- courses، books، communities

---

## Useful Python Commands

### Installation

```bash
# PyMT5 dependencies سمیت
pip install MetaRpcMT5
```

### Running Examples

```bash
cd examples

python main.py 1

python main.py

python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Checking Environment

```bash
# Python 3.8+
python --version
```

---

**Coding شروع کریں؟** [شروعات](GETTING_STARTED.md) پر جائیں اور PyMT5 کو اپنے MT5 اکاؤنٹ سے جوڑیں!

**ٹریڈنگ journey میں کامیابی! 🚀**