## symbol_info_margin_rate — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण low-level asynchronous method `symbol_info_margin_rate()` का उपयोग करके trade की दिशा के अनुसार **trading symbol की margin requirements** प्राप्त करने का तरीका बताता है।

Digits, spread और swap जैसे symbol parameters direction पर निर्भर नहीं करते, लेकिन margin requirements **BUY और SELL के लिए अलग हो सकती हैं**।

इस method का उपयोग तब करें जब जानना हो:

* Position खोलने के लिए कितना margin चाहिए
* BUY और SELL के लिए conditions समान हैं या नहीं
* Account type या instrument margin calculation को कैसे प्रभावित करता है

---

## Method का signature

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call करना होता है
* `symbol` — trading symbol का नाम (जैसे `"XAUUSD"`)
* `order_type` trade की दिशा बताता है (`BUY`, `SELL` आदि)
* `deadline` और `cancellation_event` execution का समय नियंत्रित करते हैं
* Method margin coefficients वाला object लौटाता है

---

## 🧩 Code Example — BUY और SELL के margin की तुलना

```python
# BUY के margin rates प्राप्त करें
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELL के margin rates प्राप्त करें
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD के margin rates:")
print(f"  BUY - शुरुआती margin rate: {buy_rates.initial_margin_rate}, maintenance margin rate: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - शुरुआती margin rate: {sell_rates.initial_margin_rate}, maintenance margin rate: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  दोनों दिशाओं के margin rates समान हैं (hedge account)")
else:
    print("  Margin rates अलग हैं (account type जाँचें)")
```

इस उदाहरण में एक ही symbol के लिए method को अलग-अलग trade directions के साथ दो बार call किया जाता है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ BUY के लिए margin parameters माँगना

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

इस चरण में:

* एक asynchronous call किया जाता है
* Symbol name और BUY order type terminal को भेजे जाते हैं
* BUY के margin parameters वाला object लौटता है

लौटे object में वे coefficients होते हैं जिन्हें terminal BUY position का margin निकालते समय इस्तेमाल करता है।

---

### 2️⃣ SELL के लिए margin parameters माँगना

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Method को फिर call किया जाता है:

* वही symbol
* वही method
* Trade की दिशा अलग

नतीजे में margin parameters वाला दूसरा object मिलता है — इस बार SELL position के लिए।

हर call में:

* स्वतंत्र होता है
* अलग request के साथ execute होता है
* केवल बताई गई दिशा के लिए data लौटाता है

---

### 3️⃣ मिली हुई जानकारी के साथ काम करना

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

दोनों objects (`buy_rates` और `sell_rates`) में एक जैसे fields होते हैं:

* `initial_margin_rate` — शुरुआती margin coefficient
* `maintenance_margin_rate` — position बनाए रखने के लिए ज़रूरी margin coefficient

ये numeric values हैं, जिन्हें:

* Compared
* Logged
* अपनी calculations में इस्तेमाल कर सकते हैं

---

### 4️⃣ Margin requirements की तुलना

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Application logic यहाँ से शुरू होता है।

इस उदाहरण में BUY और SELL के लिए **initial margin** की तुलना की जाती है:

* Values समान हों तो margin की conditions दोनों दिशाओं में समान हैं
* अलग हों तो requirements trade की दिशा पर निर्भर करती हैं

यह तुलना API का हिस्सा नहीं, बल्कि user code का फैसला है।

---

### 5️⃣ नतीजों का अर्थ समझना

```python
print("दोनों दिशाओं के margin rates समान हैं (hedge account)")
```

Values समान हों तो आम तौर पर यह निष्कर्ष निकाला जा सकता है कि:

* Account hedge mode में काम करता है
* BUY और SELL के लिए margin requirements समान हैं

---

```python
print("Margin rates अलग हैं (account type जाँचें)")
```

अगर values अलग हों:

* Margin position की दिशा पर निर्भर करता है
* इसका संबंध account type या instrument से हो सकता है

Code कोई अनुमान नहीं लगाता; केवल अंतर दर्ज करता है।

---

## सारांश

इस उदाहरण में `symbol_info_margin_rate()` से एक symbol की अलग-अलग trade directions के लिए margin requirements लेकर उनकी तुलना की जाती है।

Method दिए गए symbol और order type के margin coefficients लौटाता है। Analysis और उनका अर्थ निकालने का पूरा logic call करने वाले code में रहता है।
