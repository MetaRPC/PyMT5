## symbol_info_tick — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode asynchronous tingkat rendah `symbol_info_tick()` untuk mengambil tick saat ini dari sebuah simbol dan melakukan **validasi kustom terhadap data pasar sebelum trading**.

Sebuah tick adalah informasi pasar terbaru yang tersedia (Bid, Ask, waktu, dll.). Dengan sendirinya, tick tidak menjamin bahwa data tersebut cocok untuk trading, sehingga contoh ini langsung mendemonstrasikan cara data ini divalidasi di sisi pengguna.

---

## Method Signature

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan dipanggil dengan `await`
* `symbol` — nama simbol trading
* Metode mengembalikan sebuah objek dengan tick terakhir yang diketahui
* Metode tidak melakukan pemeriksaan kebenaran data

---

## 🧩 Contoh Kode — Validasi tick sebelum trading

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Harga tidak valid: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread tidak valid: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick terlalu lama: {age} detik")
                return False

        print("Validasi tick berhasil")
        return True

    except Exception as e:
        print(f"Kesalahan validasi: {e}")
        return False
```

Contoh ini mendemonstrasikan pemeriksaan keamanan khas yang dilakukan **sebelum mengirim operasi trading**.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Mengambil Tick Terakhir

```python
tick = await account.symbol_info_tick(symbol)
```

Pada langkah ini:

* satu panggilan asynchronous dilakukan
* terminal mengembalikan tick terakhir yang diketahui untuk simbol
* objek `tick` berisi harga dan waktu

Metode mengembalikan data "apa adanya", tanpa interpretasi.

---

### 2️⃣ Memeriksa Harga Bid dan Ask

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Keberadaan harga yang valid diperiksa:

* nilai `<= 0` mengindikasikan ketiadaan kuotasi yang valid
* data seperti itu tidak dapat digunakan untuk trading

---

### 3️⃣ Memeriksa Spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Di sini, kebenaran logis dari harga diperiksa:

* Ask harus lebih besar dari Bid
* Spread harus positif

---

### 4️⃣ Memeriksa Kesegaran Tick

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

Waktu tick dibandingkan dengan waktu saat ini:

* `tick.time_utc` — Unix timestamp
* usia tick dihitung dalam detik

---

```python
if age > 10:
```

Contoh menggunakan aturan kustom:

* tick yang lebih tua dari 10 detik dianggap tidak cocok untuk trading

Ini bukan aturan API, melainkan keputusan dari kode aplikasi.

---

### 5️⃣ Validasi Berhasil

```python
print("Validasi tick berhasil")
return True
```

Jika semua pemeriksaan lolos, tick dianggap valid.

---

### 6️⃣ Penanganan Error

```python
except Exception:
    return False
```

Error apa pun saat mengambil atau memeriksa tick menyebabkan larangan trading.

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`symbol_info_tick()`**:

* mengembalikan tick terakhir
* tidak memeriksa kebenarannya
* tidak menilai kesegaran data

**`validate_tick()`**:

* memeriksa harga
* memeriksa Spread
* memeriksa usia tick
* membuat keputusan apakah trading diizinkan

---

## Ringkasan

Contoh ini mengilustrasikan pola dasar bekerja dengan API tingkat rendah:

> **data tingkat rendah → validasi kustom → keputusan trading**

Metode `symbol_info_tick()` menyediakan data pasar mentah, sementara semua logika untuk interpretasi dan validasinya tetap berada di sisi pengguna.
