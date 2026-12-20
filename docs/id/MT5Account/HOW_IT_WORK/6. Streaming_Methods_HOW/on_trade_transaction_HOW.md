## on_trade_transaction — Cara kerjanya

---

## 📌 Ikhtisar

`on_trade_transaction()` adalah metode streaming tingkat rendah untuk menerima **transaksi trading atomik** secara real-time.

Setiap transaksi mencerminkan **satu tindakan trading atau transisi keadaan tertentu**, sebagai contoh:

* kemunculan order
* perubahan keadaan order
* eksekusi
* penutupan

Tidak seperti stream trading agregat, metode ini dirancang untuk **audit, debugging, dan merekonstruksi histori event lengkap**.

Dalam contoh ini, `on_trade_transaction()` digunakan untuk **melacak siklus hidup order**, merekam semua keadaannya berdasarkan `order_ticket`.

---

## Method Signature

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Fitur utama:

* stream asynchronous (`async for`)
* mengembalikan transaksi trading atomik
* tidak mengagregasi event
* tidak menyimpan histori
* dirancang untuk analisis rinci proses trading

---

## 🧩 Contoh Kode — Pelacak siklus hidup order

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> daftar keadaan

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Keadaan: {state['state']}, "
                          f"Tipe: {state['type']}, "
                          f"Harga: {state['price']}")

    except KeyboardInterrupt:
        print("\nMenghentikan pelacak siklus hidup...")
        print(f"\nMelacak {len(order_states)} order")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Berlangganan Stream Trade Transaction

```python
async for tx_data in account.on_trade_transaction():
```

Langganan ke stream trading tingkat rendah dibuat:

* server mengirim setiap transaksi trading
* event tiba saat terjadi
* stream tidak mengagregasi atau memfilter data

Setiap iterasi loop adalah **satu event atomik**.

---

### 2️⃣ Mengekstrak Transaksi

```python
tx = tx_data.trade_transaction
```

`trade_transaction` mendeskripsikan satu tindakan trading dan berisi:

* pengenal order (`order_ticket`)
* keadaan order saat ini (`order_state`)
* tipe operasi
* harga dan volume

Ini adalah unit minimal dari histori trading.

---

### 3️⃣ Memfilter Transaksi Order

```python
if tx.order_ticket > 0:
```

Tidak setiap transaksi trading berkaitan dengan order.

Pemfilteran memungkinkan untuk:

* mengecualikan event layanan dan yang tidak relevan
* fokus pada siklus hidup order
* tidak mencampur jenis entitas trading yang berbeda

---

### 4️⃣ Menginisialisasi Histori Order

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

Pada kemunculan pertama `order_ticket`:

* sebuah catatan baru dibuat
* pengumpulan histori keadaan dimulai
* event berikutnya ditambahkan secara berurutan

---

### 5️⃣ Merekam Keadaan Order

```python
order_states[tx.order_ticket].append({...})
```

Setiap transaksi disimpan sebagai langkah siklus hidup:

* keadaan order
* tipe operasi
* parameter Deal

Metode `on_trade_transaction()` tidak menyimpan histori — ini adalah tanggung jawab pengguna.

---

### 6️⃣ Merekonstruksi Siklus Hidup

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

Histori order ditampilkan sepenuhnya pada setiap event baru:

* urutan transisi terlihat
* nyaman untuk menganalisis perilaku order
* berguna untuk diagnostik dan audit

Ini adalah teknik diagnostik, bukan pola wajib.

---

### 7️⃣ Penghentian Stream

Dalam contoh ini, stream berjalan tanpa batas:

* penghentian dilakukan secara manual (`Ctrl+C`)
* `KeyboardInterrupt` ditangkap
* koneksi ditutup dengan benar

---

## Model Tanggung Jawab Akhir

**`on_trade_transaction()`**:

* mengirimkan transaksi trading atomik
* mencerminkan setiap langkah proses trading
* tidak mengagregasi atau menginterpretasikan event
* tidak menyimpan histori

**Kode pengguna**:

* mengelompokkan transaksi
* merekonstruksi siklus hidup
* melakukan audit dan analisis
* membangun alat diagnostik

---

## Ringkasan

Contoh ini mengilustrasikan pola event sourcing tingkat transaksi:

**berlangganan → terima event atomik → kelompokkan berdasarkan entitas → rekonstruksi siklus hidup**

Poin utama:

* `on_trade_transaction()` mengirimkan event trade atomik, bukan keadaan agregat
* setiap event merepresentasikan satu langkah dalam proses trading
* kode pengguna bertanggung jawab untuk:
  * mengelompokkan event (berdasarkan `order_ticket`)
  * mempertahankan urutannya
  * merekonstruksi makna tingkat lebih tinggi (siklus hidup order)

API berperan murni sebagai sumber fakta, sementara semua interpretasi, pembangunan histori, dan analisis tetap sepenuhnya di sisi pengguna.
