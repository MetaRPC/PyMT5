## positions_history — Paano ito gumagana

---

## 📌 Pangkalahatang-ideya

Ipinapakita ng halimbawang ito kung paano gamitin ang low-level async method na `positions_history()` para kunin ang **kasaysayan ng saradong posisyon para sa isang panahon** at gamitin ito para **mag-export ng data sa panlabas na format (CSV)**.

Ginagamit ang method bilang pinagkukunan ng historical data; lahat ng formatting, calculation, at pag-save ay sa user code.

---

## Method Signature

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Mahahalagang punto:

* async ang method at tinatawag gamit ang `await`
* `open_from` / `open_to` — saklaw ng oras ng pagbukas ng posisyon
* `size=0` — lahat ng record sa isang sagot
* historical data lang, walang aggregation

---

## 🧩 Halimbawa ng code — export sa CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """I-export ang saradong posisyon sa CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Na-export ang {len(data.history_positions)} posisyon sa {filename}")
```

Ipinapakita ng halimbawang ito ang kumpletong export scenario sa user layer.

---

## 🟢 Detalyadong paliwanag

---

### 1️⃣ Pagtawag sa `positions_history`

Isang async request; na-filter ang historical position ayon sa oras ng pagbukas; list ang `history_positions`. Walang calculation o pagbabago sa data.

---

### 2️⃣ Paghahanda ng CSV file

Pumili ng format, encoding, at paraan ng pagsulat — hindi kasangkot ang API.

---

### 3️⃣ Header ng column

Tukoy ng user ang mga column.

---

### 4️⃣ Pag-iterate sa historical position

Bawat `pos` ay isang saradong posisyon na may identifier, presyo, at financial metrics.

---

### 5️⃣ Konbersyon ng oras

Protobuf time → `datetime` para sa formatting.

---

### 6️⃣ User calculation

```python
total = pos.profit - pos.commission + pos.swap
```

Sa client side ang aggregated result.

---

### 7️⃣ Pagsulat ng row sa CSV

Pinipili, kino-convert sa string, at isinusulat ang mga field.

---

## Tungkulin ng low-level method

**`positions_history()`**: filtered historical positions, sort at time filter — walang analysis o format.

**Code ng user**: export format, calculations, output.

---

## Buod

> **kunin ang kasaysayan → i-transform ang data → i-save sa panlabas na format**

Nagbibigay ang `positions_history()` ng access; lahat ng export logic ay sa user.