# យកតម្លៃ BID (`get_bid`)

> **វិធី Sugar៖** ត្រឡប់តម្លៃ BID បច្ចុប្បន្នរបស់ symbol។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_bid(symbol)`
* **ត្រឡប់៖** តម្លៃ BID ជា `float`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ទេ | `None` | symbol ជួញដូរ (ឧ. "EURUSD")។ ប្រើ `default_symbol` បើ `None` |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `float` | តម្លៃ BID បច្ចុប្បន្ន |

---

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី៖** តម្លៃ BID — តម្លៃដែលអ្នកលក់បាន (បិទ long / បើក short)។
* **ហេតុអ្វីត្រូវការ៖** មើលតម្លៃទីផ្សារបច្ចុប្បន្ន គណនាចំណុចចូល/ចេញ។
* **ចងចាំ៖** BID តូចជាង ASK ជានិច្ច (spread = ASK − BID)

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_bid(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**អ្វីកើតឡើង៖**

1. ស្រទាប់ Sugar៖ ផ្ទៀង symbol រួចយកវាល bid ពី tick
2. ស្រទាប់ Service៖ ត្រឡប់ dataclass `SymbolTick`
3. ស្រទាប់ Account៖ ហៅ gRPC យក tick ចុងក្រោយ
4. លទ្ធផល៖ តម្លៃ BID បច្ចុប្បន្ន

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:488`
- Service៖ `src/pymt5/mt5_service.py:680`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## ពេលណាគួរប្រើ

**បិទទីតាំង long** — លក់តាមតម្លៃ BID

**បើកទីតាំង short** — តម្លៃចូលសម្រាប់ short

**តាមដានតម្លៃ** — មើលតម្លៃទីផ្សារបច្ចុប្បន្ន

**គណនា spread** — ប្រៀប BID ជាមួយ ASK

**ផ្ទៀង order** — ពិនិត្យថាតម្លៃល្អ

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ យកតម្លៃ BID បច្ចុប្បន្ន

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Output: EURUSD BID: 1.08530
```

---

### ឧទាហរណ៍ 2៖ ពិនិត្យថាតម្លៃល្អមុនបិទ long

```python
# You have a long position at 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Target reached! Profit: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Waiting... Current profit: {profit_pips:.1f} pips")
```

---

### ឧទាហរណ៍ 3៖ គណនា spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Convert to pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## វិធីពាក់ព័ន្ធ

**វិធីតម្លៃ៖**

* `get_ask()` — តម្លៃ ASK (តម្លៃទិញ)
* `get_spread()` — spread គិតជា point
* `get_price_info()` — ទិន្នន័យតម្លៃពេញ (BID, ASK, spread, ពេលវេលា)
* `wait_for_price()` — រង់ចាំតម្លៃថ្មី

**BID ធៀប ASK៖**

```python
# BID = price you SELL at (close long, open short)
bid = await sugar.get_bid("EURUSD")

# ASK = price you BUY at (open long, close short)
ask = await sugar.get_ask("EURUSD")

# Spread = broker's commission
spread = ask - bid
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ប្រើ BID ពេលត្រូវការ ASK**

```python
# WRONG - using BID to open long position
bid = await sugar.get_bid("EURUSD")
# Long positions open at ASK, not BID!

# CORRECT - use ASK for opening longs
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

**ដំណោះស្រាយ៖** ទីតាំង long បើកតាម ASK មិនមែន BID។ ប្រើ `get_ask()`។

**កំហុស 2៖ មិនបញ្ជាក់ symbol**

```python
# WRONG - no default symbol set
sugar = MT5Sugar(service)  # No default_symbol
bid = await sugar.get_bid()  # ValueError!

# CORRECT - specify symbol or set default
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Works
# OR
bid = await sugar.get_bid("EURUSD")  # Always works
```

**ដំណោះស្រាយ៖** កំណត់លំនាំដើម ឬដាក់ symbol ឱ្យច្បាស់។

---

## គន្លឹះ

**គន្លឹះ 1៖ BID សម្រាប់បិទ long**

អ្នកលក់តាមតម្លៃ BID។

**គន្លឹះ 2៖ BID សម្រាប់បើក short**

ចូល short តាម BID។

**គន្លឹះ 3៖ ទាបជាង ASK ជានិច្ច**

BID + spread = ASK

**គន្លឹះ 4៖ ប្រើ `get_price_info()`**

យក BID, ASK និង spread ក្នុងការហៅតែម្តង។

**គន្លឹះ 5៖ ប្តូរតាម tick**

តម្លៃប្តូររាល់ tick។

---

## 📚 មើលផងដែរ

- [get_ask](get_ask.md) — យកតម្លៃ ASK
- [get_spread](get_spread.md) — យក spread រវាង bid និង ask
- [get_price_info](get_price_info.md) — យក BID, ASK និង spread ជាមួយគ្នា
