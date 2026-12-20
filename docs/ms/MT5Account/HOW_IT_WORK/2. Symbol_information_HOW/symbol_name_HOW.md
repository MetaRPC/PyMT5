## symbol_name — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara mendapatkan **nama simbol dagangan mengikut indeks** menggunakan kaedah tak segerak peringkat rendah `symbol_name()` dan cara membina senarai simbol dengan selamat berserta pengendalian ralat berdasarkannya.

Kaedah `symbol_name()` itu sendiri sangat mudah — ia mengembalikan nama simbol mengikut indeks yang diberikan. Namun, dalam amalan, ia hampir selalu digunakan **secara berpasangan dengan `symbols_total()`** dan di dalam satu gelung.

---

## Tandatangan Kaedah

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* Kaedah ini tak segerak dan dipanggil dengan `await`
* `index` — indeks simbol (penomboran bermula dari `0`)
* `selected` menentukan dari mana senarai simbol diambil:

  * `True` — hanya simbol daripada Market Watch
  * `False` — semua simbol yang tersedia
* Kaedah ini mengembalikan objek dengan nama simbol

---

## 🧩 Contoh Kod — Mendapatkan senarai simbol dengan selamat

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Ralat mendapatkan simbol pada indeks {i}: {e}")
                continue

        print(f"Berjaya mendapatkan {len(symbols)} daripada {total} simbol")

    except Exception as e:
        print(f"Ralat mendapatkan kiraan simbol: {e}")

    return symbols
```

Contoh ini menunjukkan cara yang tahan ralat untuk mengulang melalui senarai simbol.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Mendapatkan Kiraan Simbol

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

Pada langkah ini:

* satu panggilan peringkat rendah yang berasingan dilakukan
* pelayan mengembalikan jumlah bilangan simbol
* nilai ini digunakan sebagai sempadan gelung

Tanpa langkah ini, mustahil untuk menggunakan `symbol_name()` dengan betul.

---

### 2️⃣ Mengulang Melalui Indeks

```python
for i in range(total):
```

Kod mengulang melalui semua indeks yang mungkin:

* setiap indeks sepadan dengan satu simbol
* susunan ditentukan oleh pelayan

Indeks bukan pengecam yang stabil bagi simbol.

---

### 3️⃣ Mendapatkan Nama Simbol mengikut Indeks

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

Pada langkah ini:

* satu panggilan tak segerak dilakukan
* pelayan mengembalikan nama simbol bagi indeks yang diberikan
* nama tersedia dalam medan `symbol_data.name`

Kaedah ini tidak mengembalikan sebarang maklumat tambahan tentang simbol.

---

### 4️⃣ Pengendalian Ralat Setempat

```python
except Exception as e:
    print(f"Ralat mendapatkan simbol pada indeks {i}: {e}")
    continue
```

Di sini, logik perlindungan penting dilaksanakan:

* ralat mendapatkan satu simbol tidak mengganggu keseluruhan proses
* indeks bermasalah hanya dilangkau
* gelung diteruskan

Ini amat penting apabila bekerja dengan senarai simbol yang besar.

---

### 5️⃣ Mengendalikan Ralat Kiraan Simbol

```python
except Exception as e:
    print(f"Ralat mendapatkan kiraan simbol: {e}")
```

Jika jumlah bilangan simbol tidak dapat didapatkan:

* pengulangan lanjut adalah mustahil
* fungsi mengembalikan senarai kosong

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`symbol_name()`**:

* mengembalikan nama simbol mengikut indeks
* tidak tahu jumlah bilangan simbol
* tidak mengurus pengulangan senarai
* tidak mengendalikan ralat pengulangan

**`get_symbols_safe()`**:

* mendapatkan bilangan simbol
* mengurus gelung
* mengendalikan ralat
* membentuk senarai akhir

---

## Ringkasan

Contoh ini menggambarkan corak standard bekerja dengan kaedah peringkat rendah berasaskan indeks:

> **dapatkan saiz → ulang → kendalikan ralat → kumpulkan hasil**

Kaedah `symbol_name()` menyediakan akses data minimum, manakala semua logik pengulangan dan ketahanan dilaksanakan di sisi kod pengguna.
