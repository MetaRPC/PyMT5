## symbol_select — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah tak segerak peringkat rendah `symbol_select()` untuk **mengurus kandungan Market Watch** — menambah dan mengalih keluar simbol.

Contoh ini melaksanakan tugas praktikal: membersihkan Market Watch daripada semua simbol kecuali senarai yang telah ditetapkan.

---

## Tandatangan Kaedah

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* Kaedah ini tak segerak dan dipanggil dengan `await`
* `symbol` — nama simbol dagangan
* `select=True` menambah simbol ke Market Watch
* `select=False` mengalih keluar simbol daripada Market Watch
* Kaedah ini mengembalikan hasil operasi

---

## 🧩 Contoh Kod — Pembersihan Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Dialih keluar: {symbol}")

    print(f"Dialih keluar {len(removed)} simbol daripada Market Watch")
    return removed
```

Contoh ini menunjukkan penggunaan praktikal `symbol_select()` untuk mengurus senarai simbol yang dipaparkan.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Mendapatkan Kiraan Simbol Terpilih

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

Pada langkah ini:

* bilangan simbol dalam Market Watch diminta
* nilai ini digunakan sebagai sempadan pengulangan

---

### 2️⃣ Mengulang Melalui Simbol mengikut Indeks

```python
for i in range(total):
```

Kod mengulang secara berurutan melalui semua simbol yang kini ditambah ke Market Watch.

---

### 3️⃣ Mendapatkan Nama Simbol

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

Pada langkah ini:

* nama simbol diperoleh mengikut indeks
* nama digunakan untuk membuat keputusan tentang pengalihan keluar

---

### 4️⃣ Mengalih Keluar Simbol daripada Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Jika simbol tiada dalam senarai `keep_symbols`:

* `symbol_select()` dipanggil dengan `select=False`
* satu arahan dihantar ke terminal untuk mengalih keluar simbol daripada Market Watch

---

### 5️⃣ Menyemak Hasil Operasi

```python
if data.success:
```

Kaedah mengembalikan objek dengan bendera `success`:

* `True` — operasi selesai dengan jayanya
* `False` — operasi tidak selesai

Kod pengguna memutuskan cara mentafsir hasil.

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`symbol_select()`**:

* menambah atau mengalih keluar simbol daripada Market Watch
* melakukan satu operasi tertentu
* mengembalikan hasil operasi

**`cleanup_market_watch()`**:

* menentukan simbol yang mana untuk dikekalkan
* mengurus pengulangan senarai
* membuat keputusan tentang pengalihan keluar
* mengagregat hasil

---

## Ringkasan

Contoh ini menggambarkan corak pengurusan keadaan melalui API peringkat rendah:

> **dapatkan keadaan semasa → buat keputusan → ubah keadaan → semak hasil**

Kaedah `symbol_select()` melakukan operasi atom menambah atau mengalih keluar simbol, manakala semua logik pengurusan Market Watch dilaksanakan di sisi kod pengguna.
