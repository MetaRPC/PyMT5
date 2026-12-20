# शुरुआती users के लिए MT5: trading की पहली शुरुआत

स्वागत है! यह guide उन लोगों के लिए है जिन्होंने पहले कभी MetaTrader 5 या trading का इस्तेमाल नहीं किया। शुरुआत के लिए ज़रूरी हर बात हम आपको क्रम से बताएँगे।

---

## MetaTrader 5 (MT5) क्या है?

**MetaTrader 5** एक शक्तिशाली trading platform है जिसका इस्तेमाल दुनिया भर के लाखों traders करते हैं। इसकी मदद से आप:

- forex, stocks, commodities और cryptocurrencies में trade कर सकते हैं
- charts और indicators से markets का analysis कर सकते हैं
- automated trading strategies चला सकते हैं
- अपनी positions को real-time में monitor कर सकते हैं

MT5 को financial markets तक पहुँचने के लिए अपना “cockpit” समझें। PyMT5 से आप Python के ज़रिए इसे programmatically control कर सकते हैं।

---

## Demo और Live account: सुरक्षित शुरुआत

### Demo account से शुरुआत क्यों करें?

**Demo account** में virtual money होती है, इसलिए आप बिना financial risk के अभ्यास कर सकते हैं। कई कारणों से हम **ज़ोरदार सलाह देते हैं** कि शुरुआत demo account से करें:

- ✅ **कोई financial risk नहीं** — virtual funds से अभ्यास करें (आमतौर पर $10,000–$100,000)
- ✅ **बाज़ार की वास्तविक स्थितियाँ** — live prices और market का व्यवहार
- ✅ **Platform सीखें** — असली पैसे का risk लेने से पहले MT5 का काम समझें
- ✅ **Code test करें** — PyMT5 applications develop और test करने के लिए उपयुक्त

### Live account

**Live account** में आपके असली पैसे इस्तेमाल होते हैं। Live trading तभी शुरू करें जब आप:

- MT5 का काम समझ लें
- demo पर अपनी strategies को अच्छी तरह test कर लें
- इससे जुड़े risks समझ लें

---

## जल्दी शुरुआत: demo account बनाएँ

MT5 demo account पाने के दो तरीके हैं — MetaRPC Explorer से **तुरंत $1 में**, या MT5 terminal में **मुफ़्त** account बनाएँ (नीचे दिए step-by-step तरीके से)।

### ⚡ सबसे तेज़ तरीका — mrpc.pro पर एक click ($1)

