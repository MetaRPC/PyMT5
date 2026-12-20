## opened_orders — Paano ito gumagana

---

## 📌 Pangkalahatang-ideya

Ipinapakita ng halimbawang ito kung paano gamitin ang low-level async method na `opened_orders()` para makuha ang **snapshot ng kasalukuyang kalagayan ng trading account**:

* list ng pending order
* list ng bukas na posisyon

Ginagamit ang method na ito sa pag-monitor ng account, pagpapakita ng kalagayan ng trading, at paggawa ng mga susunod na desisyon.

---

## Method Signature

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Mahahalagang punto:

* async ang method at tinatawag gamit ang `await`
* ang `sort_mode` ay nakakaapekto **lang sa pag-uuri ng pending order**
* ibinabalik ang mga posisyon nang walang pag-uuri
* isang pinagsama-samang object ng kalagayan ang ibinabalik

---

## 🧩 Halimbawa ng code — kunin ang bukas na order at posisyon

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Pending order: {len(data.opened_orders)}")
print(f"Bukas na posisyon: {len(data.position_infos)}")

# Ipakita ang posisyon
for pos in data.position_infos:
    print(
        f"Position #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Ipakita ang order
for order in data.opened_orders:
    print(
        f"Order #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

Ipinapakita ng halimbawang ito ang paggamit sa resulta nang walang karagdagang filter o transformasyon.

---

## 🟢 Detalyadong paliwanag

---

### 1️⃣ Pagtawag sa method na `opened_orders`

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

Sa hakbang na ito:

* isang async request ang ipinapadala
* binubuo ng server ang kasalukuyang kalagayan ng trading sa account
* isang object ang ibinabalik

Kumakatawan ang object na ito sa **snapshot ng kalagayan sa isang sandali**.

---

### 2️⃣ Istruktura ng resulta

May dalawang hiwalay na list ang sagot:

```python
data.opened_orders     # pending order
data.position_infos    # bukas na posisyon
```

Magkaibang uri ng entity ang mga ito:

* posisyon — trade na nabuksan na
* order — instruction na naghihintay ng execution

Pinagsasama silang ibinalik dahil pareho silang sumasalamin sa iisang kalagayan ng account.

---

### 3️⃣ Pagbilang ng order at posisyon

```python
len(data.opened_orders)
len(data.position_infos)
```

Dito:

* nabuo na ng server ang mga list
* sapat na ang pagbilang sa panig ng client

Hindi nagfi-filter o nagtatago ng data ang method.

---

### 4️⃣ Pag-iterate sa bukas na posisyon

```python
for pos in data.position_infos:
```

Ang bawat item sa list ng posisyon ay may mga field gaya ng:

* `ticket` — identifier ng posisyon
* `symbol` — instrument
* `volume` — volume ng posisyon
* `price_open` — presyo ng pagbukas
* `profit` — kasalukuyang tubo o lugi

Sa panig ng user:

* pipili ng kailangang field
* magfo-format ng output
* magpapasya kung ano ang mahalaga

---

### 5️⃣ Pag-iterate sa pending order

```python
for order in data.opened_orders:
```

Ang pending order:

* walang kasalukuyang tubo
* gumagamit ng `volume_initial` sa halip na `volume`
* hiwalay sa posisyon

Kaya ibinabalik ng method ang dalawang magkaibang list.

---

### 6️⃣ Papel ng parameter na `sort_mode`

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Mahalaga:

* ang pag-uuri ay **para lang sa pending order**
* hindi inuuri ang mga posisyon
* ginagawa ang pag-uuri sa server

Natatanggap ng client ang na-sort na list ng order.

---

## Tungkulin ng low-level method

Malinaw na hangganan:

**`opened_orders()`**:

* ibinabalik ang kasalukuyang kalagayan ng order at posisyon
* nag-a-aggregate ng data sa server
* hindi nagfi-filter o nagsusuri
* hindi gumagawa ng trading decision

**Code ng user**:

* pipili kung aling field ang gagamitin
* kung paano ipapakita ang data
* anong aksyon ang susunod

---

## Buod

Ipinapakita ng halimbawang ito ang batayang pattern sa aggregate low-level method:

> **kunin ang snapshot ng kalagayan → unpack ang data → gumawa ng desisyon**

Nagbibigay ang `opened_orders()` ng kasalukuyang kalagayan ng trading; lahat ng analysis at susunod na aksyon ay nasa code ng user.