## symbol_info_margin_rate — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបយក **តម្រូវការ margin សម្រាប់ symbol ជួញដូរ** តាមទិសជួញដូរ ដោយប្រើវិធី async កម្រិតទាប `symbol_info_margin_rate()`។

ខុសពីប៉ារ៉ាម៉ែត្រ symbol ដែលមិនអាស្រ័យលើទិស (ខ្ទង់ទសភាគ, spread, swap ។ល។) តម្រូវការ margin អាច **ខុសគ្នាសម្រាប់ BUY និង SELL**។

វិធីនេះប្រើពេលអ្នកត្រូវដឹង៖

* ត្រូវការ margin ប៉ុន្មានដើម្បីបើកទីតាំង
* លក្ខខណ្ឌដូចគ្នាសម្រាប់ទិញ និងលក់ឬអត់
* ប្រភេទគណនី ឬឧបករណ៍ ប៉ះពាល់ការគណនា margin យ៉ាងណា

---

## ហត្ថលេខាវិធី

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ចំណុចសំខាន់៖

* វិធីនេះជា async ហើយត្រូវហៅជាមួយ `await`
* `symbol` — ឈ្មោះ symbol ជួញដូរ (ឧ. `"XAUUSD"`)
* `order_type` បញ្ជាក់ទិសជួញដូរ (`BUY`, `SELL` ។ល។)
* `deadline` និង `cancellation_event` គ្រប់គ្រងរយៈពេលដំណើរការ
* វិធីនេះត្រឡប់ object ដែលមានមេគុណ margin

---

## 🧩 ឧទាហរណ៍កូដ — ប្រៀបធៀប Margin សម្រាប់ BUY និង SELL

```python
# Get BUY margin rates
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Get SELL margin rates
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD Margin Rates:")
print(f"  BUY  - Initial: {buy_rates.initial_margin_rate}, Maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial: {sell_rates.initial_margin_rate}, Maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Same margin rates for both directions (hedge account)")
else:
    print("  Different margin rates (check account type)")
```

ក្នុងឧទាហរណ៍នេះ វិធីនេះត្រូវបានហៅពីរដងសម្រាប់ symbol ដដែល ប៉ុន្តែជាមួយទិសជួញដូរផ្សេងគ្នា។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ស្នើប៉ារ៉ាម៉ែត្រ Margin សម្រាប់ BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

នៅជំហាននេះ៖

* មានការហៅ async មួយ
* ឈ្មោះ symbol និងប្រភេទ order BUY ដាក់ទៅ terminal
* object ដែលមានប៉ារ៉ាម៉ែត្រ margin សម្រាប់ការទិញត្រូវបានត្រឡប់

object ដែលត្រឡប់មានមេគុណដែល terminal ប្រើពេលគណនា margin សម្រាប់ទីតាំង BUY។

---

### 2️⃣ ស្នើប៉ារ៉ាម៉ែត្រ Margin សម្រាប់ SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

វិធីនេះត្រូវបានហៅម្ដងទៀត៖

* symbol ដដែល
* វិធីដដែល
* ទិសជួញដូរផ្សេង

លទ្ធផលជា object ទីពីរដែលមានប៉ារ៉ាម៉ែត្រ margin — ពេលនេះសម្រាប់ទីតាំង SELL។

ការហៅម្ដងៗ៖

* ឯករាជ្យពីគ្នា
* ដំណើរការដោយសំណើដាច់ពីគ្នា
* ត្រឡប់ទិន្នន័យតែសម្រាប់ទិសដែលជ្រើស

---

### 3️⃣ ធ្វើការជាមួយទិន្នន័យដែលបានយក

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

object ទាំងពីរ (`buy_rates` និង `sell_rates`) មានវាលដូចគ្នា៖

* `initial_margin_rate` — អត្រា margin ដើម
* `maintenance_margin_rate` — អត្រា margin ថែទាំ

ទាំងនេះជាតម្លៃលេខដែលអាច៖

* ប្រៀបធៀប
* កត់ត្រា
* ប្រើក្នុងការគណនាផ្ទាល់ខ្លួន

---

### 4️⃣ ប្រៀបធៀបតម្រូវការ Margin

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

កូដអ្នកចាប់ផ្តើម។

ក្នុងឧទាហរណ៍ **margin ដើម** សម្រាប់ BUY និង SELL ត្រូវបានប្រៀបធៀប៖

* បើតម្លៃស្មើ — លក្ខខណ្ឌ margin ស៊ីមេទ្រី
* បើខុសគ្នា — តម្រូវការអាស្រ័យលើទិសជួញដូរ

ការប្រៀបធៀបនេះមិនមែនជាផ្នែកនៃ API ទេ — ជាការសម្រេចរបស់កូដអ្នកប្រើ។

---

### 5️⃣ អានលទ្ធផល

```python
print("Same margin rates for both directions (hedge account)")
```

ពេលតម្លៃត្រូវគ្នា ជាធម្មតាអ្នកសន្និដ្ឋានបានថា៖

* គណនីដំណើរការក្នុងរបៀប hedge
* តម្រូវការ margin ដូចគ្នាសម្រាប់ BUY និង SELL

---

```python
print("Different margin rates (check account type)")
```

បើតម្លៃខុសគ្នា៖

* margin អាស្រ័យលើទិសទីតាំង
* នេះអាចពាក់ព័ន្ធនឹងប្រភេទគណនី ឬឧបករណ៍

កូដមិនសន្និដ្ឋានទេ មានតែកត់ត្រាថាមានភាពខុសគ្នា។

---

## សង្ខេប

ក្នុងឧទាហរណ៍នេះ `symbol_info_margin_rate()` ប្រើដើម្បីយក និងប្រៀបធៀបតម្រូវការ margin សម្រាប់ symbol មួយ តាមទិសជួញដូរផ្សេងគ្នា។

វិធីនេះត្រឡប់មេគុណ margin សម្រាប់ symbol និងប្រភេទ order ដែលជ្រើស ហើយការវិភាគ និងការអានទាំងអស់នៅខាងកូដអ្នកហៅ។
