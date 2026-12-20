## opened_orders_tickets — Paano ito gumagana

---

## 📌 Pangkalahatang-ideya

Ipinapakita ng halimbawang ito kung paano gamitin ang low-level async method na `opened_orders_tickets()` para subaybayan ang **pagbabago sa kalagayan ng trading account batay sa identifier (ticket ID)**.

Hindi tulad ng `opened_orders()` na nagbabalik ng detalyadong impormasyon, ang method na ito ay para sa **magaan na monitoring ng pagbabago**:

* bagong order o posisyon
* pagsasara ng umiiral na item

Napaka-kapaki-pakinabang nito para sa background monitoring at reactive logic.

---

## Method Signature

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Mahahalagang punto:

* async ang method at tinatawag gamit ang `await`
* walang filter parameter
* identifier (ticket) lang ang ibinabalik
* walang detalye tungkol sa order o posisyon

---

## 🧩 Halimbawa ng code — subaybayan ang pagbabago batay sa ticket

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Bagong ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Ticket na sarado: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Nag-iimplementa ang halimbawang ito ng simpleng observation loop para sa pagbabago sa kalagayan ng trading.

---

## 🟢 Detalyadong paliwanag

---

### 1️⃣ Pag-save ng nakaraang kalagayan

```python
previous_tickets = set()
```

* `set` para sa mabilis na paghahambing
* naka-imbak ang mga ticket mula sa nakaraang iteration

---

### 2️⃣ Kunin ang kasalukuyang list ng ticket

```python
data = await account.opened_orders_tickets()
```

Sa hakbang na ito:

* isang async call ang ginagawa
* ang server ay nagbabalik ng:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Dalawang hiwalay na list ng numeric identifier ang mga ito.

---

### 3️⃣ Pagsamahin ang order at posisyon

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Dito:

* pinagsasama ang mga list
* kinoconvert sa `set`
* nabubuo ang kasalukuyang set ng ticket sa account

---

### 4️⃣ Paghahambing ng kalagayan

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Karaniwang set operation:

* `new` — ticket na lumitaw mula sa huling poll
* `closed` — ticket na nawala

---

### 5️⃣ Tumugon sa pagbabago

```python
for ticket in new:
    print(f"[+] Bagong ticket: #{ticket}")
```

Nasa user ang desisyon kung paano tutugon — log, UI update, trigger ng logic.

Hindi ini-interpret ng API ang pagbabago.

---

### 6️⃣ I-update ang kalagayan

```python
previous_tickets = current_tickets
```

Naka-save ang kasalukuyang kalagayan para sa susunod na iteration ng loop.

---

## Tungkulin ng low-level method

Malinaw na hangganan:

**`opened_orders_tickets()`**:

* identifier lang ng order at posisyon ang ibinabalik
* walang presyo, volume, o tubo
* hindi nagsusubaybay ng pagbabago sa paglipas ng panahon

**`monitor_tickets()`**:

* nag-iimplement ng polling loop
* naghahambing ng kalagayan
* tinutukoy kung ano ang lumitaw at nawala
* gumagawa ng desisyon

---

## Buod

Ipinapakita ng halimbawang ito ang pattern ng **magaan na state monitoring**:

> **kunin ang identifier → ihambing ang kalagayan → tumugon sa pagbabago**

Nagbibigay ang `opened_orders_tickets()` ng minimum na data para subaybayan ang pagbabago; lahat ng monitoring at interpretasyon ay nasa code ng user.