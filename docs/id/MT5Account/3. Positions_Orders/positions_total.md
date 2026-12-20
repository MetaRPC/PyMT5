# Dapatkan Jumlah Total Posisi Terbuka

> **Permintaan:** jumlah total posisi yang sedang terbuka pada akun trading.

**Informasi API:**

* **API tingkat rendah:** `MT5Account.positions_total(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.TradeFunctions`
* **Definisi Proto:** `PositionsTotal` (didefinisikan di `mt5-term-api-trade-functions.proto`)
* **Enum dalam method ini:** 0 enum (hanya jumlah sederhana)

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **Method:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Client tingkat rendah (dihasilkan):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Intisari saja

* **Apa itu.** Dapatkan jumlah total posisi terbuka tanpa mengambil data posisi rinci.
* **Mengapa Anda membutuhkannya.** Pemeriksaan cepat untuk posisi terbuka. Berguna untuk manajemen risiko dan logika trading.
* **Kapan digunakan.** Gunakan ini ketika Anda hanya butuh jumlah. Gunakan `opened_orders()` untuk detail posisi lengkap.

---

## 🎯 Tujuan

Gunakan untuk mendapatkan jumlah sederhana posisi terbuka:

* Periksa apakah ada posisi terbuka
* Pantau jumlah posisi sebelum menempatkan trade baru
* Terapkan batas posisi (maksimum posisi bersamaan)
* Pemeriksaan status cepat tanpa memuat data posisi lengkap
* Efisien - transfer data minimal

---

## 📚 Tutorial

Untuk penjelasan rinci baris demi baris dengan contoh, lihat:
**-> [positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Method Signature

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Pesan permintaan:**

```protobuf
message Empty {
  // No parameters needed
}
```

**Pesan balasan:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 Input

| Parameter     | Type                    | Deskripsi                                               |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opsional)   | Deadline untuk pemanggilan gRPC (datetime UTC)         |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi                   |

**Tidak ada parameter tambahan** - method ini mengembalikan hanya jumlah total.

**Opsi deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. Dengan deadline (disarankan)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Dengan cancellation event
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Tanpa deadline (menggunakan timeout default jika dikonfigurasi)
result = await account.positions_total()
```

---

## ⬆️ Output - `PositionsTotalData`

| Field             | Type    | Python Type | Deskripsi                                        |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Jumlah total posisi yang sedang terbuka          |

**Nilai kembalian:** Method mengembalikan objek `PositionsTotalData` dengan field `total_positions` dapat diakses sebagai atribut.

**Akses jumlahnya:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Posisi terbuka: {count}")
```

---

## 🧩 Catatan & Tips

* **Reconnection otomatis:** Semua method `MT5Account` memiliki perlindungan bawaan terhadap error gRPC sementara dengan reconnection otomatis melalui `execute_with_reconnect`.
* **Timeout default:** Jika `deadline` adalah `None`, method akan menunggu tanpa batas (atau sampai timeout server).
* **Ringan:** Method ini hanya mengembalikan jumlah - gunakan `opened_orders()` untuk mendapatkan detail posisi lengkap.
* **Koneksi diperlukan:** Anda harus memanggil `connect_by_host_port()` atau `connect_by_server_name()` sebelum menggunakan method ini.
* **Jumlah real-time:** Jumlah tersebut mencerminkan keadaan saat ini pada waktu pemanggilan.
* **Thread safety:** Semua method async aman dipanggil secara bersamaan dari beberapa task asyncio.
* **Penanganan UUID:** UUID instans terminal dibuat otomatis oleh server jika tidak disediakan. Untuk kontrol eksplisit (mis., dalam skenario streaming), berikan `id_=uuid4()` ke konstruktor.

---

## 🔗 Contoh penggunaan

### 1) Dapatkan total posisi terbuka

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Buat instans akun
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Hubungkan dahulu
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Setel deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Dapatkan total posisi
        data = await account.positions_total(deadline=deadline)

        print(f"Total posisi terbuka: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Periksa apakah ada posisi terbuka

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Periksa apakah ada posisi terbuka.

    Mengembalikan:
        True jika ada posisi terbuka
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} posisi terbuka")
    else:
        print("[OK] Tidak ada posisi terbuka")

    return has_positions

# Penggunaan:
if await has_open_positions(account):
    print("Akun memiliki posisi aktif")
else:
    print("Akun flat")
