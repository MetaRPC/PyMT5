# MT5Account - Posisi & Order - Gambaran Keseluruhan

> Urus posisi terbuka, pending order, dan data sejarah trading. Dapatkan nilai tick dan analisis prestasi trading.

## 📁 Apa yang ada di sini

* **[positions_total](./positions_total.md)** - **bilangan sahaja** posisi terbuka (semakan ringan).
* **[opened_orders](./opened_orders.md)** - **butiran penuh** semua pending order dan posisi terbuka.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **ID ticket sahaja** bagi order/posisi terbuka (lebih ringan daripada butiran penuh).
* **[order_history](./order_history.md)** - **order dan dagangan sejarah** dalam julat masa dengan penomboran halaman.
* **[positions_history](./positions_history.md)** - **posisi tertutup sejarah** ditapis mengikut masa buka.
* **[tick_value_with_size](./tick_value_with_size.md)** - **nilai tick dan saiz kontrak** untuk pelbagai simbol (untuk pengiraan P/L).

---

## 📚 Tutorial langkah demi langkah

Mahukan penjelasan terperinci dengan pecahan kod baris demi baris? Lihat panduan ini:

* **[positions_total - Cara ia berfungsi](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - Cara ia berfungsi](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - Cara ia berfungsi](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - Cara ia berfungsi](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - Cara ia berfungsi](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - Cara ia berfungsi](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Bahasa mudah

* **positions_total** - **bilangan** pantas berapa banyak posisi terbuka (tiada butiran).
* **opened_orders** - dapatkan **petikan lengkap** semua pending order dan posisi terbuka.
* **opened_orders_tickets** - dapatkan **ID ticket sahaja** (lebih cekap daripada butiran penuh).
* **order_history** - dapatkan **order/dagangan lepas** dalam julat tarikh.
* **positions_history** - dapatkan **posisi tertutup** dengan data keuntungan/kerugian.
* **tick_value_with_size** - dapatkan **nilai tick** untuk mengira keuntungan setiap pip.

> Petua umum: perlu **bilangan sahaja** - `positions_total()`; perlu **ID ticket** - `opened_orders_tickets()`; perlu **butiran penuh** - `opened_orders()`; perlu **sejarah** - `order_history()` atau `positions_history()`.

---

## Pilihan pantas

| Jika anda perlukan                                   | Guna                      | Mengembalikan              | Input utama                         |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Bilangan posisi terbuka                              | `positions_total`         | PositionsTotalData (bilangan) | *(tiada)*                        |
| Butiran penuh order/posisi terbuka                   | `opened_orders`           | OpenedOrdersData (senarai) | Mod isihan (pilihan)                |
| ID ticket sahaja bagi item terbuka                   | `opened_orders_tickets`   | Senarai ID ticket          | *(tiada)*                           |
| Order sejarah dalam julat masa                       | `order_history`           | OrdersHistoryData          | from_dt, to_dt, mod isihan, halaman |
| Posisi tertutup sejarah                              | `positions_history`       | PositionsHistoryData       | sort_type, julat masa buka, halaman |
| Nilai tick dan saiz kontrak                          | `tick_value_with_size`    | TickValueWithSizeData      | Senarai nama simbol                 |

---

## ℹ️ Rujukan silang & perkara penting

* **positions_total** - cara terpantas untuk menyemak sama ada wujud sebarang posisi (bilangan sahaja, tiada butiran).
* **opened_orders vs opened_orders_tickets** - guna versi tickets untuk muatan lebih ringan apabila anda hanya perlukan ID.
* **order_history vs positions_history** - order_history mendapatkan order/dagangan; positions_history mendapatkan posisi tertutup.
* **Penomboran halaman** - order_history dan positions_history menyokong penomboran halaman untuk set data besar (guna parameter page dan size).
* **Penapis masa** - order_history menggunakan masa tutup; positions_history menggunakan masa buka.
* **Nilai tick** - diperlukan untuk mengira P/L setiap pip/tick; darabkan dengan pergerakan pip dan saiz lot.
* **Saiz kontrak** - biasanya 100,000 untuk pasangan forex utama, 100 untuk logam (berbeza mengikut simbol).

---

## 🟢 Petikan minimum

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Dapatkan bilangan posisi terbuka
data = await account.positions_total()
print(f"Posisi terbuka: {data.total_positions}")
```

```python
# Dapatkan semua order dan posisi terbuka
data = await account.opened_orders()

print(f"Pending order: {len(data.opened_orders)}")
print(f"Posisi terbuka: {len(data.position_infos)}")

# Tunjukkan posisi
for pos in data.position_infos:
    print(f"Posisi #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Dapatkan ID ticket sahaja (ringan)
data = await account.opened_orders_tickets()

print(f"Ticket order: {data.opened_orders_tickets}")
print(f"Ticket posisi: {data.opened_position_tickets}")
```

```python
# Dapatkan sejarah order 7 hari terakhir
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Jumlah order: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Dagangan: ${item.history_deal.profit:.2f}")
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
print(f"Jumlah keuntungan: ${total_profit:+.2f}")
```

```python
# Dapatkan nilai tick untuk simbol
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Nilai tick=${info.TradeTickValue:.2f}, "
          f"Saiz kontrak={info.TradeContractSize:.0f}")
```

```python
# Semak sama ada boleh buka posisi baharu (had posisi)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Had posisi telah dicapai!")
else:
    print(f"[OK] Boleh buka {max_positions - data.total_positions} posisi lagi")
```

```python
# Kira jumlah P/L terapung
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Jumlah P/L terapung: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Akaun dalam drawdown")
```

```python
# Pantau posisi baharu
async def monitor_positions(interval: float = 5.0):
    """Pantau perubahan posisi"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Posisi baharu: #{ticket}")
        for ticket in closed:
            print(f"[-] Posisi ditutup: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Analisis prestasi trading
async def analyze_performance(days: int = 30):
    """Analisis prestasi trading untuk N hari terakhir"""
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

    print(f"\nPrestasi ({days} hari terakhir):")
    print(f"  Jumlah dagangan: {total}")
    print(f"  Menang: {wins} ({win_rate:.1f}%)")
    print(f"  Kalah: {losses}")
    print(f"  Keuntungan bersih: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Kira keuntungan setiap pip untuk penentuan saiz posisi
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Kira saiz posisi berdasarkan risiko"""
    # Dapatkan nilai tick
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Simbol {symbol} tidak dijumpai")

    info = data.symbol_tick_size_infos[0]

    # Mengandaikan 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 ticks setiap pip

    # Kira saiz lot
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Saiz posisi untuk {symbol}:")
    print(f"  Risiko: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Saiz lot: {lots:.2f}")

    return lots

# Penggunaan:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Lihat juga

* **Maklumat Akaun:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - dapatkan baki akaun, Equity, leveraj
* **Maklumat Simbol:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - dapatkan harga dan parameter simbol
* **Operasi Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - letak dan urus dagangan
