# MT5Account - Posisi & Order - Ikhtisar

> Kelola posisi terbuka, order tertunda, dan data trading historis. Kueri nilai tick dan analisis performa trading.

## 📁 Apa yang ada di sini

* **[positions_total](./positions_total.md)** - **hanya jumlah** posisi terbuka (pemeriksaan ringan).
* **[opened_orders](./opened_orders.md)** - **detail lengkap** dari semua order tertunda dan posisi terbuka.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **hanya ID ticket** dari order/posisi yang terbuka (lebih ringan daripada detail lengkap).
* **[order_history](./order_history.md)** - **order dan Deal historis** dalam rentang waktu dengan paginasi.
* **[positions_history](./positions_history.md)** - **posisi tertutup historis** difilter berdasarkan waktu buka.
* **[tick_value_with_size](./tick_value_with_size.md)** - **nilai tick dan ukuran kontrak** untuk beberapa simbol (untuk perhitungan P/L).

---

## 📚 Tutorial langkah demi langkah

Ingin penjelasan rinci dengan uraian kode baris demi baris? Lihat panduan ini:

* **[positions_total - Cara kerjanya](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - Cara kerjanya](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - Cara kerjanya](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - Cara kerjanya](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - Cara kerjanya](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - Cara kerjanya](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Bahasa sederhana

* **positions_total** - **jumlah** cepat berapa banyak posisi yang terbuka (tanpa detail).
* **opened_orders** - dapatkan **snapshot lengkap** dari semua order tertunda dan posisi terbuka.
* **opened_orders_tickets** - dapatkan **hanya ID ticket** (lebih efisien daripada detail lengkap).
* **order_history** - dapatkan **order/Deal masa lalu** dalam rentang tanggal.
* **positions_history** - dapatkan **posisi tertutup** dengan data keuntungan/kerugian.
* **tick_value_with_size** - dapatkan **nilai tick** untuk menghitung keuntungan per pip.

> Aturan praktis: butuh **hanya jumlah** - `positions_total()`; butuh **ID ticket** - `opened_orders_tickets()`; butuh **detail lengkap** - `opened_orders()`; butuh **riwayat** - `order_history()` atau `positions_history()`.

---

## Pilihan cepat

| If you need                                          | Use                       | Returns                    | Key inputs                          |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Jumlah posisi terbuka                                | `positions_total`         | PositionsTotalData (jumlah) | *(tidak ada)*                       |
| Detail lengkap order/posisi terbuka                  | `opened_orders`           | OpenedOrdersData (daftar)  | Mode urutan (opsional)              |
| Hanya ID ticket item yang terbuka                    | `opened_orders_tickets`   | Daftar ID ticket           | *(tidak ada)*                       |
| Order historis dalam rentang waktu                   | `order_history`           | OrdersHistoryData          | from_dt, to_dt, mode urutan, page   |
| Posisi tertutup historis                             | `positions_history`       | PositionsHistoryData       | sort_type, rentang waktu buka, page |
| Nilai tick dan ukuran kontrak                        | `tick_value_with_size`    | TickValueWithSizeData      | Daftar nama simbol                  |

---

## ℹ️ Rujukan silang & jebakan

* **positions_total** - cara tercepat untuk memeriksa apakah ada posisi (hanya jumlah, tanpa detail).
* **opened_orders vs opened_orders_tickets** - gunakan versi tickets untuk payload lebih ringan saat Anda hanya butuh ID.
* **order_history vs positions_history** - order_history mengambil order/Deal; positions_history mengambil posisi tertutup.
* **Paginasi** - order_history dan positions_history mendukung paginasi untuk dataset besar (gunakan parameter page dan size).
* **Filter waktu** - order_history menggunakan waktu tutup; positions_history menggunakan waktu buka.
* **Nilai tick** - dibutuhkan untuk menghitung P/L per pip/tick; kalikan dengan pergerakan pip dan ukuran lot.
* **Ukuran kontrak** - biasanya 100,000 untuk pasangan forex mayor, 100 untuk logam (bervariasi menurut simbol).

---

## 🟢 Potongan kode minimal

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Dapatkan jumlah posisi terbuka
data = await account.positions_total()
print(f"Posisi terbuka: {data.total_positions}")
```

```python
# Dapatkan semua order dan posisi terbuka
data = await account.opened_orders()

print(f"Order tertunda: {len(data.opened_orders)}")
print(f"Posisi terbuka: {len(data.position_infos)}")

# Tampilkan posisi
for pos in data.position_infos:
    print(f"Posisi #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Dapatkan hanya ID ticket (ringan)
data = await account.opened_orders_tickets()

print(f"Tiket order: {data.opened_orders_tickets}")
print(f"Tiket posisi: {data.opened_position_tickets}")
```

```python
# Dapatkan riwayat order 7 hari terakhir
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Total order: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Deal: ${item.history_deal.profit:.2f}")
```

```python
# Dapatkan posisi tertutup dari 30 hari terakhir
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Posisi tertutup: {len(data.history_positions)}")
print(f"Total keuntungan: ${total_profit:+.2f}")
```

```python
# Dapatkan nilai tick untuk simbol
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Tick Value=${info.TradeTickValue:.2f}, "
          f"Contract Size={info.TradeContractSize:.0f}")
```

```python
# Periksa apakah bisa membuka posisi baru (batas posisi)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Batas posisi tercapai!")
else:
    print(f"[OK] Bisa membuka {max_positions - data.total_positions} posisi lagi")
```

```python
# Hitung total P/L mengambang
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Total P/L mengambang: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Akun dalam drawdown")
```

```python
# Pantau posisi baru
async def monitor_positions(interval: float = 5.0):
    """Pantau perubahan posisi"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Posisi baru: #{ticket}")
        for ticket in closed:
            print(f"[-] Posisi tertutup: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Analisis performa trading
async def analyze_performance(days: int = 30):
    """Analisis performa trading untuk N hari terakhir"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses

    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)

    print(f"\nPerforma ({days} hari terakhir):")
    print(f"  Total trade: {total}")
    print(f"  Menang: {wins} ({win_rate:.1f}%)")
    print(f"  Kalah: {losses}")
    print(f"  Keuntungan bersih: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Hitung keuntungan per pip untuk penentuan ukuran posisi
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Hitung ukuran posisi berdasarkan risiko"""
    # Dapatkan nilai tick
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Simbol {symbol} tidak ditemukan")

    info = data.symbol_tick_size_infos[0]

    # Asumsikan 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 tick per pip

    # Hitung ukuran lot
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Ukuran posisi untuk {symbol}:")
    print(f"  Risiko: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Ukuran lot: {lots:.2f}")

    return lots

# Penggunaan:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Lihat juga

* **Informasi Akun:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - dapatkan saldo akun, Equity, leverage
* **Informasi Simbol:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - dapatkan harga dan parameter simbol
* **Operasi Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - tempatkan dan kelola trade
