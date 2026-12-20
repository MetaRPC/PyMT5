## tick_value_with_size — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode asynchronous tingkat rendah `tick_value_with_size()` untuk mendapatkan **tick value dan tick size dari sebuah instrumen** dan menggunakan data ini untuk **menghitung jarak Stop Loss yang dapat diterima** untuk kerugian maksimum tertentu.

Metode ini digunakan sebagai sumber parameter pasar instrumen, sementara semua perhitungan risiko dilakukan di sisi kode pengguna.

---

## Method Signature

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* metode ini bersifat asynchronous dan dipanggil dengan `await`
* menerima daftar simbol (meskipun hanya satu yang diperlukan)
* mengembalikan parameter tick value dan tick size
* tidak melakukan perhitungan risiko atau SL apa pun

---

## 🧩 Contoh Kode — Menghitung Jarak Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Menghitung jarak SL maksimum untuk kerugian maksimum yang diberikan"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Simbol {symbol} tidak ditemukan")

    info = data.symbol_tick_size_infos[0]

    # Menghitung pips yang diizinkan
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nPerhitungan Stop Loss untuk {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Kerugian Maks: ${max_loss:.2f}")
    print(f"  Keuntungan per pip: ${profit_per_pip:.2f}")
    print(f"  Jarak SL maks: {max_pips:.1f} pips")

    return max_pips
```

Contoh ini mendemonstrasikan perhitungan parameter Stop Loss lengkap di tingkat pengguna berdasarkan data pasar.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Mendapatkan Parameter Tick Instrumen

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

Pada langkah ini:

* satu permintaan asynchronous dilakukan
* server mengembalikan parameter instrumen
* data tiba sebagai daftar `symbol_tick_size_infos`

Metode tidak mengetahui bagaimana nilai-nilai ini akan digunakan.

---

### 2️⃣ Memeriksa Ketersediaan Data Simbol

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Simbol {symbol} tidak ditemukan")
```

Ini adalah perlindungan di tingkat pengguna:

* memeriksa apakah server mengembalikan data
* menghentikan perhitungan jika data tidak ada

---

### 3️⃣ Mengekstrak Data Simbol

```python
info = data.symbol_tick_size_infos[0]
```

Setiap elemen berisi:

* `TradeTickValue` — nilai satu tick
* tick size dan parameter kontrak

Pengguna memilih field mana yang akan digunakan.

---

### 4️⃣ Menghitung Nilai Pip

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

Logika bisnis dimulai di sini:

* tick value diskalakan
* volume posisi dalam lots diperhitungkan
* sebuah asumsi tentang ukuran pip digunakan

API tidak melakukan perhitungan ini.

---

### 5️⃣ Menghitung Jarak Stop Loss yang Dapat Diterima

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

Pada langkah ini:

* kerugian maksimum yang dapat diterima dikonversi menjadi pips
* perlindungan terhadap pembagian dengan nol ditambahkan

Ini sepenuhnya keputusan di tingkat pengguna.

---

### 6️⃣ Output dan Pengembalian Hasil

```python
return max_pips
```

Fungsi mengembalikan nilai yang sudah diinterpretasikan, siap digunakan dalam keputusan trading.

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`tick_value_with_size()`**:

* mengembalikan parameter tick value dan size
* tidak mengetahui volume posisi
* tidak mengetahui risiko yang dapat diterima
* tidak menghitung Stop Loss

**Kode pengguna**:

* menetapkan volume dan risiko
* melakukan semua perhitungan
* membuat keputusan trading

---

## Ringkasan

Contoh ini mengilustrasikan pola risiko dasar:

> **dapatkan parameter pasar → hitung risiko → tentukan level trading**

Metode `tick_value_with_size()` menyediakan data sumber, sementara semua logika manajemen risiko diimplementasikan di sisi pengguna.
