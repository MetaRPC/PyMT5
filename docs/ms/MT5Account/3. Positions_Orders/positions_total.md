# Dapatkan Jumlah Bilangan Posisi Terbuka

> **Permintaan:** jumlah bilangan posisi yang kini terbuka dalam akaun trading.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.positions_total(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.TradeFunctions`
* **Takrif Proto:** `PositionsTotal` (ditakrifkan dalam `mt5-term-api-trade-functions.proto`)
* **Enum dalam kaedah ini:** 0 enum (bilangan ringkas sahaja)

### RPC

* **Perkhidmatan:** `mt5_term_api.TradeFunctions`
* **Kaedah:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Klien peringkat rendah (dijana):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Yang penting sahaja

* **Apa itu.** Dapatkan jumlah bilangan posisi terbuka tanpa mengambil data posisi terperinci.
* **Mengapa anda memerlukannya.** Semakan pantas untuk posisi terbuka. Berguna untuk pengurusan risiko dan logik trading.
* **Bila hendak menggunakannya.** Gunakan ini apabila anda hanya perlukan bilangan. Gunakan `opened_orders()` untuk butiran posisi penuh.

---

## 🎯 Tujuan

Gunakan ia untuk mendapatkan bilangan ringkas posisi terbuka:

* Semak sama ada ada sebarang posisi terbuka
* Pantau bilangan posisi sebelum meletakkan dagangan baharu
* Laksanakan had posisi (maksimum posisi serentak)
* Semakan status pantas tanpa memuatkan data posisi penuh
* Cekap - pemindahan data minimum

---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**-> [positions_total - Cara ia berfungsi](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Tandatangan kaedah

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Mesej permintaan:**

```protobuf
message Empty {
  // No parameters needed
}
```

**Mesej balasan:**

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

| Parameter     | Jenis                   | Keterangan                                              |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (pilihan)    | Tarikh tamat untuk panggilan gRPC (tarikh-masa UTC)    |
| `cancellation_event` | `asyncio.Event` (pilihan) | Peristiwa untuk membatalkan operasi              |

**Tiada parameter tambahan** - kaedah ini mengembalikan jumlah bilangan sahaja.

**Pilihan deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. Dengan deadline (disyorkan)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Dengan peristiwa pembatalan
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Tanpa deadline (menggunakan tamat masa lalai jika dikonfigurasikan)
result = await account.positions_total()
```

---

## ⬆️ Output - `PositionsTotalData`

| Medan             | Jenis   | Jenis Python | Keterangan                                       |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Jumlah bilangan posisi yang kini terbuka          |

**Nilai pulangan:** Kaedah mengembalikan objek `PositionsTotalData` dengan medan `total_positions` boleh diakses sebagai atribut.

**Akses bilangan:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Posisi terbuka: {count}")
```

---

## 🧩 Nota & Petua

* **Penyambungan semula automatik:** Semua kaedah `MT5Account` mempunyai perlindungan terbina dalam terhadap ralat gRPC sementara dengan penyambungan semula automatik melalui `execute_with_reconnect`.
* **Tamat masa lalai:** Jika `deadline` ialah `None`, kaedah akan menunggu tanpa had (atau sehingga tamat masa pelayan).
* **Ringan:** Kaedah ini hanya mengembalikan bilangan - gunakan `opened_orders()` untuk mendapatkan butiran posisi penuh.
* **Sambungan diperlukan:** Anda mesti memanggil `connect_by_host_port()` atau `connect_by_server_name()` sebelum menggunakan kaedah ini.
* **Bilangan masa nyata:** Bilangan mencerminkan keadaan semasa pada masa panggilan.
* **Keselamatan thread:** Semua kaedah async selamat dipanggil serentak daripada berbilang tugas asyncio.
* **Pengendalian UUID:** UUID instance terminal dijana secara automatik oleh pelayan jika tidak diberikan. Untuk kawalan eksplisit (cth., dalam senario streaming), hantar `id_=uuid4()` kepada konstruktor.

---

## 🔗 Contoh penggunaan

### 1) Dapatkan jumlah posisi terbuka

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Cipta instance akaun
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Sambung dahulu
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Tetapkan deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Dapatkan jumlah posisi
        data = await account.positions_total(deadline=deadline)

        print(f"Jumlah posisi terbuka: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Semak sama ada ada posisi terbuka

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Semak sama ada ada sebarang posisi terbuka.

    Returns:
        True jika ada posisi terbuka
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} posisi terbuka")
    else:
        print("[OK] Tiada posisi terbuka")

    return has_positions

# Penggunaan:
if await has_open_positions(account):
    print("Akaun mempunyai posisi aktif")
else:
    print("Akaun tiada posisi")
```

### 3) Penyemak had posisi

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Semak sama ada bilangan posisi semasa di bawah had.

    Args:
        account: instance MT5Account
        max_positions: Maksimum posisi terbuka yang dibenarkan

    Returns:
        True jika boleh buka lebih banyak posisi
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Had posisi telah dicapai: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Boleh buka {remaining} posisi lagi")
    return True

# Penggunaan:
if await check_position_limit(account, max_positions=5):
    # Letak order baharu
    pass
else:
    print("Tidak boleh buka posisi baharu - had dicapai")
```

### 4) Pantau bilangan posisi

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Pantau bilangan posisi setiap N saat.

    Args:
        account: instance MT5Account
        interval: Selang kemas kini dalam saat
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Posisi dibuka: {count} jumlah")
                else:
                    print(f"[-] Posisi ditutup: {count} jumlah")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Posisi: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Penggunaan:
# await monitor_positions(account, interval=5.0)  # Kemas kini setiap 5 saat
```

### 5) Pengesahan pra-dagangan

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Sahkan akaun boleh menerima posisi baharu.

    Args:
        account: instance MT5Account
        max_positions: Maksimum posisi serentak yang dibenarkan

    Returns:
        True jika trading dibenarkan
    """
    # Dapatkan bilangan posisi
    data = await account.positions_total()
    count = data.total_positions

    # Semak had posisi
    if count >= max_positions:
        print(f"[ERROR] Had posisi melebihi: {count}/{max_positions}")
        return False

    print(f"[OK] Posisi semasa: {count}/{max_positions}")
    return True

# Penggunaan:
if await validate_can_trade(account, max_positions=10):
    # Letak order
    pass
else:
    print("Trading disekat - terlalu banyak posisi")
```

### 6) Tunggu posisi ditutup

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Tunggu sehingga semua posisi ditutup.

    Args:
        account: instance MT5Account
        timeout_seconds: Masa maksimum untuk menunggu
        check_interval: Kekerapan menyemak

    Raises:
        TimeoutError: Jika posisi tidak ditutup dalam tamat masa
    """
    import time
    start_time = time.time()

    print("Menunggu semua posisi ditutup...")

    while True:
        # Semak tamat masa
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} posisi masih terbuka selepas {timeout_seconds}s"
            )

        # Dapatkan bilangan posisi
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

