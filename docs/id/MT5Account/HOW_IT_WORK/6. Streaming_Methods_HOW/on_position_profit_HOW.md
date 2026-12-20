## on_position_profit — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode streaming tingkat rendah `on_position_profit()` untuk **bereaksi terhadap perubahan keuntungan dari posisi terbuka secara real time** dan mengeksekusi tindakan trading otomatis ketika kondisi yang ditentukan terpenuhi.

Dalam kasus ini, take-profit logis diimplementasikan:

> jika keuntungan posisi mencapai nilai yang ditentukan — posisi ditutup secara otomatis.

Penting: ini **bukan TP di sisi server**, melainkan logika pengguna yang dibangun di atas stream pembaruan.

---

## Method Signature

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Poin utama:

* metode ini bersifat asynchronous dan streaming (`async for`)
* bekerja dari waktu ke waktu, bukan sebagai panggilan satu kali
* mengembalikan **pembaruan**, bukan snapshot keadaan lengkap
* tidak membuat keputusan trading

---

## 🧩 Contoh Kode — Auto take-profit pada target keuntungan

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Posisi #{pos.ticket} ditutup")
            else:
                print(f"[FAILED] Kode: {result.returned_code}")
                print(f"Deskripsi: {result.returned_code_description}")
```

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Berlangganan Stream Pembaruan Keuntungan

```python
async for update in account.on_position_profit(...):
```

Pada tahap ini:

* langganan ke pembaruan keuntungan dibuat
* server secara berkala mengirim data
* loop berjalan sampai dihentikan secara eksplisit

Ini adalah **stream**, bukan permintaan biasa.

---

### 2️⃣ Interval Pembaruan

```python
interval_ms=500
```

Parameter mengatur:

* frekuensi polling server
* keseimbangan antara kesegaran dan beban

Metode tidak bekerja "pada event pasar", melainkan pada interval yang ditentukan.

---

### 3️⃣ Memfilter Pembaruan Kosong

```python
ignore_empty=True
```

Ketika diaktifkan:

* frame tanpa perubahan dilewati
* kode pengguna hanya menerima event yang bermakna

Ini menyederhanakan pemrosesan dan mengurangi noise.

---

### 4️⃣ Bekerja Hanya dengan Posisi yang Berubah

```python
for pos in update.updated_positions:
```

Penting:

* tidak semua posisi datang dalam setiap pembaruan
* hanya posisi yang keuntungannya berubah
* ini adalah pola event-driven yang khas

---

### 5️⃣ Memeriksa Kondisi Pengguna

```python
if pos.profit >= target_profit:
```

Di sini **logika bisnis pengguna** dieksekusi:

* API tidak mengetahui apa itu target keuntungan
* API tidak membandingkan nilai
* API hanya melaporkan fakta

---

### 6️⃣ Memulai Tindakan Trading

```python
result = await account.order_close(close_req)
```

Ketika kondisi terpenuhi:

* sebuah perintah penutupan posisi dikirim
* keadaan akun dapat berubah
* operasi trading nyata dieksekusi

---

### 7️⃣ Memeriksa Hasil Penutupan

```python
if result.returned_code == 10009:
```

Bahkan penutupan otomatis:

* tidak dianggap berhasil secara default
* memerlukan verifikasi hasil (code 10009 = eksekusi berhasil)
* dapat ditolak oleh server

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`on_position_profit()`**:

* menyuplai stream pembaruan keuntungan
* tidak membuat keputusan
* tidak menutup posisi

**`order_close()`**:

* mengeksekusi tindakan trading
* berupaya menutup posisi
* mengembalikan hasil

**Kode pengguna**:

* menetapkan target keuntungan
* membuat keputusan penutupan
* menghubungkan event dan tindakan

---

## Pola Arsitektural

Contoh ini mengilustrasikan pola fundamental:

> **stream → kondisi → tindakan**

Atau dalam istilah strategi trading:

> **observasi → pemicu → eksekusi**

---

## Ringkasan

Metode `on_position_profit()` dirancang untuk **kontrol keadaan posisi secara reaktif**.

Metode ini memungkinkan pembangunan strategi pengelolaan kustom:

* take-profit
* logika trailing
* keluar berbasis risiko

sambil tetap menjadi sumber data tingkat rendah yang murni, bukan mekanisme pengambilan keputusan.
