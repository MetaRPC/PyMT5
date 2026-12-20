## on_trade — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

`on_trade()` ialah kaedah penstriman peringkat rendah untuk melanggan **semua peristiwa dagangan akaun** dalam masa nyata.

Ia menyediakan strim bersatu bagi perubahan yang berkaitan dengan:

* posisi
* order
* dagangan

Kaedah ini tidak memisahkan peristiwa kepada strim yang berbeza dan tidak melakukan logik perniagaan. Ia hanya **merekodkan fakta perubahan keadaan dagangan**, membiarkan tafsiran dan tindak balas sepenuhnya di sisi pengguna.

Dalam contoh ini, `on_trade()` digunakan sebagai **pengelog dagangan universal**, menjejak dan memaparkan semua jenis peristiwa dagangan.

---

## Tandatangan Kaedah

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Ciri utama:

* kaedah penstriman tak segerak (`async for`)
* mengembalikan strim peristiwa dagangan akaun
* menggabungkan posisi, order, dan dagangan
* tidak mempunyai tamat masa terbina dalam
* boleh dihentikan melalui `cancellation_event` atau gangguan luaran

---

## 🧩 Contoh Kod — Pengelog peristiwa dagangan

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
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Jumlah peristiwa dilog: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nMenghentikan pengelog. Jumlah peristiwa: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Melanggan Peristiwa Dagangan

```python
async for trade_data in account.on_trade():
```

Satu langganan kepada strim perubahan dagangan dicipta:

* pelayan menghantar kemas kini pada sebarang peristiwa dagangan
* strim beroperasi secara berterusan
* setiap pengulangan ialah **kelompok perubahan**, bukan satu peristiwa tunggal

---

### 2️⃣ Bekas Peristiwa `event_data`

```python
event = trade_data.event_data
```

`event_data` mengandungi senarai perubahan yang dikumpulkan mengikut jenis:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Setiap senarai boleh kosong atau mengandungi berbilang elemen.

---

### 3️⃣ Memproses Peristiwa sebagai Senarai

```python
for pos in event.new_positions:
```

Satu kemas kini dagangan tunggal boleh merangkumi **berbilang peristiwa jenis yang sama**.

Oleh itu:

* pemprosesan sentiasa dilakukan melalui gelung
* tidak boleh menganggap satu objek setiap kemas kini
* kod tahan terhadap aktiviti dagangan yang tinggi

---

### 4️⃣ Mengelog Fakta Peristiwa

Bagi setiap peristiwa yang dikesan:

* masa setempat direkodkan
* pembilang peristiwa ditambah
* jenis peristiwa dan indeksnya dipaparkan

Contoh log:

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ Pembilang Peristiwa

```python
event_count += 1
```

Pembilang digunakan untuk:

* memantau aktiviti strim
* statistik penyahpepijatan
* output keadaan pengelog secara berkala

```python
if event_count % 10 == 0:
```

Setiap 10 peristiwa, satu ringkasan sementara dipaparkan.

---

### 6️⃣ Penamatan Strim

Dalam contoh ini, strim dianggap tidak terhingga:

* penamatan dilakukan secara manual (`Ctrl+C`)
* `KeyboardInterrupt` ditangkap secara eksplisit
* sambungan ditutup dengan betul

---

## Model Tanggungjawab Akhir

**`on_trade()`**:

* menyampaikan peristiwa dagangan
* menggabungkan posisi, order, dan dagangan
* tidak mentafsir perubahan
* tidak membuat keputusan dagangan

**Kod pengguna**:

* memilih peristiwa yang mana untuk diproses
* melaksanakan logik tindak balas atau pengelogan
* mengurus jangka hayat strim

---

## Ringkasan

Contoh ini menggambarkan corak penstriman peristiwa dagangan bersatu:

**langgan → terima peristiwa dagangan → kelaskan mengikut jenis → proses setiap kategori**

Perkara utama:

* `on_trade()` menyampaikan strim bersatu bagi semua aktiviti dagangan (posisi, order, dagangan)
* setiap kemas kini mungkin mengandungi berbilang jenis peristiwa serentak
* kod pengguna bertanggungjawab untuk:
  * mengulang melalui senarai peristiwa (`new_positions`, `disappeared_positions`, dsb.)
  * mengelaskan jenis peristiwa
  * melaksanakan logik perniagaan setiap jenis peristiwa
  * mengelog atau bertindak balas terhadap perubahan

API bertindak sebagai sumber peristiwa dagangan yang menyeluruh, menggabungkan posisi, order, dan dagangan ke dalam satu strim, manakala semua pengendalian peristiwa dan logik perniagaan kekal sepenuhnya di sisi pengguna.
