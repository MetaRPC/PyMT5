# PyMT5 के साथ शुरुआत करें

> **जल्दी सेटअप और परिचय** — PyMT5 (MetaTrader 5 के लिए Python) के साथ कुछ ही मिनटों में trading automate करना शुरू करें।

---

## 🎯 PyMT5 क्या है?

**PyMT5**, high-performance **gRPC** के ज़रिए **MetaTrader 5** terminals से जुड़ने वाली production-grade, type-safe Python client library है। यह जटिल C++ DLL wrappers की ज़रूरत हटाकर code के ज़रिए सीधे और भरोसेमंद trading करने देती है।

यह **तीन layers** में व्यवस्थित है, जिन्हें आप अपनी ज़रूरत के अनुसार साथ इस्तेमाल कर सकते हैं:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — raw gRPC, protobuf input/output और पूरा control।
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — typed objects और सीधे-सादे arguments।
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — एक line में काम करने वाले helpers।

ये layers आपस में कैसे जुड़ती हैं, यह जानने के लिए [प्रोजेक्ट मानचित्र](PROJECT_MAP.md) देखें।

### 🌟 मुख्य फायदे

-  **तेज़ data transfer**: एक millisecond से भी कम समय में price ticks और trade execution के लिए native gRPC streaming।
-  **तीन-layer architecture**: low-level gRPC (`MT5Account`), typed wrapper methods (`MT5Service`) और आसान high-level helpers (`MT5Sugar`)।
-  **भरोसेमंद connection**: auto-reconnect, exponential backoff और channel की automatic recovery।
-  **पूरी API coverage**: तीनों layers में MT5 terminal की पूरी API — account, market data, trading और real-time streaming।

---

## 📦 इंस्टॉल करें और डाउनलोड करें

PyMT5 इस्तेमाल करने के दो तरीके हैं — **हमारा तैयार project** लें या **केवल protobuf stubs** लेकर अपना client बनाएँ।

### 1 · हमारा project लें (अनुशंसित)

इसमें हमारे बनाए सभी components साथ जुड़े हुए हैं: तीनों layers (`MT5Sugar` / `MT5Service` / `MT5Account`), typed wrappers और generated stubs। तीन-layer SDK **repository के साथ** मिलता है। Repository clone करें और `package/` से low-level client इंस्टॉल करें:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # MetaRpcMT5 (MT5Account + protobuf stubs) इंस्टॉल करता है
python examples/read_account.py     # पहली बार केवल data पढ़कर चलाएँ
```

इससे installed `MetaRpcMT5` package में `MT5Account` (low-level), `src/pymt5/` में `MT5Service` और `MT5Sugar` (mid/high-level), और चलाने योग्य `examples/` मिलते हैं।

> 🎓 **पहली बार इस्तेमाल कर रहे हैं? पूरा repo लें (ऊपर दिया `git clone` command)।** शुरुआत के लिए यह सबसे अच्छा तरीका है: आपको **तीनों layers** (`MT5Account` → `MT5Service` → `MT5Sugar`) साथ-साथ मिलेंगी और हर layer के लिए तैयार **examples** मिलेंगे, जिन्हें आप चला और पढ़ सकते हैं। पहले इसी तरह SDK सीखें; जब इसका इस्तेमाल सहज लगे, तभी raw protos से अपना client बनाने के विकल्प (नीचे विकल्प 2) पर विचार करें।

> दोनों import तरीके काम करते हैं: `from MetaRpcMT5 import MT5Account` और `from pymt5 import MT5Account, MT5Service, MT5Sugar`।

### 2 · केवल protos लेकर अपना client बनाएँ (raw gRPC)

**यह तरीका advanced users के लिए है — SDK समझने के बाद।** हमारी layers को छोड़कर generated stubs से सीधे gateway से जुड़ें। Stubs **`package/MetaRpcMT5/`** folder में उपलब्ध हैं (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` और helpers)।

उदाहरण के लिए, पूरे repo की जगह केवल **`package/` folder डाउनलोड करें**:

