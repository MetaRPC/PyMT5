## symbol_info_tick — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah tak segerak peringkat rendah `symbol_info_tick()` untuk mendapatkan tick semasa bagi satu simbol dan melakukan **pengesahan tersuai data pasaran sebelum berdagang**.

Satu tick ialah maklumat pasaran terkini yang tersedia (Bid, Ask, masa, dsb.). Dengan sendirinya, ia tidak menjamin bahawa data sesuai untuk berdagang, jadi contoh ini terus menunjukkan cara data ini disahkan di sisi pengguna.

---

## Tandatangan Kaedah

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* Kaedah ini tak segerak dan dipanggil dengan `await`
* `symbol` — nama simbol dagangan
* Kaedah ini mengembalikan objek dengan tick terakhir yang diketahui
* Kaedah ini tidak melakukan semakan ketepatan data

---

## 🧩 Contoh Kod — Pengesahan tick sebelum berdagang

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Harga tidak sah: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread tidak sah: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick terlalu lama: {age} saat")
                return False

        print("Pengesahan tick lulus")
        return True

    except Exception as e:
        print(f"Ralat pengesahan: {e}")
        return False
```

Contoh ini menunjukkan semakan keselamatan biasa yang dilakukan **sebelum menghantar operasi dagangan**.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Mendapatkan Tick Terakhir

```python
tick = await account.symbol_info_tick(symbol)
```

Pada langkah ini:

* satu panggilan tak segerak dilakukan
* terminal mengembalikan tick terakhir yang diketahui bagi simbol
* objek `tick` mengandungi harga dan masa

Kaedah mengembalikan data "sebagaimana adanya", tanpa tafsiran.

---

### 2️⃣ Menyemak Harga Bid dan Ask

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Kehadiran harga yang sah disemak:

* nilai `<= 0` menunjukkan ketiadaan sebut harga yang sah
* data sedemikian tidak boleh digunakan untuk berdagang

---

### 3️⃣ Menyemak Spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Di sini, ketepatan logik harga disemak:

* Ask mesti lebih besar daripada Bid
* spread mesti positif

---

### 4️⃣ Menyemak Kesegaran Tick

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

Masa tick dibandingkan dengan masa semasa:

* `tick.time_utc` — cap masa Unix
* umur tick dikira dalam saat

---

```python
if age > 10:
```

Contoh menggunakan peraturan tersuai:

* tick yang lebih lama daripada 10 saat dianggap tidak sesuai untuk berdagang

Ini bukan peraturan API, tetapi keputusan kod aplikasi.

---

### 5️⃣ Pengesahan Berjaya

```python
print("Pengesahan tick lulus")
return True
```

Jika semua semakan lulus, tick dianggap sah.

---

### 6️⃣ Pengendalian Ralat

```python
except Exception:
    return False
```

Sebarang ralat semasa mendapatkan atau menyemak tick membawa kepada larangan berdagang.

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`symbol_info_tick()`**:

* mengembalikan tick terakhir
* tidak menyemak ketepatannya
* tidak menilai kesegaran data

**`validate_tick()`**:

* menyemak harga
* menyemak spread
* menyemak umur tick
* membuat keputusan sama ada dagangan dibenarkan

---

## Ringkasan

Contoh ini menggambarkan corak asas bekerja dengan API peringkat rendah:

> **data peringkat rendah → pengesahan tersuai → keputusan dagangan**

Kaedah `symbol_info_tick()` menyediakan data pasaran mentah, manakala semua logik untuk tafsiran dan pengesahannya kekal di sisi pengguna.