```

### 3) Pemeriksa batas posisi

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Periksa apakah jumlah posisi saat ini di bawah batas.

    Argumen:
        account: Instans MT5Account
        max_positions: Maksimum posisi terbuka yang diizinkan

    Mengembalikan:
        True jika dapat membuka lebih banyak posisi
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Batas posisi tercapai: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Dapat membuka {remaining} posisi lagi")
    return True

# Penggunaan:
if await check_position_limit(account, max_positions=5):
    # Tempatkan order baru
    pass
else:
    print("Tidak dapat membuka posisi baru - batas tercapai")
```

### 4) Pantau jumlah posisi

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Pantau jumlah posisi setiap N detik.

    Argumen:
        account: Instans MT5Account
        interval: Interval pembaruan dalam detik
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Posisi dibuka: {count} total")
                else:
                    print(f"[-] Posisi ditutup: {count} total")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Posisi: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Penggunaan:
# await monitor_positions(account, interval=5.0)  # Perbarui setiap 5 detik
```

### 5) Validasi pra-trade

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Validasi akun dapat menerima posisi baru.

    Argumen:
        account: Instans MT5Account
        max_positions: Maksimum posisi bersamaan yang diizinkan

    Mengembalikan:
        True jika trading diizinkan
    """
    # Dapatkan jumlah posisi
    data = await account.positions_total()
    count = data.total_positions

    # Periksa batas posisi
    if count >= max_positions:
        print(f"[ERROR] Batas posisi terlampaui: {count}/{max_positions}")
        return False

    print(f"[OK] Posisi saat ini: {count}/{max_positions}")
    return True

# Penggunaan:
if await validate_can_trade(account, max_positions=10):
    # Tempatkan order
    pass
else:
    print("Trading diblokir - terlalu banyak posisi")
```

### 6) Tunggu posisi tertutup

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Tunggu sampai semua posisi tertutup.

    Argumen:
        account: Instans MT5Account
        timeout_seconds: Waktu maksimum untuk menunggu
        check_interval: Seberapa sering memeriksa

    Memunculkan:
        TimeoutError: Jika posisi tidak tertutup dalam timeout
    """
    import time
    start_time = time.time()

    print("Menunggu semua posisi ditutup...")

    while True:
        # Periksa timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} posisi masih terbuka setelah {timeout_seconds}s"
            )

        # Dapatkan jumlah posisi
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Semua posisi ditutup")
            return

        print(f"[INFO] Menunggu... {count} posisi masih terbuka")
        await asyncio.sleep(check_interval)

# Penggunaan:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Sistem peringatan jumlah posisi

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Beri peringatan ketika jumlah posisi mencapai ambang batas.

    Argumen:
        account: Instans MT5Account
        warning_threshold: Peringatan pada jumlah ini
        critical_threshold: Kritis pada jumlah ini
        interval: Interval pemeriksaan dalam detik
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} posisi - pada batas!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} posisi - mendekati batas")
            else:
                print(f"[OK] {count} posisi")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Penggunaan:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Bandingkan jumlah posisi dengan target

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Bandingkan posisi saat ini dengan target.

    Argumen:
        account: Instans MT5Account
        target_positions: Jumlah posisi target

    Mengembalikan:
        Dictionary dengan data perbandingan
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Tepat pada target: {current} posisi")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} di atas target ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} di bawah target ({current}/{target_positions})")

    return result

# Penggunaan:
result = await compare_with_target(account, target_positions=5)
print(f"Status: {result['status']}")
```

---

## Pola umum

### Pemeriksaan posisi cepat

```python
async def is_flat(account: MT5Account) -> bool:
    """Periksa apakah akun tidak memiliki posisi terbuka"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Penjaga batas posisi

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Periksa apakah dapat membuka posisi lain"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Pemeriksaan risiko sebelum trading

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Pemeriksaan risiko komprehensif sebelum trading"""
    data = await account.positions_total()

    # Tidak lebih dari 10 posisi bersamaan
    if data.total_positions >= 10:
        print("[ERROR] Terlalu banyak posisi terbuka")
        return False

    print(f"[OK] Pemeriksaan risiko lulus ({data.total_positions} posisi)")
    return True
```

---

## 📚 Lihat juga

* [opened_orders](./opened_orders.md) - Dapatkan detail lengkap semua order dan posisi terbuka
* [opened_orders_tickets](./opened_orders_tickets.md) - Dapatkan hanya ticket ID (lebih ringan daripada opened_orders)
* [positions_history](./positions_history.md) - Dapatkan posisi tertutup historis
