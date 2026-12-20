## symbol_info_margin_rate — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara mendapatkan **keperluan margin bagi simbol dagangan** bergantung pada arah dagangan menggunakan kaedah tak segerak peringkat rendah `symbol_info_margin_rate()`.

Tidak seperti parameter simbol yang tidak bergantung pada arah (digits, spread, swap, dsb.), keperluan margin boleh **berbeza bagi BUY dan SELL**.

Kaedah ini digunakan apabila anda perlu memahami:

* Berapa banyak margin diperlukan untuk membuka satu posisi
* Sama ada syarat adalah sama untuk membeli dan menjual
* Bagaimana jenis akaun atau instrumen mempengaruhi pengiraan margin

---

## Tandatangan Kaedah

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* Kaedah ini tak segerak dan mesti dipanggil dengan `await`
* `symbol` — nama simbol dagangan (contohnya, `"XAUUSD"`)
* `order_type` menentukan arah dagangan (`BUY`, `SELL`, dsb.)
* `deadline` dan `cancellation_event` mengawal masa pelaksanaan
* Kaedah ini mengembalikan objek dengan pekali margin

---

## 🧩 Contoh Kod — Membandingkan Margin untuk BUY dan SELL

```python
# Dapatkan kadar margin BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Dapatkan kadar margin SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Kadar Margin XAUUSD:")
print(f"  BUY  - Awal: {buy_rates.initial_margin_rate}, Penyelenggaraan: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Awal: {sell_rates.initial_margin_rate}, Penyelenggaraan: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Kadar margin sama untuk kedua-dua arah (akaun hedge)")
else:
    print("  Kadar margin berbeza (semak jenis akaun)")
```

Dalam contoh ini, kaedah dipanggil dua kali untuk simbol yang sama tetapi dengan arah dagangan yang berbeza.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Meminta Parameter Margin untuk BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

Pada langkah ini:

* Satu panggilan tak segerak dilaksanakan
* Nama simbol dan jenis order BUY dihantar ke terminal
* Satu objek dengan parameter margin untuk membeli dikembalikan

Objek yang dikembalikan mengandungi pekali yang digunakan oleh terminal apabila mengira margin bagi posisi BUY.

---

### 2️⃣ Meminta Parameter Margin untuk SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Kaedah dipanggil semula:

* Simbol yang sama
* Kaedah yang sama
* Arah dagangan yang berbeza

Hasilnya ialah objek kedua dengan parameter margin — kini untuk posisi SELL.

Setiap panggilan:

* Adalah bebas
* Dilaksanakan dengan permintaan yang berasingan
* Mengembalikan data hanya untuk arah yang ditentukan

---

### 3️⃣ Bekerja dengan Data yang Didapatkan

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Kedua-dua objek (`buy_rates` dan `sell_rates`) mengandungi medan yang sama:

* `initial_margin_rate` — pekali margin awal
* `maintenance_margin_rate` — pekali margin penyelenggaraan

Ini ialah nilai berangka yang boleh:

* Dibandingkan
* Dilog
* Digunakan dalam pengiraan anda sendiri

---

### 4️⃣ Membandingkan Keperluan Margin

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Logik aplikasi bermula.

Dalam contoh, **margin awal** untuk BUY dan SELL dibandingkan:

* Jika nilai adalah sama — syarat margin adalah simetri
* Jika ia berbeza — keperluan bergantung pada arah dagangan

Perbandingan ini bukan sebahagian daripada API — ia ialah keputusan kod pengguna.

---

### 5️⃣ Mentafsir Hasil

```python
print("Kadar margin sama untuk kedua-dua arah (akaun hedge)")
```

Apabila nilai sepadan, anda biasanya boleh membuat kesimpulan bahawa:

* Akaun beroperasi dalam mod hedge
* Keperluan margin adalah sama untuk BUY dan SELL

---

```python
print("Kadar margin berbeza (semak jenis akaun)")
```

Jika nilai berbeza:

* Margin bergantung pada arah posisi
* Ini mungkin berkaitan dengan jenis akaun atau instrumen

Kod ini tidak membuat sebarang andaian, hanya merekodkan fakta perbezaan.

---

## Ringkasan

Dalam contoh ini, `symbol_info_margin_rate()` digunakan untuk mendapatkan dan membandingkan keperluan margin bagi satu simbol merentasi arah dagangan yang berbeza.

Kaedah ini mengembalikan pekali margin bagi simbol dan jenis order yang ditentukan, dan semua logik analisis dan tafsiran kekal di sisi kod pemanggil.