```bash
# A) सबसे तेज़ तरीका — केवल subfolder लें (git history के बिना)
npx degit MetaRPC/PyMT5/package package

# B) केवल package/ का sparse-checkout लेने के लिए git इस्तेमाल करें
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

इसके बाद उसी के साथ gRPC और protobuf runtime इंस्टॉल करें:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

किसी दूसरी language या version के लिए stubs दोबारा generate करने हेतु raw **`.proto`** sources **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** के *Download MT5 Protos* में मिलेंगे।

> ⚠️ **Stubs अकेले काम नहीं करते — अलग-अलग files की जगह पूरा `package/MetaRpcMT5/` folder लें।** हर `*_pb2.py` sibling files और `helpers/` subfolder को import करता है। इस तरीके में **तीन-layer SDK के बिना raw gRPC** मिलता है — [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md) देखें।

---

## 🔑 API key और authentication

MetaRPC production endpoints (`mt5.mrpc.pro:443`) से connect करने के लिए API key ज़रूरी है:

1. **Sign Up**: [https://mrpc.pro/signup](https://mrpc.pro/signup) पर मुफ़्त account बनाएँ।
2. **API key बनाएँ**: [https://mrpc.pro/my](https://mrpc.pro/my) पर MetaRPC Portal dashboard खोलें। **API Keys** में जाकर अपना API token बनाएँ और copy करें।
3. **Connection configure करें**: connection settings में server address (`mt5.mrpc.pro:443`) के साथ API key/token दें। इसे code में hard-code करने के बजाय `MRPC_API_KEY` environment variable भी set कर सकते हैं।

> 💡 **`TRIAL` / बिना key के।** अभी account नहीं बनाया? पहली बार आज़माने के लिए key के रूप में ठीक `TRIAL` value दें। सामान्य इस्तेमाल के लिए sign-up करके अपनी मुफ़्त key लें।

आपको MT5 **demo** account भी चाहिए (login / password / server, जैसे `MetaQuotes-Demo`)। इसे बनाने के लिए [शुरुआती लोगों के लिए MT5](MT5_For_Beginners.md) देखें (एक click में $1 या MT5 terminal से मुफ़्त)।

### 🆔 Session ID अपने-आप बनता है

आपको `GetId` call करने या `id` header देने की ज़रूरत नहीं है। `Connect` / `ConnectEx` पर server terminal session GUID (`terminalInstanceGuid`) बनाता है। SDK इसे आपकी `APIKey` के साथ हर अगले request और stream में अपने-आप जोड़ देता है।

---

## 🔌 Connect करके account की जानकारी पढ़ें

Connect करने और account data पढ़ने के लिए low-level client ही काफ़ी है:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"शेष राशि: {summary.account_balance}, इक्विटी: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 पहला trade (demo account पर)

Demo account पर एक line में trade करने के लिए account को **Sugar** में wrap करें:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # demo account पर छोटी position खोलें
print("खोला गया #", ticket)
await sugar.close_position(ticket)
```

Broker किसी request को reject करे तो trading helpers exception raise करते हैं — इन्हें `try/except` में रखें। [Return Codes और error model](RETURN_CODES_REFERENCE.md) देखें।

---

## 🪜 एक layer नीचे जाएँ

Sugar, Service को wrap करता है और Service, Account को। जब ऊपर वाली layer में कोई ज़रूरी सुविधा न मिले, तो नीचे वाली layer इस्तेमाल करें:

```python
service = sugar.service          # MT5Service — typed objects
account = service.get_account()  # MT5Account — raw protobuf

quote = await service.get_symbol_tick("EURUSD")   # typed tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # raw protobuf *Data
```

---

## 🗺️ Documentation पढ़ने का क्रम

PyMT5 को अच्छी तरह समझने के लिए यह सुझाया गया क्रम अपनाएँ:

1.  **[आपका पहला project](Your_First_Project.md)** — 10 मिनट में चलने वाला project बनाएँ और run करें।
2.  **[प्रोजेक्ट मानचित्र](PROJECT_MAP.md)** — architecture की तीन layers और उनके बीच interaction flow समझें।
3.  **[Glossary](GLOSSARY.md)** — MetaTrader 5 और algorithmic trading के ज़रूरी terms।
4.  **[शुरुआती users के लिए MT5](MT5_For_Beginners.md)** — terminal setup और demo account बनाने की step-by-step guide।
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** — ticks, trades, DOM और position updates की subscription लें।
6.  **[रिटर्न कोड](RETURN_CODES_REFERENCE.md)** — broker और gateway के सभी return codes का संदर्भ।
7.  **[SDK Ecosystem](SDK_Ecosystem.md)** — कई accounts में trades copy करने के लिए PyMT5 को **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) के साथ कैसे इस्तेमाल करें।
