## tick_value_with_size — Paano ito gumagana

---

## 📌 Pangkalahatang-ideya

Ipinapakita ng halimbawang ito kung paano gamitin ang low-level async method na `tick_value_with_size()` para makuha ang **tick value at tick size ng isang instrument** at gamitin ang data para **kalkulahin ang katanggap-tanggap na distansya ng Stop Loss** para sa partikular na maximum na lugi.

Ginagamit ang method bilang pinagkukunan ng parameter ng merkado; lahat ng risk calculation ay sa code ng user.

---

## Method Signature

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Mahahalagang punto:

* async ang method at tinatawag gamit ang `await`
* tumatanggap ng list ng simbolo (puwedeng isa lang)
* nagbabalik ng tick value at tick size
* hindi ito gumagawa ng risk o SL calculation

---

## 🧩 Halimbawa ng code — kalkulahin ang distansya ng Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Kalkulahin ang maximum na distansya ng SL para sa ibinigay na maximum na lugi"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Hindi natagpuan ang simbolong {symbol}")

    info = data.symbol_tick_size_infos[0]

    # Pinapayagang pips
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nPagkalkula ng Stop Loss para sa {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Max na lugi: ${max_loss:.2f}")
    print(f"  Tubo bawat pip: ${profit_per_pip:.2f}")
    print(f"  Max na distansya ng SL: {max_pips:.1f} pips")

    return max_pips
```

Ipinapakita ng halimbawang ito ang kumpletong SL calculation sa user layer batay sa market data.

---

## 🟢 Detalyadong paliwanag

---

### 1️⃣ Kunin ang tick parameter ng instrument

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

Sa hakbang na ito:

* isang async request ang ipinapadala
* nagbabalik ang server ng parameter ng instrument
* dumarating ang data bilang list na `symbol_tick_size_infos`

Hindi alam ng method kung paano gagamitin ang mga halagang ito.

---

### 2️⃣ Suriin kung may data ang simbolo

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Hindi natagpuan ang simbolong {symbol}")
```

Proteksyon sa user layer:

* tinitiyak na may ibinalik na data ang server
* pinapatigil ang calculation kung wala

---

### 3️⃣ Kunin ang data ng simbolo

```python
info = data.symbol_tick_size_infos[0]
```

Ang bawat elemento ay may:

* `TradeTickValue` — halaga ng isang tick
* tick size at contract parameter

Pipili ang user kung aling field ang gagamitin.

---

### 4️⃣ Kalkulahin ang halaga bawat pip

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

Dito nagsisimula ang business logic:

* ini-scale ang tick value
* isinasaalang-alang ang volume sa lots
* ginagamit ang assumption sa laki ng pip

Hindi ginagawa ng API ang calculation na ito.

---

### 5️⃣ Katanggap-tanggap na distansya ng Stop Loss

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

Sa hakbang na ito:

* kinoconvert ang maximum na lugi sa pips
* may proteksyon laban sa divide-by-zero

Desisyon sa user layer ito.

---

### 6️⃣ Output at pagbalik ng resulta

```python
return max_pips
```

Nagbabalik ang function ng na-interpret nang halaga, handa para sa trading decision.

---

## Tungkulin ng low-level method

Malinaw na hangganan:

**`tick_value_with_size()`**:

* nagbabalik ng tick value at size parameter
* hindi alam ang volume ng posisyon
* hindi alam ang katanggap-tanggap na risk
* hindi kinakalkula ang Stop Loss

**Code ng user**:

* nagtatakda ng volume at risk
* gumagawa ng lahat ng calculation
* gumagawa ng trading decision

---

## Buod

Ipinapakita ng halimbawang ito ang batayang risk pattern:

> **kunin ang parameter ng merkado → kalkulahin ang risk → tukuyin ang trading level**

Nagbibigay ang `tick_value_with_size()` ng source data; lahat ng risk management logic ay nasa user.