## opened_orders — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah tak segerak peringkat rendah `opened_orders()` untuk mendapatkan **syot kilat semasa keadaan akaun dagangan**:

* senarai pending order
* senarai posisi terbuka

Kaedah ini digunakan untuk pemantauan akaun, memaparkan keadaan dagangan, dan membuat keputusan seterusnya.

---

## Tandatangan Kaedah

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* Kaedah ini tak segerak dan dipanggil dengan `await`
* `sort_mode` mempengaruhi **hanya susunan pending order**
* posisi dikembalikan tanpa pengisihan
* Kaedah ini mengembalikan satu objek keadaan teragregat

---

## 🧩 Contoh Kod — Mendapatkan Order dan Posisi Terbuka

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Pending order: {len(data.opened_orders)}")
print(f"Posisi terbuka: {len(data.position_infos)}")

# Tunjukkan posisi
for pos in data.position_infos:
    print(
        f"Posisi #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Tunjukkan order
for order in data.opened_orders:
    print(
        f"Order #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

Contoh ini menunjukkan bekerja dengan hasil tanpa penapisan atau transformasi tambahan.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Memanggil Kaedah opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

Pada langkah ini:

* satu permintaan tak segerak dilakukan
* pelayan membentuk keadaan dagangan semasa bagi akaun
* data dikembalikan sebagai satu objek

Objek ini mewakili **syot kilat keadaan pada masa tertentu**.

---

### 2️⃣ Struktur Hasil

Balasan mengandungi dua senarai bebas:

```python
data.opened_orders     # pending order
data.position_infos    # posisi terbuka
```

Ini ialah entiti yang asasnya berbeza:

* posisi — dagangan yang sudah dibuka
* order — arahan yang menunggu untuk dilaksanakan

Ia dikembalikan bersama kerana mencerminkan keadaan akaun yang sama.

---

### 3️⃣ Mengira Order dan Posisi

```python
len(data.opened_orders)
len(data.position_infos)
```

Di sini:

* senarai sudah dibentuk oleh pelayan
* klien hanya mengira elemen

Kaedah tidak menapis atau menyembunyikan data.

---

### 4️⃣ Mengulang Melalui Posisi Terbuka

```python
for pos in data.position_infos:
```

Setiap elemen dalam senarai posisi mengandungi satu set medan, seperti:

* `ticket` — pengecam posisi
* `symbol` — instrumen dagangan
* `volume` — volum posisi
* `price_open` — harga pembukaan
* `profit` — keuntungan atau kerugian semasa

Kod pengguna:

* memilih medan yang diperlukan
* memformat output
* memutuskan apa yang perlu dianggap penting

---

### 5️⃣ Mengulang Melalui Pending Order

```python
for order in data.opened_orders:
```

Pending order:

* tidak mempunyai keuntungan semasa
* menggunakan `volume_initial` dan bukannya `volume`
* wujud secara berasingan daripada posisi

Ini menekankan mengapa kaedah mengembalikan dua senarai yang berbeza.

---

### 6️⃣ Peranan Parameter sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Penting:

* pengisihan hanya dikenakan **pada pending order**
* posisi tidak diisih
* pengisihan dilakukan di sisi pelayan

Klien menerima senarai order yang sudah tersusun.

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`opened_orders()`**:

* mengembalikan keadaan semasa order dan posisi
* mengagregat data di sisi pelayan
* tidak menapis atau menganalisisnya
* tidak membuat keputusan dagangan

**Kod pengguna**:

* memutuskan medan yang mana untuk digunakan
* cara memaparkan data
* tindakan apa yang perlu dilakukan seterusnya

---

## Ringkasan

Contoh ini menggambarkan corak asas bekerja dengan kaedah peringkat rendah yang mengagregat:

> **dapatkan syot kilat keadaan → huraikan data → buat keputusan**

Kaedah `opened_orders()` menyediakan keadaan dagangan semasa, manakala semua logik analisis dan tindakan seterusnya kekal di sisi kod pengguna.
