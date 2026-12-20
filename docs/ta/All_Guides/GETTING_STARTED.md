# PyMT5-ஐப் பயன்படுத்தத் தொடங்குங்கள்

> **விரைவான அமைப்பும் அறிமுகமும்** — MetaTrader 5-க்கான Python நூலகமான PyMT5 மூலம், சில நிமிடங்களிலேயே உங்கள் வர்த்தகத்தைத் தானியக்கமாக்கத் தொடங்கலாம்.

---

## 🎯 PyMT5 என்றால் என்ன?

**PyMT5** என்பது **MetaTrader 5** terminal-களுடன் அதிவேக **gRPC** வழியாகத் தொடர்புகொள்ளும் Python client நூலகம். இந்த நூலகம் வகைச் சரிபார்ப்பை ஆதரிக்கிறது. நடைமுறைப் பயன்பாட்டுக்கும் ஏற்றது. சிக்கலான C++ DLL wrapper-கள் இல்லாமல், நிரல் மூலம் நேரடியாகவும் நம்பகமாகவும் வர்த்தகம் செய்யலாம்.

தேவைக்கேற்ப தனித்தனியாகவோ ஒன்றாகவோ பயன்படுத்தக்கூடிய மூன்று அடுக்குகள் இதில் உள்ளன:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — நேரடி gRPC மற்றும் protobuf தரவு; முழுக் கட்டுப்பாடு.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — வகை வரையறையுள்ள தரவுப் பொருள்களும் எளிய உள்ளீடுகளும்.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — ஒரே வரியில் அழைக்கக்கூடிய உதவிச் செயல்முறைகள்.

இந்த அடுக்குகள் எப்படி இணைந்து செயல்படுகின்றன என்பதை [திட்ட வரைபடத்தில்](PROJECT_MAP.md) பார்க்கலாம்.

### 🌟 முக்கிய அம்சங்கள்

- **அதிவேகம்**: gRPC-இன் நேரடி ஸ்ட்ரீமிங் வசதி மூலம் விலை tick-களைப் பெறவும் வர்த்தகங்களை நிறைவேற்றவும் முடியும். இதற்கான தாமதம் ஒரு மில்லிவினாடிக்கும் குறைவாக இருக்கலாம்.
- **மூன்று அடுக்கு அமைப்பு**: `MT5Account` நேரடி gRPC அழைப்புகளை வழங்குகிறது. `MT5Service` உள்ளீடு, வெளியீட்டு வகைகளை வரையறுக்கிறது. `MT5Sugar` பொதுவான பணிகளைச் செய்ய எளிய செயல்முறைகளை வழங்குகிறது.
- **நம்பகமான இணைப்பு**: இணைப்பு துண்டிக்கப்பட்டால் SDK தானாகவே மீண்டும் இணைக்க முயலும். ஒவ்வொரு தோல்விக்குப் பிறகும் அடுத்த முயற்சிக்கான காத்திருப்பு நேரம் படிப்படியாக அதிகரிக்கும் (exponential backoff).
- **முழுமையான செயல்பாடுகள்**: கணக்குத் தகவல், சந்தைத் தரவு, வர்த்தகம், நேரடி ஸ்ட்ரீமிங் ஆகியவற்றுக்கான MT5 terminal API வசதிகள் இந்த மூன்று அடுக்குகள் வழியாகக் கிடைக்கின்றன.

---

## 📦 நிறுவல் & பதிவிறக்கங்கள்

PyMT5-ஐ இரண்டு வழிகளில் பயன்படுத்தலாம்: **நாங்கள் தயாரித்த முழுத் திட்டத்தை** எடுத்துக்கொள்ளலாம் அல்லது **protobuf stub-களை மட்டும்** பெற்று, உங்கள் client-ஐ நீங்களே உருவாக்கலாம்.

### 1 · முழுத் திட்டத்துடன் தொடங்குங்கள் (பரிந்துரை)

