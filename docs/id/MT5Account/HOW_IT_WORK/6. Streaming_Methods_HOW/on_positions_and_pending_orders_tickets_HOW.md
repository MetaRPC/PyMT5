## on_positions_and_pending_orders_tickets — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini mendemonstrasikan **skenario penggunaan lengkap** dari metode streaming tingkat rendah `on_positions_and_pending_orders_tickets()` untuk melacak perubahan keadaan trading akun dan mentransformasikan perubahan ini menjadi event yang ditentukan oleh pengguna.

Ide kunci dari contoh ini:

> Server **tidak melaporkan apa yang sebenarnya terjadi** — ia hanya mengembalikan keadaan saat ini.
> Semua interpretasi dilakukan di sisi klien.

---

## Method Signature

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Contoh Kode — Logger perubahan ticket ke file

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

## 🟢 Penjelasan Rinci Langkah demi Langkah

---

### 1️⃣ Inisialisasi keadaan pengguna

```python
prev_positions = set()
prev_orders = set()
```

Kode pengguna membuat **keadaan lokal** di awal, yang akan digunakan untuk perbandingan.

Metode API **tidak menyimpan histori** dan tidak memiliki pengetahuan tentang panggilan sebelumnya.

---

### 2️⃣ Membuka file log

```python
with open('ticket_changes.log', 'w') as logfile:
```

Ini murni tanggung jawab pengguna:

* format file
* metode penyimpanan
* kebijakan penulisan

API tidak berpartisipasi dalam hal ini.

---

### 3️⃣ Berlangganan pembaruan streaming

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

Pada tahap ini:

* sebuah stream berumur panjang dibuat
* server secara berkala mengirim **snapshot penuh**
* loop berlanjut hingga pembatalan

---

### 4️⃣ Menerima snapshot saat ini

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Setiap pembaruan berisi:

* daftar penuh ticket ID posisi
* daftar penuh ticket ID order tertunda

Ini adalah **keadaan**, bukan event.

---

### 5️⃣ Logika diff pengguna

```python
current_positions - prev_positions
prev_positions - current_positions
```

Di sinilah pekerjaan kunci pengguna terjadi:

* menentukan apa yang muncul
* menentukan apa yang menghilang

API **dengan sengaja** tidak melakukan ini untuk pengguna.

---

### 6️⃣ Menginterpretasikan diff sebagai event

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

Pada tahap ini pengguna:

* memberi makna pada perubahan
* memperkenalkan tipe event kustom
* memutuskan apa yang dianggap penting

---

### 7️⃣ Mencatat hasil

```python
logfile.write(...)
logfile.flush()
```

Hasil pemrosesan:

* disimpan
* dapat diteruskan lebih lanjut
* dapat digunakan untuk audit

---

### 8️⃣ Memperbarui keadaan dasar

```python
prev_positions = current_positions
prev_orders = current_orders
```

Ini menutup loop pemrosesan dan menyiapkan kode untuk snapshot berikutnya.

---

## Peran metode tingkat rendah

**`on_positions_and_pending_orders_tickets()`**:

* mengembalikan keadaan ticket ID saat ini
* tidak menganalisis perubahan
* tidak mengklasifikasikan event

**Logika pengguna**:

* menyimpan keadaan
* menghitung diff
* menginterpretasikan event
* memutuskan apa yang dilakukan dengannya

---

## Ringkasan

Metode ini adalah fondasi untuk membangun **logika berbasis keadaan**:

* logger
* audit
* alert
* sinkronisasi sistem eksternal

Metode ini sengaja tetap tingkat rendah dan mendelegasikan semua semantik kepada pengguna.
