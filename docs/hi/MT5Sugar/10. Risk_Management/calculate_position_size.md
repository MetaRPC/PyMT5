# position size की गणना करें (`calculate_position_size`)

> **Sugar method:** account के risk प्रतिशत और stop loss के आधार पर सही position size calculate करता है।

**API जानकारी:**

* **विधि:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **रिटर्न:** lots में position size (float)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | Type | ज़रूरी | Default | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | हाँ | - | trading symbol (जैसे "EURUSD") |
| `risk_percent` | `float` | हाँ | - | balance के प्रतिशत के रूप में risk (2% के लिए 2.0) |
| `sl_pips` | `float` | हाँ | - | pips में Stop Loss की दूरी |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `float` | symbol की सीमाओं के अनुसार adjust किया गया, lots में सही position size |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- तय risk प्रतिशत के आधार पर position size calculate करता है
- forex में इस्तेमाल होने वाले सामान्य risk management formula का उपयोग करता है
- symbol की volume सीमाओं के अनुसार अपने आप adjust करता है
- order में इस्तेमाल के लिए तैयार volume लौटाता है

**मुख्य व्यवहार:**

- सूत्र: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- pip value की गणना इस तरह होती है: `point × 10 × contract_size`
- symbol के volume_step के अनुसार round करता है
- volume_min और volume_max की सीमा में रखता है
- मौजूदा account balance के आधार पर

**risk management formula:**

1. account currency में risk amount calculate करें
2. 1 lot के लिए pip value calculate करें
3. volume calculate करें = risk_amount / (sl_pips × pip_value)
4. symbol की सीमाओं के अनुसार round करें और सीमा में रखें

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**कॉल का क्रम:**

1. Sugar मौजूदा balance पाने के लिए get_balance() call करता है
2. Sugar symbol parameters के लिए get_symbol_info() call करता है
3. Sugar balance और risk_percent से risk_amount calculate करता है
4. Sugar point और contract_size का उपयोग करके pip_value calculate करता है
5. Sugar formula से raw volume calculate करता है
6. Sugar volume को volume_step तक round करता है
7. Sugar volume को volume_min और volume_max की सीमा में रखता है
8. अंतिम volume लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- ये इस्तेमाल करता है: get_balance (line 386), get_symbol_info (line 1615)

---

## कब इस्तेमाल करें

**इन स्थितियों में `calculate_position_size()` इस्तेमाल करें:**

- तय प्रतिशत वाला risk management लागू करना हो
- automated trading system बनाना हो
- सुरक्षित position size calculate करनी हो
- risk के आधार पर position size तय करनी हो
- money management के नियमों का पालन करना हो

**इन स्थितियों में इस्तेमाल न करें:**

- तय lot size इस्तेमाल कर रहे हों
- position size manually तय कर रहे हों
- stop loss इस्तेमाल न कर रहे हों
- अधिक जटिल risk calculation चाहिए
- position size पहले से तय हो

---

## 🔗 उदाहरण

### उदाहरण 1: हर trade पर 2% risk

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Risk 2% per trade
    sl_pips = 50  # 50 pip stop loss

    # position size की गणना करें
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # account की जानकारी लें
    balance = await sugar.get_balance()

    print(f"खाते का balance: ${balance:.2f}")
    print(f"हर trade का risk: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"stop loss: {sl_pips} pips")
    print(f"position size: {volume} lots")

    # calculate किए गए size से order भेजें
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"order भेज दिया गया: {ticket}")

# Output:
# Account balance: $10000.00
# Risk per trade: 2.0% = $200.00
# Stop loss: 50 pips
# Position size: 0.4 lots
# Order placed: 123456789
```

### उदाहरण 2: अलग-अलग risk levels

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # अलग-अलग risk levels आज़माएँ
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"{symbol} के लिए {sl_pips} pip SL पर position size:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% risk: {volume} lots")

# Output:
# EURUSD के लिए 30 pip SL पर position sizes:
#   0.5% risk: 0.17 lots
#   1.0% risk: 0.33 lots
#   2.0% risk: 0.67 lots
#   5.0% risk: 1.67 lots
```

