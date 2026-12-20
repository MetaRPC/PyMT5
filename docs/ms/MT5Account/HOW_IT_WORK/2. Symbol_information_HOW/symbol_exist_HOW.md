## symbol_exist — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menyemak **sama ada simbol dagangan wujud dalam terminal** menggunakan kaedah tak segerak peringkat rendah `symbol_exist()`.

Kaedah ini digunakan untuk pengesahan data input asas: sebelum melanggan, sebelum berdagang, atau sebelum memuatkan parameter simbol.

Ia menjawab hanya satu soalan:

> *Adakah simbol dengan nama ini diketahui oleh terminal?*

---

## Tandatangan Kaedah

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* Kaedah ini tak segerak dan mesti dipanggil dengan `await`
* `symbol` — nama simbol sebagai string (contohnya, `"EURUSD"`)
* `deadline` dan `cancellation_event` mengawal masa pelaksanaan
* Kaedah ini mengembalikan objek dengan maklumat tentang kewujudan simbol

---

## 🧩 Contoh Kod — Menyemak Berbilang Simbol

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'wujud' if exists else 'tidak dijumpai'}")

    return results
```

Dalam contoh ini, `symbol_exist()` digunakan untuk menyemak senarai simbol secara berurutan.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Mengulang Melalui Senarai Simbol

```python
for symbol in symbols:
```

Fungsi mengulang melalui senarai string, di mana setiap string ialah nama simbol dagangan.

Semakan dilakukan **secara berurutan**, untuk setiap simbol secara berasingan.

---

### 2️⃣ Menyemak Kewujudan Simbol

```python
data = await account.symbol_exist(symbol=symbol)
```

Pada langkah ini, satu panggilan tak segerak dilaksanakan.

* Nama simbol dihantar ke kaedah
* Terminal menyemak sama ada simbol sedemikian diketahui
* Hasilnya dikembalikan sebagai objek balasan

Kaedah ini tidak membuang ralat jika simbol tidak dijumpai — maklumat ini dikembalikan dalam data balasan.

---

### 3️⃣ Mengekstrak Hasil Semakan

```python
results[symbol] = data.exists
```

Objek balasan mengandungi medan `exists`.

* `True` — simbol wujud
* `False` — simbol tidak dijumpai

Hanya fakta ini disimpan ke dalam kamus, tanpa maklumat simbol tambahan.

---

### 4️⃣ Memproses Hasil

```python
for symbol, exists in results.items():
```

Selepas semua semakan selesai, hasil diproses secara berasingan.

Ini membolehkan:

* Mula-mula mengumpulkan data
* Kemudian membuat keputusan atau memaparkan maklumat

---

### 5️⃣ Memaparkan Maklumat

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'wujud' if exists else 'tidak dijumpai'}")
```

Logik aplikasi biasa digunakan di sini:

* Status yang boleh dibaca manusia dibentuk
* Nama simbol dan hasil semakan dipaparkan

Kod ini tidak mempengaruhi semakan itu sendiri — ia hanya untuk kemudahan.

---

## Ringkasan

Dalam contoh ini, `symbol_exist()` digunakan sebagai cara mudah untuk mengesahkan ketepatan nama simbol.

Kaedah ini dipanggil untuk setiap simbol secara berasingan, mengembalikan maklumat tentang kewujudannya, dan semua logik pemprosesan hasil kekal di sisi kod pemanggil.
