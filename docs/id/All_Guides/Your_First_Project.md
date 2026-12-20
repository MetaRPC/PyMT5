# Proyek Pertama Anda dalam 10 Menit (Python)

> **Memulai Cepat Langsung Praktik** - Bangun skrip PyMT5 kecil yang lengkap: connect, baca kuotasi, trade dengan risk sizing, dan laporkan.

---

## Langkah 0: Dapatkan API Key Anda

Untuk terhubung ke endpoint MetaRPC (`mt5.mrpc.pro:443`), dapatkan API key Anda:

1. Daftar gratis di [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Hasilkan token API Anda di dashboard Anda di [https://mrpc.pro/my](https://mrpc.pro/my).
3. Simpan token di dekat Anda — berikan melalui variabel lingkungan `MRPC_API_KEY` (atau berikan nilai literal `TRIAL` untuk melihat-lihat tanpa key terlebih dulu).

Atur variabel di shell Anda sebelum menjalankan skrip:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Anda juga memerlukan akun **demo** MT5 (login / password / server, mis. `MetaQuotes-Demo`) — lihat [MT5 untuk Pemula](MT5_For_Beginners.md) untuk membuatnya.

---

## Langkah 1: Siapkan Proyek Anda

SDK tiga lapisan (`MT5Account` → `MT5Service` → `MT5Sugar`) dikirim bersama repository, jadi clone dan instal klien tingkat rendah:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Buat `main.py` di root repo. Setiap panggilan bersifat asinkron, jadi seluruh skrip berjalan di dalam `asyncio.run(...)`.

---

## Langkah 2: Connect

PyMT5 disusun dalam **tiga lapisan** yang dapat Anda campur secara bebas — `MT5Account` tingkat rendah (gRPC mentah), `MT5Service` tingkat menengah (objek bertipe), dan `MT5Sugar` tingkat tinggi (helper satu baris). Proyek ini menggerakkan lapisan **Sugar** yang ramah, yang membungkus dua lainnya:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Bangun klien tingkat rendah (session id dihasilkan dan dilampirkan otomatis).
    account = MT5Account(
        user=591129415,                  # login MT5 Anda
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # alamat gateway MetaRPC
    )

    # Bungkus dalam Service + Sugar, dengan simbol default untuk setiap helper.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Connect berdasarkan nama broker/cluster (menggunakan kredensial di atas).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("terhubung?", sugar.is_connected())
```

> Lebih suka tidak menuliskan rahasia secara hard-code? Baca `user` / `password` dari variabel lingkungan, dan berikan API key Anda melalui `MRPC_API_KEY` (atau `TRIAL` untuk uji cepat tanpa key). Lihat [Memulai → API Key](GETTING_STARTED.md).

---

## Langkah 3: Lihat Pasar

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` mengembalikan sebuah `PriceInfo` dengan `.bid`, `.ask`, `.spread` (ask − bid, dalam satuan harga) dan `.time`.

---

## Langkah 4: Trade dengan Risk Sizing

Biarkan SDK menentukan ukuran posisi untuk Anda — risiko 1% dari saldo atas stop 20-pip, dengan target 40-pip:

```python
    # Tentukan ukuran trade: risiko 1% dari saldo atas stop 20-pip.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Pemeriksaan pra-kirim sebelum mengirim apa pun ke broker.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Tidak bisa trade: {reason}")

    # Market BUY dengan SL/TP dinyatakan dalam pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"dibuka #{ticket} dengan {lots} lots")
```

`can_open_position()` mengembalikan tuple `(can_open, reason)`; `buy_market_with_pips()` mengembalikan **ticket posisi**.

---

## Langkah 5: Kelola & Laporkan

```python
    print("posisi terbuka:", await sugar.count_open_positions())
    print("P/L mengambang:", await sugar.get_total_profit())

    # Rapikan untuk demo — tutup semua yang kita buka.
    await sugar.close_all_positions()

    # Ringkasan harian, langsung dari riwayat posisi.
    stats = await sugar.get_daily_stats()
    print(f"hari ini: {stats.deals_count} deals, bersih {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` mengembalikan berapa banyak posisi yang ditutupnya; `get_daily_stats()` mengembalikan sebuah `DailyStats` dengan `.deals_count`, `.profit`, `.volume`, `.commission` dan `.swap`.

---

## Langkah 6: Jalankan

```bash
python main.py
```

Anda akan melihat flag koneksi, kuotasi langsung, ticket yang dibuka, dan ringkasan harian, mis.:

```
terhubung? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
dibuka #123456789 dengan 0.5 lots
posisi terbuka: 1
P/L mengambang: -0.17
hari ini: 1 deals, bersih -0.02
```

---

## 🚀 Ke Mana Selanjutnya

Selamat! Anda telah membangun loop lengkap connect → kuotasi → trade → laporkan. Selanjutnya:

- Stream harga langsung → **[Streaming gRPC](GRPC_STREAM_MANAGEMENT.md)**.
- Loop strategi → **[Ikhtisar Strategies](../Strategies/Strategies.Master.Overview.md)**.
- Setiap helper → **[API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 metode + 7 properti).
- API terminal lengkap → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 metode).