**[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (live API playground) बिना terminal install किए तुरंत demo account बना देता है:

1. **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** खोलें (पहले sign in करें)। आपकी **API key** ऊपर दिखाई देती है (*Active* · **Copy key**)।
2. Demo का **server `MetaQuotes-Demo` पर तय है**। **Open demo account ($1)** पर click करें। **$1 आपके MetaRPC balance से कटेगा** (जिस account में आपकी API key है), broker को नहीं।
3. Demo account **तुरंत** बन जाएगा और **login / password / server** मिल जाएँगे। उसी page पर real API calls भी चला सकते हैं (key अपने-आप जुड़ जाती है)।

Demo का **login / password / server** copy करें और Python से connect करने के लिए [शुरुआत करें](GETTING_STARTED.md) पर जाएँ।

### 🖥️ मुफ़्त तरीका — MT5 terminal में demo account बनाएँ

इस मुफ़्त तरीके में MT5 terminal application से सीधे MetaQuotes demo account बनाएँ। इस section में आगे पूरी प्रक्रिया step-by-step बताई गई है।

### Step 1️⃣: MT5 terminal डाउनलोड और इंस्टॉल करें

1. MetaTrader की official website खोलें: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. अपने operating system (Windows/Mac/Linux) के लिए version डाउनलोड करें

3. Application इंस्टॉल करें

---

### Step 2️⃣: MT5 खोलें और Navigator panel ढूँढ़ें

MetaTrader 5 application खोलने पर आमतौर पर एक popup window दिखाई देती है, जिसमें ये विकल्प होते हैं:

- MQL community में register करें

- नया account खोलें या मौजूदा account में log in करें

अगर यह popup अपने-आप न दिखे, तो **Navigator** panel ढूँढ़ें।

![Navigator panel की जगह](../Guide_Images/1.%20NAV.png)


**Navigator panel ढूँढ़ें:**

**Navigator** panel आमतौर पर screen के **बाईं ओर**, **Market Watch** panel के नीचे होता है।

**Navigator panel** में आपको कई sections दिखेंगे:

- Accounts
- Subscriptions
- Indicators
- Expert Advisors
- और अन्य

---

### Step 3️⃣: नया demo account खोलें

1. **Navigator** panel में **Accounts** section ढूँढ़ें
2. "Accounts" पर **right-click** करें
3. Context menu में **"Open an account"** चुनें

इससे broker server खोजने वाला panel खुलेगा।

---

### Step 4️⃣: MetaQuotes demo server चुनें

Broker search window में उपलब्ध MT5 servers की सूची दिखेगी।

**पहले demo account के लिए सबसे आसान विकल्प चुनें:**

- सूची में **"MetaQuotes-Demo"** या **"MetaQuotes Ltd"** ढूँढ़ें
- यह MetaTrader developers का standard demo server है
- अगर यह तुरंत न दिखे, तो ऊपर दिए search field में इसे खोजें

**MetaQuotes server चुनें** और **Next** पर click करें।

![MetaQuotes server चुनने का विकल्प](../Guide_Images/2.%20META.png)

---

### Step 5️⃣: account का type चुनें

अगली screen पर ये विकल्प दिखेंगे:

- **Open a new demo account** (सबसे ऊपर का विकल्प)
- मौजूदा account (demo या live) में log in करें

**"Open a new demo account" चुनें** और **Next** पर click करें।

![नया demo account खोलें](../Guide_Images/3.%20OPEN.png)


---

### Step 6️⃣: अपनी जानकारी भरें

अब एक form खुलेगा जिसमें आपकी जानकारी माँगी जाएगी:

- **Name**: आपका पहला नाम
- **Last Name**: आपका उपनाम
- **Email**: आपका email address
- **Phone**: वैकल्पिक (demo के लिए छोड़ सकते हैं)
- **Account Type**: अपनी पसंद की account settings चुनें
- **Deposit**: virtual रकम (जैसे $10,000)
- **Leverage**: शुरुआत के लिए 1:100 ठीक है
- **Currency**: USD, EUR आदि

नियम और शर्तों से सहमत होने के लिए **checkbox चुनें**, फिर **Next** पर click करें।

![व्यक्तिगत जानकारी का form](../Guide_Images/4.%20creator.png)

---

### Step 7️⃣: account credentials सुरक्षित रखें

अब MT5 आपका demo account बनाएगा और credentials दिखाएगा:

**दिखाए जाने वाले ज़रूरी credentials:**

- **Login**: आपका account number (जैसे 591129415)
- **Password**: trading के लिए आपका master password
- **Investor Password**: केवल देखने वाला password (monitoring के लिए)
- **Server**: server का नाम (जैसे "MetaQuotes-Demo")

**⚠️ बहुत ज़रूरी**: **इन credentials को तुरंत सुरक्षित रखें!** इनकी ज़रूरत होगी:

- MT5 में दोबारा log in करने के लिए
- `examples/0_common/settings.json` में PyMT5 configure करने के लिए

Account बनाना पूरा करने के लिए **Finish** पर click करें।

![Account की login जानकारी](../Guide_Images/5.%20OKK.png)

---

### Step 8️⃣: अपने credentials से PyMT5 configure करें

MT5 demo account बन जाने के बाद, उससे connect करने के लिए PyMT5 configure करें।

1. अपना PyMT5 project खोलें
2. **`examples/0_common/settings.json`** खोलें
3. अभी सुरक्षित रखे credentials भरें:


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

**ज़रूरी बातें:**

- **user**: अपने login number से बदलें
- **password**: अपने password से बदलें
- **mt_cluster**: MT5 में दिखने वाला server name ज्यों का त्यों दें (जैसे "MetaQuotes-Demo")
- **host, port, grpc_server**: MetaRPC team द्वारा दिए गए हैं (इन्हें न बदलें)
- **api_key**: आपकी MetaRPC key; आज़माने के लिए `"TRIAL"` इस्तेमाल करें (या `MRPC_API_KEY` set करें)

---

### Step 9️⃣: MT5 connection जाँचें

MT5 terminal में वापस जाकर:

1. MT5 को अपने-आप आपके नए demo account में log in करना चाहिए
2. Terminal window के **नीचे दाएँ कोने** में देखें; वहाँ यह दिखना चाहिए:
   - **हरा connection indicator** (यानी server से connection है)
   - **आपके account का balance** (जैसे $10,000)

**अब आप test करने के लिए तैयार हैं!**

---

### Step 🔟: PyMT5 test करना शुरू करें

MT5 demo account बन जाने और `settings.json` configure करने के बाद, आप examples चला सकते हैं:

```bash
# examples folder में जाएँ
cd examples

# अपना पहला example चलाएँ
python main.py 1

# या interactive mode में चलाएँ
python main.py
```

Trading operations के अनुसार demo account का balance बढ़ेगा या घटेगा। **बिना झिझक प्रयोग करें** — यह virtual money है, इसलिए financial risk नहीं है!

PyMT5 से किए गए सभी trades आपके MT5 terminal में real-time दिखाई देंगे।

---

## 💡 Trading की मुख्य अवधारणाएँ

कुछ automate करने से पहले इन बुनियादी बातों को समझ लें; इससे आगे की documentation पढ़ना आसान होगा।

### पैसे से जुड़े शब्द

| Term | संक्षिप्त अर्थ |
| ---- | ----------- |
| **Balance** | खाते में मौजूद रकम (खुले trades का P/L इसमें शामिल नहीं)। |
| **Equity** | Balance **और** अभी खुले trades का profit/loss। |
| **Margin** | trade खुला रहने तक "reserve" रखी गई रकम। |
| **Free margin** | नए trades खोलने के लिए बची हुई रकम। |

Trade खोलने पर equity हर tick के साथ बदलती है। Trade बंद होने पर उसका नतीजा balance में जुड़ जाता है। PyMT5 में इनके लिए `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` और `sugar.get_free_margin()` हैं।

### खरीदना और बेचना

* **Buy** (long position) — price **बढ़ने** पर profit होता है।
* **Sell** (short position) — price **गिरने** पर profit होता है।

Trading **lots** (volume) में होती है। `0.01` micro lot है — आम तौर पर सबसे छोटा size, सीखने के लिए उपयुक्त।

Trade खोलने के दो तरीके हैं:

* **Market order** — मौजूदा price पर **तुरंत** execute होता है (`sugar.buy_market` / `sugar.sell_market`)।
* **Pending order** — तय price का इंतज़ार करता है। **LIMIT** बेहतर price का इंतज़ार करता है; **STOP** breakout का (`sugar.buy_limit` / `sugar.sell_stop`, …)।

### Trade को सुरक्षित रखें

* **Stop-Loss (SL)** — price आपके विरुद्ध तय दूरी तक जाए तो trade अपने-आप बंद करता है। इससे नुकसान सीमित रहता है।
* **Take-Profit (TP)** — तय target मिलते ही trade अपने-आप बंद करता है।

इन्हें price के रूप में दें या SDK से **pip** की दूरी के आधार पर calculate करवाएँ:

```python
# 20-pip stop, 40-pip target; volume अपने-आप तय (balance का 1% risk)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Orders, positions और deals

शुरुआत में इनमें भ्रम हो सकता है, इसलिए याद रखें:

* **Order** एक *निर्देश* है।
* **Position** उससे बना *खुला trade* है।
* **Deal** हर *execution* (fill) है जिससे position बनती है।

MT5 में ये **अलग-अलग** चीज़ें हैं (MT4 से अलग)। Market BUY execute होने पर **position** बनती है। इसकी पहचान **ticket** से होती है — यह वही number है जो `buy_market()` लौटाता है और `close_position(ticket)` में दिया जाता है।

---

## 🧩 MT5 password के प्रकार समझें

सुरक्षा और सुविधा के लिए MT5 में **दो तरह के passwords** होते हैं:

### Master password (मुख्य password)

- आपके trading account का **पूरा access**
- trades खोल/बंद कर सकता है, funds जमा/निकाल सकता है और settings बदल सकता है
- account registration के समय बनाया गया **यही आपका password है**
- इस password का इस्तेमाल करें:
  - trading के लिए (PyMT5 applications सहित)
  - account settings बदलने के लिए
  - funds निकालने के लिए (live accounts)

### Investor password (केवल देखने वाला password)

- आपके account का **केवल देखने का access**
- trades, balance और history देख सकता है — **लेकिन trade नहीं कर सकता**
- इन कामों के लिए उपयोगी:
  - अपना trading performance दूसरों (investors, friends) के साथ साझा करना
  - बिना risk के account monitor करना
  - audit और analytics tools

**Investor password कैसे पाएँ:**

1. MT5 में **Tools → Options** खोलें
2. **Server** tab चुनें
3. "Investor Password" के पास **Change** पर click करें
4. नया investor password set करें

---

## Broker चुनना (वैकल्पिक)

अभ्यास के लिए MetaQuotes demo server इस्तेमाल कर सकते हैं। फिर भी किसी खास broker को चुनने की वजहें हो सकती हैं:

- आगे live trading करना
- बेहतर demo स्थितियाँ (spreads, instruments)
- किसी क्षेत्र के लिए खास support

### लोकप्रिय MT5 brokers:

**ध्यान दें**: यह financial advice नहीं है। Broker चुनने से पहले खुद research करें।

- **IC Markets** — forex और कम spreads के लिए लोकप्रिय
- **Pepperstone** — अच्छे regulation वाला, शुरुआती users के लिए सुविधाजनक
- **OANDA** — अच्छी प्रतिष्ठा, US clients को स्वीकार करता है
- **XM** — account खोलना आसान, कई account types
- **RoboForex** — automated trading के लिए अच्छा
- **FxPro** — demo trading की अच्छी स्थितियाँ (PyMT5 examples में इस्तेमाल)

### किन बातों पर ध्यान दें:

- ✅ **Regulation** — जाँचें कि FCA, ASIC, CySEC आदि इसे regulate करते हैं या नहीं।

- ✅ **MT5 support** — सुनिश्चित करें कि वे MT5 देते हैं (सिर्फ MT4 नहीं)।

- ✅ **Demo account** — बिना expiry वाला मुफ़्त demo (हालाँकि आम तौर पर demo accounts 30 दिन चलते हैं, फिर inactive हो जाते हैं)।

- ✅ **अच्छे spreads** — spread जितना कम, trading cost उतनी कम।

- ✅ **Customer support** — आपकी भाषा में जल्दी जवाब देने वाला support।

---

## आगे क्या करें?

अब आपके पास demo account है और आप बुनियादी बातें समझ गए हैं। आगे आप:

### 1. PyMT5 सेटअप करें

PyMT5 को अपने MT5 account से connect करने के लिए शुरुआत वाली मुख्य guide देखें:

👉 **[PyMT5 के साथ शुरुआत करें](GETTING_STARTED.md)**

### 2. API architecture समझें

PyMT5 में low-level से high-level तक **तीन levels** हैं। अपनी ज़रूरत के अनुसार शुरुआत का level चुनें:

#### Level 1: MT5Account (low-level gRPC आधार)
👉 **[MT5Account का overview](../MT5Account/MT5Account.Master.Overview.md)**

- MT5 terminal को **सीधे gRPC calls**
- **बाकी सबकी बुनियाद** — दूसरे सभी levels अंदरूनी तौर पर इसी का इस्तेमाल करते हैं
- सबसे ज़्यादा control और flexibility
- सबसे उपयुक्त: उन advanced users के लिए जिन्हें बारीक control चाहिए

#### Level 2: MT5Service (सुविधाजनक wrappers)
👉 **[MT5Service का overview](../MT5Service/MT5Service.Overview.md)**

- MT5Account gRPC calls के लिए **wrapper methods**
- आसान error-handling और response parsing
- raw gRPC की तुलना में इस्तेमाल करना आसान
- सबसे उपयुक्त: trading के आम उपयोगों के लिए

#### Level 3: MT5Sugar (high-level helpers)
👉 **[MT5Sugar API का परिचय](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Syntactic sugar** और सुविधाजनक methods
- chain किए जा सकने वाले operations और smart defaults
- समझने में सबसे सहज और शुरुआती users के लिए आसान
- सबसे उपयुक्त: तेज़ prototyping और सरल strategies के लिए

---

## ज़रूरी बातें याद रखें

### 🛡️ सुरक्षा

- अपना master password **किसी के साथ साझा न करें**
- monitoring/analytics tools के लिए investor password इस्तेमाल करें
- credentials सुरक्षित रखें (password manager इस्तेमाल करें)

### 📊 Risk management

- Demo accounts में **financial risk नहीं** होता, फिर भी अच्छी आदतें अपनाएँ:
  - हमेशा Stop Loss इस्तेमाल करें
  - हर trade में 1–2% से ज़्यादा risk न लें
  - position size की calculations समझें

### 🧪 परीक्षण

- अपना सारा PyMT5 code **पहले demo पर test करें**
- Strategies को दिनों में नहीं, कई हफ्तों/महीनों में परखें
- Paper trading (demo) से live results की guarantee नहीं मिलती

### 📚 सीखना

- Trading सीखने में समय और मेहनत लगती है
- कमाई के बजाय सीखने पर ध्यान दें
- Courses, books और communities से सीखने पर विचार करें

---

## Python के काम के commands

### इंस्टॉलेशन

```bash
# PyMT5 package और उसकी सभी dependencies इंस्टॉल करें
pip install MetaRpcMT5
```

### Examples चलाना

```bash
# पहले examples folder में जाएँ
cd examples

# विकल्प 1: number से कोई खास example चलाएँ
python main.py 1

# विकल्प 2: interactive menu खोलें
python main.py

# विकल्प 3: example file सीधे चलाएँ
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Environment जाँचें

```bash
# Python version जाँचें (3.8 या नया version चाहिए)
python --version
```

---

**Code लिखना शुरू करने के लिए तैयार हैं?** PyMT5 को अपने MT5 account से connect करने हेतु [शुरुआत करें](GETTING_STARTED.md) देखें!

**आपकी trading यात्रा के लिए शुभकामनाएँ! 🚀**
