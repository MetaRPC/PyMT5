# Projek Pertama Anda dalam 10 Minit (Python)

> **Permulaan Pantas Amali** - Bina skrip PyMT5 kecil yang lengkap: sambung, baca sebut harga, berdagang dengan penentuan saiz risiko, dan lapor.

---

## Langkah 0: Dapatkan Kunci API Anda

Untuk menyambung ke titik akhir MetaRPC (`mt5.mrpc.pro:443`), dapatkan kunci API anda:

1. Daftar secara percuma di [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Jana token API anda dalam papan pemuka anda di [https://mrpc.pro/my](https://mrpc.pro/my).
3. Simpan token itu — bekalkannya melalui pemboleh ubah persekitaran `MRPC_API_KEY` (atau hantar nilai literal `TRIAL` untuk tinjauan pertama tanpa kunci).

Tetapkan pemboleh ubah dalam shell anda sebelum menjalankan skrip:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Anda juga memerlukan akaun **demo** MT5 (login / kata laluan / pelayan, cth. `MetaQuotes-Demo`) — lihat [MT5 untuk Pemula](MT5_For_Beginners.md) untuk mencipta satu.

---

## Langkah 1: Sediakan Projek Anda

SDK tiga lapisan (`MT5Account` → `MT5Service` → `MT5Sugar`) dihantar bersama repositori, jadi klonkannya dan pasang klien peringkat rendah:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Cipta `main.py` dalam root repo. Setiap panggilan adalah tak segerak, jadi keseluruhan skrip berjalan di dalam `asyncio.run(...)`.

---

## Langkah 2: Sambung

PyMT5 disusun dalam **tiga lapisan** yang boleh anda gabungkan secara bebas — `MT5Account` peringkat rendah (gRPC mentah), `MT5Service` peringkat pertengahan (objek bertaip), dan `MT5Sugar` peringkat tinggi (pembantu satu baris). Projek ini memacu lapisan **Sugar** yang mesra, yang membalut dua yang lain:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Bina klien peringkat rendah (session id dijana dan dilampirkan secara automatik).
    account = MT5Account(
        user=591129415,                  # login MT5 anda
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # alamat gateway MetaRPC
    )

    # Balut ia dalam Service + Sugar, dengan simbol lalai untuk setiap pembantu.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Sambung mengikut nama broker/kluster (menggunakan kelayakan di atas).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("disambung?", sugar.is_connected())
```

> Lebih suka tidak mengekod rahsia secara tetap? Baca `user` / `password` daripada pemboleh ubah persekitaran, dan hantar kunci API anda melalui `MRPC_API_KEY` (atau `TRIAL` untuk ujian pantas tanpa kunci). Lihat [Bermula → Kunci API](GETTING_STARTED.md).

---

## Langkah 3: Lihat Pasaran

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` mengembalikan `PriceInfo` dengan `.bid`, `.ask`, `.spread` (ask − bid, dalam unit harga) dan `.time`.

---

## Langkah 4: Berdagang dengan Penentuan Saiz Risiko

Biarkan SDK menentukan saiz posisi untuk anda — risiko 1% daripada baki atas stop 20-pip, dengan sasaran 40-pip:

```python
    # Tentukan saiz dagangan: risiko 1% daripada baki atas stop 20-pip.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Semakan pra-penerbangan sebelum menghantar apa-apa ke broker.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Tidak boleh berdagang: {reason}")

    # Market BUY dengan SL/TP dinyatakan dalam pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"dibuka #{ticket} dengan {lots} lots")
```

`can_open_position()` mengembalikan tuple `(can_open, reason)`; `buy_market_with_pips()` mengembalikan **ticket posisi**.

---

## Langkah 5: Urus & Lapor

```python
    print("posisi terbuka:", await sugar.count_open_positions())
    print("P/L terapung:", await sugar.get_total_profit())

    # Kemaskan untuk demo — tutup segala yang kita buka.
    await sugar.close_all_positions()

    # Ringkasan harian, terus daripada sejarah posisi.
    stats = await sugar.get_daily_stats()
    print(f"hari ini: {stats.deals_count} dagangan, bersih {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` mengembalikan berapa banyak posisi yang ditutupnya; `get_daily_stats()` mengembalikan `DailyStats` dengan `.deals_count`, `.profit`, `.volume`, `.commission` dan `.swap`.

---

## Langkah 6: Jalankannya

```bash
python main.py
```

Anda sepatutnya melihat bendera sambungan, sebut harga langsung, ticket yang dibuka, dan ringkasan harian, cth.:

```
disambung? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
dibuka #123456789 dengan 0.5 lots
posisi terbuka: 1
P/L terapung: -0.17
hari ini: 1 dagangan, bersih -0.02
```

---

## 🚀 Ke Mana Seterusnya

Tahniah! Anda membina gelung lengkap sambung → sebut harga → berdagang → lapor. Seterusnya:

- Striming harga langsung → **[Penstriman gRPC](GRPC_STREAM_MANAGEMENT.md)**.
- Gelung strategi → **[Gambaran Keseluruhan Strategies](../Strategies/Strategies.Master.Overview.md)**.
- Setiap pembantu → **[API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 kaedah + 7 properties).
- API terminal penuh → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 kaedah).