### 7) Sistem amaran bilangan posisi

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Beri amaran apabila bilangan posisi mencapai ambang.

    Args:
        account: instance MT5Account
        warning_threshold: Beri amaran pada bilangan ini
        critical_threshold: Kritikal pada bilangan ini
        interval: Selang semakan dalam saat
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} posisi - pada had!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} posisi - menghampiri had")
            else:
                print(f"[OK] {count} posisi")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Penggunaan:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Bandingkan bilangan posisi dengan sasaran

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Bandingkan posisi semasa dengan sasaran.

    Args:
        account: instance MT5Account
        target_positions: Bilangan sasaran posisi

    Returns:
        Kamus dengan data perbandingan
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
        print(f"[OK] Tepat pada sasaran: {current} posisi")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} di atas sasaran ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} di bawah sasaran ({current}/{target_positions})")

    return result

# Penggunaan:
result = await compare_with_target(account, target_positions=5)
print(f"Status: {result['status']}")
```

---

## Corak biasa

### Semakan posisi pantas

```python
async def is_flat(account: MT5Account) -> bool:
    """Semak sama ada akaun tiada posisi terbuka"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Pengawal had posisi

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Semak sama ada boleh buka posisi lain"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Semakan risiko sebelum trading

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Semakan risiko menyeluruh sebelum trading"""
    data = await account.positions_total()

    # Tidak lebih daripada 10 posisi serentak
    if data.total_positions >= 10:
        print("[ERROR] Terlalu banyak posisi terbuka")
        return False

    print(f"[OK] Semakan risiko lulus ({data.total_positions} posisi)")
    return True
```

---

## 📚 Lihat juga

* [opened_orders](./opened_orders.md) - Dapatkan butiran penuh semua order dan posisi terbuka
* [opened_orders_tickets](./opened_orders_tickets.md) - Dapatkan ID ticket sahaja (lebih ringan daripada opened_orders)
* [positions_history](./positions_history.md) - Dapatkan posisi tertutup sejarah
