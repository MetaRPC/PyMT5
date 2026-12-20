# យក Spread (`get_spread`)

> **វិធី Sugar៖** ត្រឡប់ spread បច្ចុប្បន្ន (ASK − BID) គិតជាឯកតាតម្លៃ។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_spread(symbol)`
* **ត្រឡប់៖** spread ជា `float` (ឯកតាតម្លៃ មិនមែន pip)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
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
| `float` | spread បច្ចុប្បន្ន (ASK − BID) គិតជាឯកតាតម្លៃ |

---

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី៖** spread = ASK − BID គឺថ្លៃ broker ក្នុងមួយការជួញដូរ។
* **ហេតុអ្វីត្រូវការ៖** វាយតម្លៃថ្លៃជួញដូរ រើពេលដែល spread ទាប។
* **រូបមន្ត៖** spread (pip) = (ASK − BID) × 10000 (សម្រាប់ EURUSD)

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_spread(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**ការគណនា៖** ស្រទាប់ Sugar គណនា `tick.ask - tick.bid`

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:516`
- Service៖ `src/pymt5/mt5_service.py:680`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## ពេលណាគួរប្រើ

**វិភាគថ្លៃ** — យល់ថ្លៃជួញដូរ

**រើពេលជួញដូរ** — រើពេល spread ទាប

**ប្រៀប broker** — ប្រៀបថ្លៃអនុវត្ត

**ជួញដូរខ្លី (scalping)** — សំខាន់សម្រាប់យុទ្ធសាស្ត្ររយៈពេលខ្លី

**គណនាហានិភ័យ** — ដាក់ spread ចូលក្នុងចំណេញ/ខាត

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ពិនិត្យ spread បច្ចុប្បន្ន

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Convert to pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Output: Spread (pips): 1.2
```

---

### ឧទាហរណ៍ 2៖ រង់ចាំ spread ទាបមុនជួញដូរ

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Good spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread too high: {spread_pips:.1f} pips - waiting")
```

---

### ឧទាហរណ៍ 3៖ គណនាតម្លៃចំណុចស្មើ

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# After buying at ASK, price must rise by spread to break even
breakeven = ask + spread

print(f"Entry (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"Break-even:   {breakeven:.5f}")
print(f"Must move:    {spread * 10000:.1f} pips to profit")
```

---

## វិធីពាក់ព័ន្ធ

**វិធីតម្លៃ៖**

* `get_bid()` — តម្លៃ BID
* `get_ask()` — តម្លៃ ASK
* `get_price_info()` — ទិន្នន័យតម្លៃពេញ រួម spread
* `get_symbol_info()` — ប៉ារ៉ាម៉ែត្រ symbol រួម spread ធម្មតា

**គណនាដោយដៃ៖**

```python
# Method returns this automatically:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Or use get_spread() directly:
spread = await sugar.get_spread("EURUSD")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ច្រឡំឯកតាតម្លៃជាមួយ pip**

```python
# WRONG - spread is in price units, not pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Wrong! Shows 0.00012, not 1.2

# CORRECT - convert to pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

**ដំណោះស្រាយ៖** `get_spread()` ត្រឡប់ឯកតាតម្លៃ មិនមែន pip។ គុណ 10000 សម្រាប់ EURUSD។

**កំហុស 2៖ មិនគិត spread ក្នុងការគណនាចំណេញ**

```python
# WRONG - ignoring spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Doesn't account for spread!

# CORRECT - spread already factored in
# When you buy at ASK and sell at BID, spread is automatic cost
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Includes spread cost
```

**ដំណោះស្រាយ៖** ពេលទិញតាម ASK ហើយលក់តាម BID spread ជាថ្លៃស្រាប់។ គណនាចំណេញពី BID បច្ចុប្បន្នដក ASK ពេលចូល។

---

## គន្លឹះ

**គន្លឹះ 1៖ ប្តូរតាមពេល**

spread កើនពេលទីផ្សារស្ងាត់ (ព័ត៌មាន, បើក/បិទទីផ្សារ)។

**គន្លឹះ 2៖ កាន់តែទាប កាន់តែល្អ**

spread EURUSD ធម្មតា៖ 0.5–2 pip។

**គន្លឹះ 3៖ ថ្លៃដែលមើលមិនឃើញភ្លាម**

spread បង់រាល់ការជួញដូរ ទាំងចូលទាំងចេញ។

**គន្លឹះ 4៖ spread ខ្ពស់ធ្វើឱ្យ scalping ខាត**

ជួញដូររយៈពេលខ្លីមិនចំណេញ បើ spread ខ្ពស់។

**គន្លឹះ 5៖ ប្រើ `get_price_info()`**

យក BID, ASK និង spread ក្នុងការហៅតែម្តង។

---

## 📚 មើលផងដែរ

- [get_bid](get_bid.md) — យកតម្លៃ BID
- [get_ask](get_ask.md) — យកតម្លៃ ASK
- [get_price_info](get_price_info.md) — យក BID, ASK និង spread ជាមួយគ្នា
