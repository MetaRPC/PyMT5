# យកតម្លៃ ASK (`get_ask`)

> **វិធី Sugar៖** ត្រឡប់តម្លៃ ASK បច្ចុប្បន្នរបស់ symbol។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_ask(symbol)`
* **ត្រឡប់៖** តម្លៃ ASK ជា `float`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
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
| `float` | តម្លៃ ASK បច្ចុប្បន្ន |

---

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី៖** តម្លៃ ASK — តម្លៃដែលអ្នកទិញបាន (បើក long / បិទ short)។
* **ហេតុអ្វីត្រូវការ៖** បើកទីតាំង long បិទទីតាំង short និងពិនិត្យតម្លៃអនុវត្ត។
* **ចងចាំ៖** ASK ធំជាង BID ជានិច្ច (អ្នកបង់ spread)

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_ask(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:502`
- Service៖ `src/pymt5/mt5_service.py:680`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## ពេលណាគួរប្រើ

**បើកទីតាំង long** — ទិញតាមតម្លៃ ASK

**បិទទីតាំង short** — តម្លៃចេញសម្រាប់ short

**គណនាថ្លៃចូល** — ASK + spread

**តាមដាន spread** — ASK − BID

**ផ្ទៀង order** — ពិនិត្យថាតម្លៃល្អ

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ បើកទីតាំង long តាម ASK បច្ចុប្បន្ន

```python
ask = await sugar.get_ask("EURUSD")
print(f"Opening long at ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Position opens at ASK price
```

---

### ឧទាហរណ៍ 2៖ គណនាថ្លៃចូលសរុបរួម spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Cost:   ASK + spread = {ask:.5f}")
```

---

### ឧទាហរណ៍ 3៖ រង់ចាំ ASK ដែលល្អ

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Good price! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## វិធីពាក់ព័ន្ធ

**វិធីតម្លៃ៖**

* `get_bid()` — តម្លៃ BID (តម្លៃលក់)
* `get_spread()` — spread គិតជា point
* `get_price_info()` — ទិន្នន័យតម្លៃពេញ
* `wait_for_price()` — រង់ចាំតម្លៃថ្មី

**ទំនាក់ទំនងតម្លៃ៖**
```python
# ASK = price you BUY at
ask = await sugar.get_ask("EURUSD")

# BID = price you SELL at
bid = await sugar.get_bid("EURUSD")

# Always true:
assert ask > bid
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ប្រើ ASK ពេលត្រូវការ BID**

```python
# WRONG - using ASK to close long
ask = await sugar.get_ask("EURUSD")
# Long positions close at BID, not ASK!

# CORRECT - close longs at BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

**ដំណោះស្រាយ៖** ទីតាំង long បិទតាម BID មិនមែន ASK។

**កំហុស 2៖ ភ្លេចថ្លៃ spread**

```python
# WRONG - not accounting for spread
ask = await sugar.get_ask("EURUSD")
# To break even, price must move by spread amount!

# CORRECT - factor in spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Need {spread_pips:.1f} pips just to break even")
```

**ដំណោះស្រាយ៖** ដើម្បីដល់ចំណុចស្មើ តម្លៃត្រូវរើចម្ងាយស្មើ spread។

---

## គន្លឹះ

**គន្លឹះ 1៖ ASK សម្រាប់បើក long**

អ្នកទិញតាមតម្លៃ ASK។

**គន្លឹះ 2៖ ASK សម្រាប់បិទ short**

ចេញពី short តាម ASK។

**គន្លឹះ 3៖ ខ្ពស់ជាង BID ជានិច្ច**

ASK = BID + spread

**គន្លឹះ 4៖ spread ជាថ្លៃអ្នក**

ត្រូវឲ្យតម្លៃដើរលើស spread ទើបចំណេញ។

**គន្លឹះ 5៖ ប្រើ `get_price_info()`**

យក BID និង ASK ក្នុងការហៅតែម្តង។

---

## 📚 មើលផងដែរ

- [get_bid](get_bid.md) — យកតម្លៃ BID
- [get_spread](get_spread.md) — យក spread រវាង bid និង ask
- [get_price_info](get_price_info.md) — យក BID, ASK និង spread ជាមួយគ្នា
