## on_trade_transaction — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

`on_trade_transaction()` ialah kaedah penstriman peringkat rendah untuk menerima **transaksi dagangan atom** dalam masa nyata.

Setiap transaksi mencerminkan **satu tindakan dagangan atau peralihan keadaan tertentu**, contohnya:

* kemunculan order
* perubahan keadaan order
* pelaksanaan
* penutupan

Tidak seperti strim dagangan teragregat, kaedah ini direka untuk **pengauditan, penyahpepijatan, dan memulihkan sejarah peristiwa yang lengkap**.

Dalam contoh ini, `on_trade_transaction()` digunakan untuk **menjejak kitaran hayat order**, merekodkan semua keadaannya mengikut `order_ticket`.

---

## Tandatangan Kaedah

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Ciri utama:

* strim tak segerak (`async for`)
* mengembalikan transaksi dagangan atom
* tidak mengagregat peristiwa
* tidak menyimpan sejarah
* direka untuk analisis terperinci proses dagangan

---

## 🧩 Contoh Kod — Penjejak kitaran hayat order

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

    order_states = {}  # order_ticket -> senarai keadaan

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
                          f"Jenis: {state['type']}, "
                          f"Harga: {state['price']}")

    except KeyboardInterrupt:
        print("\nMenghentikan penjejak kitaran hayat...")
        print(f"\nMenjejak {len(order_states)} order")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Melanggan Strim Transaksi Dagangan

```python
async for tx_data in account.on_trade_transaction():
```

Satu langganan kepada strim dagangan peringkat rendah dicipta:

* pelayan menghantar setiap transaksi dagangan
* peristiwa tiba apabila ia berlaku
* strim tidak mengagregat atau menapis data

Setiap pengulangan gelung ialah **satu peristiwa atom**.

---

### 2️⃣ Mengekstrak Transaksi

```python
tx = tx_data.trade_transaction
```

`trade_transaction` menerangkan satu tindakan dagangan dan mengandungi:

* pengecam order (`order_ticket`)
* keadaan order semasa (`order_state`)
* jenis operasi
* harga dan volum

Ini ialah unit minimum sejarah dagangan.

---

### 3️⃣ Menapis Transaksi Order

```python
if tx.order_ticket > 0:
```

Bukan setiap transaksi dagangan berkaitan dengan order.

Penapisan membolehkan untuk:

* mengecualikan peristiwa perkhidmatan dan tidak relevan
* menumpukan pada kitaran hayat order
* tidak mencampurkan jenis entiti dagangan yang berbeza

---

### 4️⃣ Memulakan Sejarah Order

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

Pada kemunculan pertama `order_ticket`:

* satu rekod baharu dicipta
* pengumpulan sejarah keadaan bermula
* peristiwa seterusnya ditambah secara berurutan

---

### 5️⃣ Merekodkan Keadaan Order

```python
order_states[tx.order_ticket].append({...})
```

Setiap transaksi disimpan sebagai satu langkah kitaran hayat:

* keadaan order
* jenis operasi
* parameter dagangan

Kaedah `on_trade_transaction()` tidak menyimpan sejarah — ini ialah tanggungjawab pengguna.

---

### 6️⃣ Membina Semula Kitaran Hayat

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

Sejarah order dipaparkan sepenuhnya pada setiap peristiwa baharu:

* urutan peralihan kelihatan
* mudah untuk menganalisis kelakuan order
* berguna untuk diagnostik dan pengauditan

Ini ialah teknik diagnostik, bukan corak wajib.

---

### 7️⃣ Penamatan Strim

Dalam contoh ini, strim berjalan tanpa had:

* penamatan dilakukan secara manual (`Ctrl+C`)
* `KeyboardInterrupt` ditangkap
* sambungan ditutup dengan betul

---

## Model Tanggungjawab Akhir

**`on_trade_transaction()`**:

* menyampaikan transaksi dagangan atom
* mencerminkan setiap langkah proses dagangan
* tidak mengagregat atau mentafsir peristiwa
* tidak menyimpan sejarah

**Kod pengguna**:

* mengumpulkan transaksi
* membina semula kitaran hayat
* melakukan pengauditan dan analisis
* membina alat diagnostik

---

## Ringkasan

Contoh ini menggambarkan corak event sourcing peringkat transaksi:

**langgan → terima peristiwa atom → kumpul mengikut entiti → bina semula kitaran hayat**

Perkara utama:

* `on_trade_transaction()` menyampaikan peristiwa dagangan atom, bukan keadaan teragregat
* setiap peristiwa mewakili satu langkah dalam proses dagangan
* kod pengguna bertanggungjawab untuk:
  * mengumpulkan peristiwa (mengikut `order_ticket`)
  * mengekalkan susunannya
  * membina semula makna peringkat lebih tinggi (kitaran hayat order)

API bertindak semata-mata sebagai sumber fakta, manakala semua tafsiran, pembinaan sejarah, dan analisis kekal sepenuhnya di sisi pengguna.
