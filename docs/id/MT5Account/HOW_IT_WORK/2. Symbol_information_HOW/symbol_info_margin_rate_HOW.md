## symbol_info_margin_rate — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini mendemonstrasikan cara mengambil **persyaratan margin untuk simbol trading** tergantung pada arah trade menggunakan metode asynchronous tingkat rendah `symbol_info_margin_rate()`.

Tidak seperti parameter simbol yang tidak bergantung pada arah (digits, spread, swap, dll.), persyaratan margin dapat **berbeda untuk BUY dan SELL**.

Metode ini digunakan ketika Anda perlu memahami:

* Berapa banyak margin yang diperlukan untuk membuka posisi
* Apakah kondisinya sama untuk membeli dan menjual
* Bagaimana tipe akun atau instrumen memengaruhi perhitungan margin

---

## Method Signature

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan harus dipanggil dengan `await`
* `symbol` — nama simbol trading (misalnya, `"XAUUSD"`)
* `order_type` menentukan arah trade (`BUY`, `SELL`, dll.)
* `deadline` dan `cancellation_event` mengontrol waktu eksekusi
* Metode mengembalikan sebuah objek dengan koefisien margin

---

## 🧩 Contoh Kode — Membandingkan Margin untuk BUY dan SELL

```python
# Mendapatkan kadar margin BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Mendapatkan kadar margin SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD Kadar Margin:")
print(f"  BUY  - Awal: {buy_rates.initial_margin_rate}, Pemeliharaan: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Awal: {sell_rates.initial_margin_rate}, Pemeliharaan: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Kadar margin sama untuk kedua arah (akun hedge)")
else:
    print("  Kadar margin berbeda (periksa tipe akun)")
```

Dalam contoh ini, metode dipanggil dua kali untuk simbol yang sama tetapi dengan arah trade yang berbeda.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Meminta Parameter Margin untuk BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

Pada langkah ini:

* Satu panggilan asynchronous dieksekusi
* Nama simbol dan order type BUY diteruskan ke terminal
* Sebuah objek dengan parameter margin untuk pembelian dikembalikan

Objek yang dikembalikan berisi koefisien yang digunakan terminal saat menghitung margin untuk posisi BUY.

---

### 2️⃣ Meminta Parameter Margin untuk SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Metode dipanggil lagi:

* Simbol yang sama
* Metode yang sama
* Arah trade yang berbeda

Hasilnya adalah objek kedua dengan parameter margin — kini untuk posisi SELL.

Setiap panggilan:

* Bersifat independen
* Dieksekusi dengan permintaan terpisah
* Mengembalikan data hanya untuk arah yang ditentukan

---

### 3️⃣ Bekerja dengan Data yang Diambil

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Kedua objek (`buy_rates` dan `sell_rates`) berisi field yang sama:

* `initial_margin_rate` — koefisien initial margin
* `maintenance_margin_rate` — koefisien maintenance margin

Ini adalah nilai numerik yang dapat:

* Dibandingkan
* Dicatat
* Digunakan dalam perhitungan Anda sendiri

---

### 4️⃣ Membandingkan Persyaratan Margin

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Logika aplikasi dimulai.

Dalam contoh, **initial margin** untuk BUY dan SELL dibandingkan:

* Jika nilai sama — kondisi margin simetris
* Jika berbeda — persyaratan bergantung pada arah trade

Perbandingan ini bukan bagian dari API — ini adalah keputusan kode pengguna.

---

### 5️⃣ Menginterpretasikan Hasil

```python
print("Kadar margin sama untuk kedua arah (akun hedge)")
```

Ketika nilai cocok, Anda biasanya dapat menyimpulkan bahwa:

* Akun beroperasi dalam mode hedge
* Persyaratan margin sama untuk BUY dan SELL

---

```python
print("Kadar margin berbeda (periksa tipe akun)")
```

Jika nilai berbeda:

* Margin bergantung pada arah posisi
* Hal ini mungkin terkait dengan tipe akun atau instrumen

Kode tidak membuat asumsi apa pun, hanya mencatat fakta perbedaan.

---

## Ringkasan

Dalam contoh ini, `symbol_info_margin_rate()` digunakan untuk mengambil dan membandingkan persyaratan margin untuk satu simbol pada arah trade yang berbeda.

Metode mengembalikan koefisien margin untuk simbol dan order type yang ditentukan, dan semua logika analisis dan interpretasi tetap berada di sisi kode pemanggil.
