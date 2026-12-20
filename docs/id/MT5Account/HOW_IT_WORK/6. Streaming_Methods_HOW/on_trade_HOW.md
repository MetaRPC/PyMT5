## on_trade — Cara kerjanya

---

## 📌 Ikhtisar

`on_trade()` adalah metode streaming tingkat rendah untuk berlangganan **semua event trading akun** secara real-time.

Metode ini menyediakan stream perubahan terpadu yang terkait dengan:

* posisi
* order
* Deal

Metode tidak memisahkan event ke dalam stream yang berbeda dan tidak melakukan logika bisnis. Ia hanya **mencatat fakta perubahan keadaan trading**, meninggalkan interpretasi dan reaksi sepenuhnya di sisi pengguna.

Dalam contoh ini, `on_trade()` digunakan sebagai **logger trading universal**, melacak dan menampilkan semua jenis event trading.

---

## Method Signature

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Fitur utama:

* metode streaming asynchronous (`async for`)
* mengembalikan stream event trading akun
* menggabungkan posisi, order, dan Deal
* tidak memiliki timeout bawaan
* dapat dihentikan melalui `cancellation_event` atau interupsi eksternal

---

## 🧩 Contoh Kode — Logger event trade

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Indeks: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Indeks: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Indeks: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Indeks: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Indeks: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Indeks: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Total event tercatat: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nMenghentikan logger. Total event: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Berlangganan Event Trading

```python
async for trade_data in account.on_trade():
```

Langganan ke stream perubahan trading dibuat:

* server mengirim pembaruan atas event trading apa pun
* stream beroperasi secara terus-menerus
* setiap iterasi adalah **batch perubahan**, bukan event tunggal

---

### 2️⃣ Container Event `event_data`

```python
event = trade_data.event_data
```

`event_data` berisi daftar perubahan yang dikelompokkan berdasarkan tipe:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Setiap daftar dapat kosong atau berisi beberapa elemen.

---

### 3️⃣ Memproses Event sebagai Daftar

```python
for pos in event.new_positions:
```

Satu pembaruan trading dapat mencakup **beberapa event dengan tipe yang sama**.

Oleh karena itu:

* pemrosesan selalu dilakukan melalui loop
* tidak dapat mengasumsikan satu objek per pembaruan
* kode tahan terhadap aktivitas trading yang tinggi

---

### 4️⃣ Mencatat Fakta Event

Untuk setiap event yang terdeteksi:

* waktu lokal direkam
* penghitung event dinaikkan
* tipe event dan indeksnya ditampilkan

Contoh log:

```
[2026-02-05 12:01:22] NEW_POSITION | Indeks: 123456
```

---

### 5️⃣ Penghitung Event

```python
event_count += 1
```

Penghitung digunakan untuk:

* memantau aktivitas stream
* statistik debugging
* output keadaan logger secara berkala

```python
if event_count % 10 == 0:
```

Setiap 10 event, ringkasan antara ditampilkan.

---

### 6️⃣ Penghentian Stream

Dalam contoh ini, stream dianggap tak terbatas:

* penghentian dilakukan secara manual (`Ctrl+C`)
* `KeyboardInterrupt` ditangkap secara eksplisit
* koneksi ditutup dengan benar

---

## Model Tanggung Jawab Akhir

**`on_trade()`**:

* mengirimkan event trading
* menggabungkan posisi, order, dan Deal
* tidak menginterpretasikan perubahan
* tidak membuat keputusan trading

**Kode pengguna**:

* memilih event mana yang akan diproses
* mengimplementasikan logika reaksi atau logging
* mengelola masa hidup stream

---

## Ringkasan

Contoh ini mengilustrasikan pola streaming event trading terpadu:

**berlangganan → terima event trade → klasifikasikan berdasarkan tipe → proses setiap kategori**

Poin utama:

* `on_trade()` mengirimkan stream terpadu dari semua aktivitas trading (posisi, order, Deal)
* setiap pembaruan dapat berisi beberapa tipe event secara bersamaan
* kode pengguna bertanggung jawab untuk:
  * melakukan iterasi melalui daftar event (`new_positions`, `disappeared_positions`, dll.)
  * mengklasifikasikan tipe event
  * mengimplementasikan logika bisnis per tipe event
  * melakukan logging atau bereaksi terhadap perubahan

API berperan sebagai sumber event trading yang komprehensif, menggabungkan posisi, order, dan Deal ke dalam satu stream, sementara semua penanganan event dan logika bisnis tetap sepenuhnya di sisi pengguna.
