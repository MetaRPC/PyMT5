## on_positions_and_pending_orders_tickets — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan **senario penggunaan lengkap** bagi kaedah penstriman peringkat rendah `on_positions_and_pending_orders_tickets()` untuk menjejak perubahan dalam keadaan dagangan akaun dan mengubah perubahan ini menjadi peristiwa yang ditakrifkan pengguna.

Idea utama contoh:

> Pelayan **tidak melaporkan apa yang sebenarnya berlaku** — ia hanya mengembalikan keadaan semasa.
> Semua tafsiran dilakukan di sisi klien.

---

## Tandatangan Kaedah

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Contoh Kod — Pengelog perubahan tiket ke fail

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 Penjelasan Terperinci Langkah demi Langkah

---

### 1️⃣ Pemulaan keadaan pengguna

```python
prev_positions = set()
prev_orders = set()
```

Kod pengguna mencipta **keadaan setempat** terlebih dahulu, yang akan digunakan untuk perbandingan.

Kaedah API **tidak menyimpan sejarah** dan tidak mempunyai pengetahuan tentang panggilan sebelumnya.

---

### 2️⃣ Membuka fail log

```python
with open('ticket_changes.log', 'w') as logfile:
```

Ini sepenuhnya tanggungjawab pengguna:

* format fail
* kaedah penyimpanan
* dasar penulisan

API tidak mengambil bahagian dalam ini.

---

### 3️⃣ Melanggan kemas kini penstriman

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

Pada peringkat ini:

* satu strim berjangka panjang dicipta
* pelayan secara berkala menghantar **syot kilat penuh**
* gelung diteruskan sehingga pembatalan

---

### 4️⃣ Menerima syot kilat semasa

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Setiap kemas kini mengandungi:

* senarai penuh ticket ID posisi
* senarai penuh ticket ID pending order

Ini ialah **keadaan**, bukan satu peristiwa.

---

### 5️⃣ Logik diff pengguna

```python
current_positions - prev_positions
prev_positions - current_positions
```

Di sinilah kerja utama pengguna berlaku:

* menentukan apa yang muncul
* menentukan apa yang hilang

API **dengan sengaja** tidak melakukan ini untuk pengguna.

---

### 6️⃣ Mentafsir diff sebagai peristiwa

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

Pada peringkat ini pengguna:

* memberi makna kepada perubahan
* memperkenalkan jenis peristiwa tersuai
* memutuskan apa yang dianggap penting

---

### 7️⃣ Merekodkan hasil

```python
logfile.write(...)
logfile.flush()
```

Hasil pemprosesan:

* disimpan
* boleh dihantar seterusnya
* boleh digunakan untuk pengauditan

---

### 8️⃣ Mengemas kini keadaan asas

```python
prev_positions = current_positions
prev_orders = current_orders
```

Ini menutup gelung pemprosesan dan menyediakan kod untuk syot kilat seterusnya.

---

## Peranan kaedah peringkat rendah

**`on_positions_and_pending_orders_tickets()`**:

* mengembalikan keadaan semasa ticket ID
* tidak menganalisis perubahan
* tidak mengelaskan peristiwa

**Logik pengguna**:

* menyimpan keadaan
* mengira diff
* mentafsir peristiwa
* memutuskan apa yang perlu dilakukan dengannya

---

## Ringkasan

Kaedah ini ialah asas untuk membina **logik berasaskan keadaan**:

* pengelog
* audit
* makluman
* penyegerakan sistem luaran

Ia sengaja kekal peringkat rendah dan mewakilkan semua semantik kepada pengguna.
