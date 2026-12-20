# Python மூலம் 10 நிமிடங்களில் உங்கள் முதல் PyMT5 திட்டம்

> **செய்முறை விரைவுத் தொடக்கம்** — MT5-உடன் இணைந்து விலையைப் பெறும் ஒரு சிறிய PyMT5 நிரலை உருவாக்குங்கள். ஏற்கக்கூடிய இழப்புக்கு ஏற்ப வர்த்தக அளவைக் கணக்கிட்டு, ஆர்டர் இட்டு, முடிவுகளைச் சுருக்கமாகக் காட்டலாம்.

---

## படி 0: API key பெறுதல்

MetaRPC endpoint-ஐ (`mt5.mrpc.pro:443`) அணுக API key தேவை. அதைப் பெற:

1. [https://mrpc.pro/signup](https://mrpc.pro/signup)-இல் இலவசமாகப் பதிவு செய்யுங்கள்.
2. [https://mrpc.pro/my](https://mrpc.pro/my)-இல் உங்கள் MetaRPC கணக்கைத் திறந்து API token ஒன்றை உருவாக்குங்கள்.
3. உருவாக்கிய token-ஐ `MRPC_API_KEY` சூழல் மாறியில் வையுங்கள். API key இல்லாமல் முதலில் முயன்று பார்க்க, அதன் மதிப்பாக `TRIAL` என்பதை அப்படியே கொடுங்கள்.

நிரலை இயக்கும் முன், அதே கட்டளைச் சாளரத்தில் சூழல் மாறியை அமைக்கவும்:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

MT5 **சோதனைக் கணக்கும்** தேவை. அதன் உள்நுழைவு எண், கடவுச்சொல், சேவையகப் பெயர் (எ.கா., `MetaQuotes-Demo`) ஆகியவற்றைத் தயாராக வைத்திருங்கள். அதை உருவாக்க [MT5 தொடக்கநிலை வழிகாட்டியை](MT5_For_Beginners.md) பார்க்கவும்.

---

## படி 1: திட்டத்தை அமைத்தல்

SDK-யின் மூன்று அடுக்குகளும் (`MT5Account` → `MT5Service` → `MT5Sugar`) திட்டத்தின் Git களஞ்சியத்தில் உள்ளன. அதைக் clone செய்து, கீழ்நிலை client-ஐ நிறுவுங்கள்:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

திட்டத்தின் முதன்மைக் கோப்புறையில் `main.py` என்ற கோப்பை உருவாக்குங்கள். அழைப்புகள் அனைத்தும் asynchronous என்பதால், முதன்மைச் செயல்பாட்டை `asyncio.run(...)` மூலம் இயக்குங்கள்.

---

## படி 2: இணைத்தல்

PyMT5-இல் மூன்று அடுக்குகள் உள்ளன. `MT5Account` மூலம் gRPC-ஐ நேரடியாகப் பயன்படுத்தலாம். `MT5Service` தரவை வரையறுக்கப்பட்ட Python வகைகளில் வழங்கும். `MT5Sugar` பொதுவான பணிகளை ஒரே அழைப்பில் செய்ய உதவும். இந்தத் திட்டத்தில் **Sugar** அடுக்கைப் பயன்படுத்துவோம். அது மற்ற இரு அடுக்குகளின் வசதிகளையும் எளிய அழைப்புகள் மூலம் வழங்குகிறது:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # கீழ்நிலை client-ஐ உருவாக்குங்கள் (session ID தானாக உருவாக்கப்பட்டு இணைக்கப்படும்).
    account = MT5Account(
        user=591129415,                  # உங்கள் MT5 login
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # MetaRPC gateway முகவரி
    )

    # Account-ஐ Service-க்கும், Service-ஐ Sugar-க்கும் கொடுங்கள். இயல்புநிலைக் குறியீடு EURUSD.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # மேலே கொடுத்த கணக்கு விவரங்களையும் தரகர் அல்லது கிளஸ்டர் பெயரையும் கொண்டு இணைக்கவும்.
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("இணைந்துள்ளதா?", sugar.is_connected())
```

> கணக்கு விவரங்களை நிரலில் எழுதுவதற்குப் பதிலாக, `user`, `password` ஆகியவற்றைச் சூழல் மாறிகளிலிருந்து படிக்கலாம். API key-ஐ `MRPC_API_KEY` வழியாகக் கொடுங்கள். விசையில்லா சோதனைக்கு அதன் மதிப்பாக `TRIAL` கொடுக்கலாம். [தொடங்குதல் → API key](GETTING_STARTED.md) பக்கத்தைப் பார்க்கவும்.

---

## படி 3: சந்தை நிலவரத்தைப் பார்க்கவும்

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  Bid {price.bid:.5f}  Ask {price.ask:.5f}  Spread {price.spread:.5f}")
```

`get_price_info()` ஒரு `PriceInfo` பொருளை வழங்குகிறது. அதில் `.bid`, `.ask`, `.spread` (விலை அலகில் Ask − Bid), `.time` ஆகிய புலங்கள் உள்ளன.

---

## படி 4: ஆபத்துக்கு ஏற்ப வர்த்தக நிலையின் அளவைக் கணக்கிட்டு ஆர்டர் இடுதல்

வர்த்தக நிலையின் அளவை SDK கணக்கிடட்டும். Stop loss-ஐ 20 pip தொலைவிலும் லாப இலக்கை 40 pip தொலைவிலும் வையுங்கள். இந்த வர்த்தகத்திற்கான இழப்பு வரம்பு கணக்கு இருப்பில் 1%:

```python
    # Stop Loss தொலைவு 20 pip, ஏற்கும் இழப்பு கணக்கு இருப்பில் 1%.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # தரகரிடம் ஆர்டர் அனுப்பும் முன், நிலையைத் திறக்க முடியுமா என்று சரிபார்க்கவும்.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"வர்த்தகம் செய்ய முடியாது: {reason}")

    # சந்தை விலையில் வாங்குங்கள். SL/TP தொலைவுகள் pip அலகில் உள்ளன.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"#{ticket} திறக்கப்பட்டது. அளவு {lots} lots")
```

`can_open_position()` வழங்கும் `(can_open, reason)` tuple-இல் நிலையைத் திறக்க முடியுமா என்பதும் அதற்கான காரணமும் இருக்கும். `buy_market_with_pips()` திறந்த வர்த்தக நிலையின் **ticket எண்ணை** வழங்கும்.

---

## படி 5: வர்த்தக நிலைகளை மூடிச் சுருக்கத்தைப் பெறுதல்

```python
    print("திறந்துள்ள வர்த்தக நிலைகள்:", await sugar.count_open_positions())
    print("திறந்த நிலைகளின் நிகர லாபம் அல்லது இழப்பு:", await sugar.get_total_profit())

    # சோதனைக் கணக்கில் திறந்துள்ள அனைத்து வர்த்தக நிலைகளையும் மூடுங்கள்.
    await sugar.close_all_positions()

    # வர்த்தக வரலாற்றிலிருந்து தினசரிச் சுருக்கத்தைப் பெறுங்கள்.
    stats = await sugar.get_daily_stats()
    print(f"இன்று: {stats.deals_count} பரிவர்த்தனைகள், நிகர முடிவு {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` கணக்கில் திறந்துள்ள அனைத்து நிலைகளையும் மூட முயலும். வெற்றிகரமாக மூடிய நிலைகளின் எண்ணிக்கையை வழங்கும். `get_daily_stats()` வழங்கும் `DailyStats` பொருளில் `.deals_count`, `.profit`, `.volume`, `.commission`, `.swap` ஆகிய புலங்கள் உள்ளன.

---

## படி 6: இயக்குங்கள்

```bash
python main.py
```

இணைப்பு நிலை, நேரடி விலை, திறக்கப்பட்ட ticket, தினசரிச் சுருக்கம் ஆகியவை பின்வருமாறு காட்டப்படும்:

```
இணைந்துள்ளதா? True
EURUSD  Bid 1.08542  Ask 1.08559  Spread 0.00017
#123456789 திறக்கப்பட்டது. அளவு 0.5 lots
திறந்துள்ள வர்த்தக நிலைகள்: 1
திறந்த நிலைகளின் நிகர லாபம் அல்லது இழப்பு: -0.17
இன்று: 1 பரிவர்த்தனை, நிகர முடிவு -0.02
```

---

## 🚀 அடுத்து என்ன செய்யலாம்?

இப்போது உங்கள் நிரல் MT5-உடன் இணைந்து, விலையைப் பெற்று, ஆர்டர் இட்டு, முடிவுகளைச் சுருக்கமாகக் காட்டுகிறது. அடுத்ததாக இவற்றை முயன்று பாருங்கள்:

- நேரடி விலைகளைப் பெறுங்கள் → **[gRPC streaming](GRPC_STREAM_MANAGEMENT.md)**.
- வர்த்தக உத்திகள் எப்படி இயங்குகின்றன என்று பாருங்கள் → **[Strategies அறிமுகம்](../Strategies/Strategies.Master.Overview.md)**.
- கிடைக்கும் செயல்முறைகள் அனைத்தையும் பாருங்கள் → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 method-கள் + 7 property-கள்).
- முழு terminal API-ஐப் பாருங்கள் → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 method-கள்).
