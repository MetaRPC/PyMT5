## symbol_info_session_trade — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menentukan **sama ada dagangan dibenarkan bagi satu simbol pada masa semasa** menggunakan kaedah tak segerak peringkat rendah `symbol_info_session_trade()`.

Tidak seperti sesi sebut harga, sesi dagangan menjawab soalan yang berbeza:

> *Bolehkah anda **membuka dan menutup dagangan** bagi simbol ini sekarang?*

Ini ialah semakan keselamatan biasa yang digunakan sebelum menghantar order.

---

## Tandatangan Kaedah

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* Kaedah ini tak segerak dan dipanggil dengan `await`
* `symbol` — nama simbol dagangan
* `day_of_week` — hari dalam seminggu yang mana sesi dagangan akan disemak
* `session_index` — indeks sesi dagangan dalam hari (dinomborkan dari `0`)
* Kaedah ini mengembalikan objek dengan masa mula dan tamat sesi dagangan

---

## 🧩 Contoh Kod — Menyemak sama ada dagangan dibenarkan sekarang

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Ahad
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

Dalam contoh ini, kaedah digunakan untuk menyemak **satu sesi dagangan** pada masa semasa.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Menentukan Hari dalam Seminggu Semasa

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Di sini, data disediakan untuk panggilan API.

* `datetime.weekday()` mengembalikan nombor dari `0` (Isnin) hingga `6` (Ahad)
* Enum `DayOfWeek` dalam MT5 menggunakan:

  * `0` — Ahad
  * `1` — Isnin
  * …

Kod menukar nilai kepada format yang dijangkakan oleh kaedah `symbol_info_session_trade()`.

---

### 2️⃣ Meminta Sesi Dagangan

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

Pada langkah ini, satu panggilan tak segerak dilakukan.

Kaedah menjawab soalan:

> *Adakah terdapat sesi dagangan dengan indeks 0 bagi simbol ini pada hari ini?*

Jika sesi wujud:

* satu objek dengan masa mula dan tamat dagangan dikembalikan

Jika sesi tidak wujud:

* pelayan mengembalikan ralat
* kawalan beralih kepada blok `except`

---

### 3️⃣ Menukar Masa Semasa kepada Format API

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

Masa sesi dagangan dikembalikan sebagai **bilangan saat dari permulaan hari**.

Untuk membandingkan masa semasa dengan sempadan sesi dengan betul, ia ditukar kepada format yang sama.

---

### 4️⃣ Menyemak Padanan Selang Masa

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Ini ialah semakan utama dalam contoh.

* jika masa semasa berada dalam sesi dagangan
* dagangan dianggap dibenarkan

Jika masa semasa jatuh di luar selang — dagangan ditutup.

---

### 5️⃣ Mengendalikan Ketiadaan Sesi Dagangan

```python
except Exception:
    return False
```

Jika:

* sesi dagangan tidak wujud
* hari ialah hari bukan dagangan
* indeks sesi tiada

Fungsi mengembalikan `False`.

Ketiadaan sesi dagangan dianggap sebagai keadaan biasa.

---

## Ringkasan

Dalam contoh ini, `symbol_info_session_trade()` digunakan untuk menyemak sama ada dagangan dibenarkan bagi simbol pada masa semasa.

Kaedah ini mengembalikan sempadan masa bagi satu sesi dagangan, manakala semua logik untuk menentukan masa semasa, perbandingan, dan tafsiran hasil dilaksanakan di sisi kod pengguna.