### उदाहरण 3: कम और ज़्यादा stop loss दूरी

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # अलग-अलग stop loss दूरियाँ
    stop_losses = [20, 50, 100, 200]

    print(f"{risk_percent}% risk पर position size:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip का SL: {volume} lots")

# Output:
# Position sizes at 2.0% risk:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## आम गलतियाँ

**गलती 1: pips के बजाय points इस्तेमाल करना**
```python
# ERROR: sl_pips में pips चाहिए, points नहीं
sl_points = 200  # 200 points = 20 pips for EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# 20 के बजाय 200 pips से calculation होगी, इसलिए volume 10 गुना कम होगा
```

**समाधान:** Convert points to pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**गलती 2: न्यूनतम volume न जाँचना**
```python
# बहुत कम SL दूरी या कम risk से volume न्यूनतम से कम हो सकता है
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# calculation 0.001 दे, तब भी volume_min (0.01) लौटाता है
```

**समाधान:** मिले हुए मान की जाँच करें
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"चेतावनी: न्यूनतम volume इस्तेमाल हो रहा है {volume}")
    print("risk% बढ़ाने या stop loss की दूरी बढ़ाने पर विचार करें")
```

**गलती 3: trading के दौरान balance बदल जाना**
```python
# volume शुरुआती balance के आधार पर calculate हुआ
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# कई trades के बाद balance बदल गया
# फिर भी पुरानी volume calculation इस्तेमाल हो रही है
await sugar.buy_market("EURUSD", volume=volume)  # May risk more/less than 2%
```

**समाधान:** Recalculate before each trade
```python
# हर trade से पहले नए सिरे से calculate करें
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# इसे तुरंत इस्तेमाल करें
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## उपयोगी सुझाव

**सुझाव 1: validation वाला सुरक्षित position sizer**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """जाँच के साथ position size की गणना करें।"""
    # calculate करें
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # सीमाएँ प्राप्त करें
    info = await sugar.get_symbol_info(symbol)

    # जाँचें कि volume न्यूनतम पर तो नहीं है
    if volume == info.volume_min:
        print(f"चेतावनी: volume न्यूनतम सीमा तक पहुँच गई है: {volume}")
        print(f"वास्तविक risk इससे अधिक हो सकता है: {risk_pct}%")

    # जाँचें कि volume अधिकतम पर तो नहीं है
    if volume == info.volume_max:
        print(f"चेतावनी: volume अधिकतम सीमा तक पहुँच गई है: {volume}")
        print(f"risk {risk_pct}% से अधिक है - risk घटाएँ या SL की दूरी बढ़ाएँ")

    return volume

# इस्तेमाल का उदाहरण
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**सुझाव 2: डॉलर में वास्तविक जोखिम निकालें**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """डॉलर में जोखिम की गणना करके दिखाएँ।"""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # symbol की जानकारी लें
    info = await sugar.get_symbol_info(symbol)

    # pip value calculate करें
    pip_value = info.point * 10 * info.contract_size

    # dollar risk calculate करें
    dollar_risk = sl_pips * pip_value * volume

    print(f"balance: ${balance:.2f}")
    print(f"जोखिम: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"volume: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"वास्तविक risk: ${dollar_risk:.2f}")

# इस्तेमाल का उदाहरण
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**सुझाव 3: Multi-position risk allocation**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """कुल जोखिम को कई positions में बाँटें।"""
    # risk को बराबर बाँटें
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# इस्तेमाल का उदाहरण
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# हर position में 2% risk है (6% / 3 positions)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## यह भी देखें

- [calculate_required_margin](calculate_required_margin.md) - position के लिए margin calculate करें
- [can_open_position](can_open_position.md) - जाँचें कि position खोली जा सकती है या नहीं
- [get_balance](../2.%20Account_Properties/get_balance.md) - account balance प्राप्त करें
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - symbol parameters प्राप्त करें