**திட்டத்தின் Git களஞ்சியத்தில்** மூன்று அடுக்குகளும் (`MT5Sugar` / `MT5Service` / `MT5Account`), வகைகள் வரையறுக்கப்பட்ட இடைமுகங்களும், protobuf stub-களும் ஏற்கெனவே இணைக்கப்பட்டுள்ளன. களஞ்சியத்தை clone செய்து, `package/` கோப்புறையிலிருந்து கீழ்நிலை client-ஐ நிறுவுங்கள்:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # MetaRpcMT5 (MT5Account மற்றும் protobuf stub-கள்) நிறுவப்படும்
python examples/read_account.py     # முதல் சோதனை ஓட்டம் (கணக்குத் தகவலை மட்டும் படிக்கும்)
```

`MetaRpcMT5` package-ஐ நிறுவியதும் கீழ்நிலை `MT5Account` கிடைக்கும். `src/pymt5/`-இல் உள்ள `MT5Service`, `MT5Sugar` ஆகியவற்றையும் `examples/`-இல் உள்ள எடுத்துக்காட்டுகளையும் பயன்படுத்தலாம்.

> 🎓 **PyMT5-க்கு நீங்கள் புதியவரா? மேலே உள்ள `git clone` கட்டளையுடன் தொடங்குங்கள்.** மூன்று அடுக்குகளும் (`MT5Account` → `MT5Service` → `MT5Sugar`) ஒரே இடத்தில் கிடைக்கும். ஒவ்வொரு அடுக்கின் எடுத்துக்காட்டுகளையும் இயக்கிப் பார்த்து, அவற்றின் நிரல் குறியீட்டைப் படிக்கலாம். SDK-யைப் பழகிய பிறகு, தேவையெனில் இரண்டாவது வழியில் `.proto` வரையறைகளைக் கொண்டு சொந்த client-ஐ உருவாக்கலாம்.

> இந்த இரண்டு import முறைகளும் வேலை செய்யும்: `from MetaRpcMT5 import MT5Account` மற்றும் `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Protobuf வரையறைகளைக் கொண்டு சொந்த client-ஐ உருவாக்குங்கள்

