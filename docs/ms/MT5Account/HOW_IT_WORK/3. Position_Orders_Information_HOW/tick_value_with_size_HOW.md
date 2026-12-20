## tick_value_with_size — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah tak segerak peringkat rendah `tick_value_with_size()` untuk mendapatkan **nilai tick dan saiz tick bagi satu instrumen** dan menggunakan data ini untuk **mengira jarak Stop Loss yang boleh diterima** bagi kerugian maksimum tertentu.

Kaedah ini digunakan sebagai sumber parameter pasaran instrumen, manakala semua pengiraan risiko dilakukan di sisi kod pengguna.

---

## Tandatangan Kaedah

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* kaedah ini tak segerak dan dipanggil dengan `await`
* menerima senarai simbol (walaupun hanya satu diperlukan)
* mengembalikan parameter nilai tick dan saiz tick
* tidak melakukan sebarang pengiraan risiko atau SL

---

## 🧩 Contoh Kod — Mengira Jarak Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Kira jarak SL maksimum untuk kerugian maksimum tertentu"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Simbol {symbol} tidak dijumpai")

    info = data.symbol_tick_size_infos[0]

    # Kira pips yang dibenarkan
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nPengiraan Stop Loss untuk {symbol}:")
    print(f"  Volum: {lots} lots")
    print(f"  Kerugian Maks: ${max_loss:.2f}")
    print(f"  Keuntungan setiap pip: ${profit_per_pip:.2f}")
    print(f"  Jarak SL maks: {max_pips:.1f} pips")

    return max_pips
```

Contoh ini menunjukkan pengiraan parameter Stop Loss peringkat pengguna yang lengkap berdasarkan data pasaran.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Mendapatkan Parameter Tick Instrumen

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

Pada langkah ini:

* satu permintaan tak segerak dilakukan
* pelayan mengembalikan parameter instrumen
* data tiba sebagai senarai `symbol_tick_size_infos`

Kaedah tidak tahu bagaimana nilai ini akan digunakan.

---

### 2️⃣ Menyemak Ketersediaan Data Simbol

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Simbol {symbol} tidak dijumpai")
```

Ini ialah perlindungan peringkat pengguna:

* menyemak sama ada pelayan mengembalikan data
* menghentikan pengiraan jika data tiada

---

### 3️⃣ Mengekstrak Data Simbol

```python
info = data.symbol_tick_size_infos[0]
```

Setiap elemen mengandungi:

* `TradeTickValue` — nilai satu tick
* saiz tick dan parameter kontrak

Pengguna memilih medan yang mana untuk digunakan.

---

### 4️⃣ Mengira Nilai Pip

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

Logik perniagaan bermula di sini:

* nilai tick diskalakan
* volum posisi dalam lots diambil kira
* andaian tentang saiz pip digunakan

API tidak melakukan pengiraan ini.

---

### 5️⃣ Mengira Jarak Stop Loss yang Boleh Diterima

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

Pada langkah ini:

* kerugian maksimum yang boleh diterima ditukar kepada pips
* perlindungan terhadap pembahagian dengan sifar ditambah

Ini sepenuhnya keputusan peringkat pengguna.

---

### 6️⃣ Output dan Pemulangan Hasil

```python
return max_pips
```

Fungsi mengembalikan nilai yang sudah ditafsirkan, sedia untuk digunakan dalam keputusan dagangan.

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`tick_value_with_size()`**:

* mengembalikan parameter nilai tick dan saiz
* tidak tahu volum posisi
* tidak tahu risiko yang boleh diterima
* tidak mengira Stop Loss

**Kod pengguna**:

* menetapkan volum dan risiko
* melakukan semua pengiraan
* membuat keputusan dagangan

---

## Ringkasan

Contoh ini menggambarkan corak risiko asas:

> **dapatkan parameter pasaran → kira risiko → tentukan tahap dagangan**

Kaedah `tick_value_with_size()` menyediakan data sumber, manakala semua logik pengurusan risiko dilaksanakan di sisi pengguna.
