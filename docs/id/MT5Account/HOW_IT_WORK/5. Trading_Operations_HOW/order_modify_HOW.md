## order_modify — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode tingkat rendah `order_modify()` untuk **memodifikasi parameter dari order yang sudah ada**, khususnya — **mengubah harga entry dari order tertunda**.

Penting untuk dipahami:

* order **sudah ada**
* order memiliki `ticket`
* metode **tidak membuat order baru**
* metode **tidak membuka posisi**

Metode ini digunakan ketika Anda perlu menyesuaikan order yang ditempatkan sebelumnya dengan situasi pasar saat ini.

---

## Method Signature

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Poin utama:

* metode ini bersifat asynchronous
* mengeksekusi tindakan trading nyata
* bekerja dengan order yang ada berdasarkan `ticket`
* memodifikasi **hanya parameter yang ditentukan secara eksplisit**

---

## 🧩 Contoh Kode — Memodifikasi harga order tertunda

```python
# Mendapatkan harga instrumen saat ini
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Menghitung harga baru (15 pips di bawah pasar)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Membentuk permintaan modifikasi order
request = OrderModifyRequest(
    ticket=789012,      # ticket dari order tertunda yang ada
    stop_loss=0,        # SL tidak diubah
    take_profit=0,      # TP tidak diubah
    price=new_price     # harga entry baru
)

result = await account.order_modify(request)
```

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Mendapatkan Harga Pasar Saat Ini

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

Pada langkah ini:

* tick terakhir untuk simbol diminta
* harga Bid saat ini digunakan
* API hanya mengembalikan data pasar, tanpa logika trading

Harga digunakan sebagai dasar untuk menghitung harga order baru.

---

### 2️⃣ Menghitung Harga Baru untuk Order Tertunda

```python
new_price = current_bid - (15 * pip_size)
```

Ini adalah logika trading pengguna:

* order digeser di bawah harga saat ini
* skenario khas untuk BUY LIMIT
* besaran pergeseran (15 pips) ditetapkan oleh strategi

API tidak berpartisipasi dalam langkah ini.

---

### 3️⃣ Membentuk OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Poin utama:

* `ticket` — pengenal dari order yang dimodifikasi
* **hanya parameter `price` yang diubah**
* parameter SL dan TP secara eksplisit ditunjukkan sebagai tidak berubah

Metode `order_modify()` tidak membuat asumsi dan tidak mengubah parameter yang tidak diteruskan.

---

### 4️⃣ Mengirim Perintah Modifikasi

```python
result = await account.order_modify(request)
```

Pada tahap ini:

* sebuah perintah trading dikirim ke server
* server memeriksa validitas harga baru
* pembatasan broker dan aturan trading diperhitungkan

Order dimodifikasi atau operasi ditolak.

---

### 5️⃣ Hasil Operasi

Balasan berisi:

* kode eksekusi operasi
* deskripsi hasil
* informasi order yang diperbarui

Hasilnya **harus diperiksa** oleh kode pengguna.

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`order_modify()`**:

* menerima permintaan modifikasi order
* berupaya menerapkan perubahan di server
* mengembalikan hasil teknis
* tidak menghitung logika trading

**Kode pengguna**:

* memutuskan kapan dan mengapa mengubah order
* menghitung harga baru
* memilih parameter untuk dimodifikasi
* menganalisis hasil operasi

---

## Ringkasan

Metode `order_modify()` digunakan untuk **modifikasi yang presisi atas parameter order yang ada**.

Pola penggunaan yang benar:

> **dapatkan data pasar → hitung parameter baru → kirim modifikasi → periksa hasil**

Metode ini adalah alat kunci untuk pengelolaan dinamis order tertunda dalam strategi trading otomatis.