**SDK பயன்பாடு பழகிய பிறகு, மேம்பட்ட தேவைகளுக்கு:** உருவாக்கப்பட்ட stub-கள் வழியாக gateway-யுடன் நேரடியாகத் தொடர்புகொள்ளலாம். Stub-கள் **`package/MetaRpcMT5/`** கோப்புறையில் உள்ளன (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` மற்றும் helper-கள்).

**`package/` கோப்புறையை மட்டும்** பதிவிறக்கப் பின்வரும் இரண்டு வழிகளில் ஒன்றைப் பயன்படுத்தலாம்:

```bash
# அ) விரைவான வழி — git வரலாறு இல்லாமல் துணைக் கோப்புறையை மட்டும் பெறுதல்
npx degit MetaRPC/PyMT5/package package

# ஆ) git வழி — package/ கோப்புறையை மட்டும் sparse-checkout செய்தல்
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

அதன்பிறகு, gRPC மற்றும் protobuf runtime-ஐ நிறுவுங்கள்:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

வேறு மொழி அல்லது version-க்கான stub-களை மீண்டும் உருவாக்க வேண்டியிருந்தால், raw **`.proto`** source கோப்புகளை [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)-இல் உள்ள *Download MT5 Protos* வழியாகப் பெறலாம்.

> ⚠️ **Stub-கள் தனியாக இயங்காது. முழு `package/MetaRpcMT5/` கோப்புறையையும் எடுத்துக்கொள்ளுங்கள்.** ஒவ்வொரு `*_pb2.py` கோப்பும் அதே கோப்புறையில் உள்ள பிற கோப்புகளையும் `helpers/` துணைக் கோப்புறையில் உள்ளவற்றையும் import செய்கிறது. இந்த முறையில் **மூன்று layer கொண்ட SDK இல்லாமல் raw gRPC** கிடைக்கும். [Protobuf Inspector வழிகாட்டியைப்](PROTOBUF_INSPECTOR_GUIDE.md) பார்க்கவும்.

---

## 🔑 API key மற்றும் அங்கீகாரம்

MetaRPC production endpoint-களுடன் (`mt5.mrpc.pro:443`) இணைய API key தேவை:

1. **கணக்கை உருவாக்குங்கள்**: [https://mrpc.pro/signup](https://mrpc.pro/signup)-இல் இலவசமாகப் பதிவு செய்யுங்கள்.
2. **API key-ஐ உருவாக்குங்கள்**: [https://mrpc.pro/my](https://mrpc.pro/my)-இல் உள்ள MetaRPC Portal-இன் **API Keys** பகுதியில் உங்கள் API token-ஐ உருவாக்கி நகலெடுங்கள்.
3. **இணைப்பை அமைக்கவும்**: இணைப்பு அமைப்புகளில் சேவையக முகவரியுடன் (`mt5.mrpc.pro:443`) API key அல்லது token-ஐக் கொடுங்கள். விசையை `MRPC_API_KEY` சூழல் மாறி மூலமாகவும் வழங்கலாம்.

> 💡 **`TRIAL` / key இல்லாமல் முயற்சித்தல்.** இன்னும் கணக்கு இல்லையா? முதன்முறையாகச் சோதிக்க key-க்குப் பதிலாக `TRIAL` என்ற சொல்லை அப்படியே கொடுக்கலாம். வழக்கமான பயன்பாட்டிற்கு, இலவசமாகப் பதிவு செய்து உங்கள் சொந்த key-ஐப் பெறுங்கள்.

இதற்கு மேலாக, MT5 **demo** account-உம் தேவை (login / password / server; எடுத்துக்காட்டாக `MetaQuotes-Demo`). ஒன்றை உருவாக்க [MT5 தொடக்கநிலை வழிகாட்டியை](MT5_For_Beginners.md) பாருங்கள். MT5 terminal வழியாக இலவசமாகவோ, $1 செலுத்தி ஒரே கிளிக்கிலோ உருவாக்கலாம்.

### 🆔 Session ID தானாக உருவாகும்

`GetId`-ஐ அழைக்கவோ `id` header-ஐ நீங்களாக வழங்கவோ வேண்டியதில்லை. `Connect` அல்லது `ConnectEx` அழைக்கப்படும்போது, சேவையகம் terminal அமர்வுக்கான GUID-ஐ (`terminalInstanceGuid`) உருவாக்குகிறது. அடுத்தடுத்த கோரிக்கைகளிலும் தரவோடைகளிலும் SDK, உங்கள் `APIKey` உடன் இந்த ID-ஐயும் தானாகச் சேர்க்கிறது.

---

## 🔌 MT5-உடன் இணைந்து கணக்கு விவரங்களைப் பெறுதல்

MT5-உடன் இணைந்து கணக்கு விவரங்களைப் பெற, கீழ்நிலை client போதும்:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"இருப்பு: {summary.account_balance}, கணக்கின் நிகர மதிப்பு (equity): {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 முதல் வர்த்தகம் (demo)

இணைத்த கணக்கை **Sugar**-க்கு வழங்குங்கள். அதன் பிறகு, சோதனைக் கணக்கில் ஒரே அழைப்பில் ஆர்டர் இடலாம்:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # சோதனைக் கணக்கில் சிறிய வர்த்தக நிலை
print("திறந்த வர்த்தக நிலையின் ticket எண்:", ticket)
await sugar.close_position(ticket)
```

தரகர் ஆர்டரை நிராகரித்தால், இந்தச் செயல்முறைகள் exception எழுப்பும். அதை `try/except` மூலம் கையாளுங்கள். விவரங்களுக்கு [return code-களும் error கையாளும் முறையும்](RETURN_CODES_REFERENCE.md) பார்க்கவும்.

---

## 🪜 கீழ்நிலை அடுக்குகளைப் பயன்படுத்துதல்

Sugar, Service-ஐப் பயன்படுத்துகிறது. Service, Account-ஐப் பயன்படுத்துகிறது. ஓர் அடுக்கில் உங்களுக்குத் தேவையான வசதி கிடைக்காவிட்டால், அதற்குக் கீழுள்ள அடுக்கை நேரடியாகப் பயன்படுத்தலாம்:

```python
service = sugar.service          # MT5Service — வகைகள் வரையறுக்கப்பட்ட object-கள்
account = service.get_account()  # MT5Account — raw protobuf

quote = await service.get_symbol_tick("EURUSD")   # வகைகள் வரையறுக்கப்பட்ட tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # raw protobuf *Data
```

---

## 🗺️ ஆவணங்களைப் படிக்கும் வரிசை

PyMT5-ஐ முழுமையாகப் பயன்படுத்த, கீழே உள்ள வரிசையில் ஆவணங்களைப் படிக்கலாம்:

1. **[உங்கள் முதல் திட்டம்](Your_First_Project.md)** — 10 நிமிடத்தில் இயங்கும் திட்டத்தை உருவாக்கி இயக்குங்கள்.
2. **[திட்ட வரைபடம்](PROJECT_MAP.md)** — மூன்று அடுக்குகளும் எப்படி இணைந்து செயல்படுகின்றன என்பதை அறிந்துகொள்ளுங்கள்.
3. **[சொற்களஞ்சியம்](GLOSSARY.md)** — MetaTrader 5 மற்றும் algorithmic trading தொடர்பான முக்கிய சொற்களைப் பாருங்கள்.
4. **[MT5 தொடக்கநிலை வழிகாட்டி](MT5_For_Beginners.md)** — terminal அமைப்பையும் demo account உருவாக்குவதையும் படிப்படியாகக் கற்றுக்கொள்ளுங்கள்.
5. **[gRPC streaming](GRPC_STREAM_MANAGEMENT.md)** — விலை tick-கள், வர்த்தக நிகழ்வுகள், சந்தை ஆழத் தரவு (DOM), வர்த்தக நிலை மாற்றங்கள் ஆகியவற்றுக்குச் சந்தா அமைக்கக் கற்றுக்கொள்ளுங்கள்.
6. **[Return code-கள்](RETURN_CODES_REFERENCE.md)** — தரகரும் gateway-யும் வழங்கும் முடிவுக் குறியீடுகளுக்கான குறிப்பு.
7. **[SDK சூழல் அமைப்பு](SDK_Ecosystem.md)** — கணக்குகளுக்கு இடையே வர்த்தகங்களை நகலெடுக்க PyMT5, **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier))-உடன் எப்படிச் செயல்படுகிறது என்பதை அறியுங்கள்.
