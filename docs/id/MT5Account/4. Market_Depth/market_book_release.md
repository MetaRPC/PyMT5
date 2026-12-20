# Berhenti Berlangganan dari Market Depth

> **Permintaan:** Berhenti berlangganan pembaruan Depth of Market (order book) untuk sebuah simbol.

**Informasi API:**

* **Python API:** `MT5Account.market_book_release(...)` (didefinisikan di `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.MarketInfo`
* **Definisi Proto:** `MarketBookRelease` (didefinisikan di `mt5-term-api-market-info.proto`)
* **Enum dalam metode ini:** 0 enum (hasil boolean sederhana)

### RPC

* **Layanan:** `mt5_term_api.MarketInfo`
* **Metode:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Klien tingkat rendah (dihasilkan):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        Menutup Depth of Market (DOM) untuk sebuah simbol dan berhenti berlangganan pembaruan.

        Returns:
            MarketBookReleaseData: Hasil berhenti berlangganan.
        """
```

**Pesan permintaan:**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Nama simbol (mis., "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | Deadline untuk operasi (opsional)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event untuk membatalkan permintaan (opsional) |

---

## ⬆️ Output

Mengembalikan objek `MarketBookReleaseData`.

**Field MarketBookReleaseData:**

| Field                  | Type   | Description                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True jika berhenti berlangganan berhasil|

---

## 💬 Yang penting saja

* **Apa itu.** Berhenti berlangganan data pasar Level 2 (order book) untuk sebuah simbol.
* **Mengapa Anda membutuhkannya.** Membersihkan resource dan berhenti menerima pembaruan DOM saat tidak lagi diperlukan.
* **Praktik terbaik.** Selalu panggil saat selesai memantau DOM untuk membebaskan resource.

---

## 🎯 Tujuan

Gunakan untuk:

* Berhenti berlangganan pembaruan DOM
* Membebaskan resource sistem
* Membersihkan setelah analisis DOM
* Menghentikan pemantauan market depth
* Mengelola siklus hidup langganan
* Mengurangi penggunaan bandwidth

---

## 📚 Tutorial

Untuk penjelasan terperinci baris demi baris dengan contoh, lihat:
**[MarketBookRelease - Cara kerjanya](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Catatan & Tips

* **Rekoneksi otomatis:** Semua metode `MT5Account` memiliki perlindungan bawaan terhadap error gRPC transien dengan rekoneksi otomatis via `execute_with_reconnect`.
* **Pembersihan resource:** Selalu panggil ini saat selesai dengan pemantauan DOM.
* **Tidak ada error jika tidak berlangganan:** Aman dipanggil meski saat ini tidak berlangganan.
* **Basis per-simbol:** Setiap simbol harus dilepaskan secara terpisah.
* **Dipasangkan dengan add:** Setiap `market_book_add` harus memiliki `market_book_release` yang sesuai.
* **Pembersihan sesi:** Langganan bertahan hingga dilepaskan secara eksplisit atau sesi berakhir.
* **Periksa keberhasilan:** Selalu verifikasi `closed_successfully == True`.

---

## 🔗 Contoh penggunaan

### 1) Berhenti berlangganan dasar

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def unsubscribe_dom():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # Berlangganan DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] {symbol} DOM")

        # Lakukan beberapa analisis...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} level DOM")

        # Berhenti berlangganan saat selesai
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} DOM dilepaskan")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Pola context manager

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager untuk pembersihan langganan DOM otomatis"""
    try:
        # Berlangganan
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Gagal berlangganan DOM {symbol}")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        # Selalu lepaskan saat keluar
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async with dom_subscription(account, "EURUSD"):
            # DOM aktif di sini
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} level DOM")
        # DOM otomatis dilepaskan di sini

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Lepaskan beberapa simbol

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Berlangganan beberapa simbol
        print("[SUBSCRIBING] Ke beberapa simbol...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} berlangganan")

        # Lakukan analisis...
        await asyncio.sleep(5)

        # Lepaskan semua simbol
        print("\n[RELEASING] Semua langganan...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} dilepaskan")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Penanganan error dan pembersihan

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"
    subscribed = False

    try:
        # Berlangganan
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Gagal berlangganan {symbol}")
            return

        subscribed = True
        print(f"[SUBSCRIBED] {symbol} DOM")

        # Lakukan analisis
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} level")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] Error tak terduga: {e}")

    finally:
        # Selalu bersihkan jika berlangganan
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM berhasil dilepaskan")
                else:
                    print(f"[WARNING] Gagal melepaskan {symbol} DOM")
            except Exception as e:
                print(f"[CLEANUP ERROR] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Kelas pengelola langganan

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Berlangganan DOM dengan pelacakan"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Total: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Tidak dapat berlangganan {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Berhenti berlangganan dari DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} tidak ada dalam langganan aktif")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Sisa: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Tidak dapat berhenti berlangganan dari {symbol}")
            return False

    async def release_all(self):
        """Lepaskan semua langganan aktif"""
        print(f"[RELEASING] Semua {len(self.active_subscriptions)} langganan...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] Semua langganan dilepaskan")

    def list_active(self):
        """Daftar semua langganan aktif"""
        return list(self.active_subscriptions)

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    manager = DOMSubscriptionManager(account)

    try:
        # Berlangganan beberapa simbol
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Langganan: {manager.list_active()}")

        # Lakukan analisis...
        await asyncio.sleep(5)

        # Lepaskan simbol tertentu
        await manager.unsubscribe("GBPUSD")

        # Lepaskan sisanya
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Helper snapshot DOM sementara

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Fungsi helper untuk mengambil snapshot DOM cepat dengan pembersihan otomatis.
    Berlangganan -> Ambil data -> Lepaskan
    """
    try:
        # Berlangganan
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Gagal berlangganan {symbol}")
            return None

        # Ambil data DOM
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Selalu lepaskan
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Error pembersihan: {e}")

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] Mengambil DOM {symbol}...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Level: {len(dom_data.mql_book_infos)}")
                print(f"  Volume BUY: {buy_volume:.2f} lots")
                print(f"  Volume SELL: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Jeda singkat antar snapshot

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Lihat juga

* [MarketBookAdd](./market_book_add.md) - Berlangganan pembaruan DOM
* [MarketBookGet](./market_book_get.md) - Ambil data DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Kelola simbol Market Watch
