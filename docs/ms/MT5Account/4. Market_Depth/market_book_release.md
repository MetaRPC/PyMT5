# Nyahlanggan daripada Kedalaman Pasaran

> **Permintaan:** Nyahlanggan daripada kemas kini Kedalaman Pasaran (order book) untuk simbol.

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.market_book_release(...)` (ditakrif dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.MarketInfo`
* **Takrifan proto:** `MarketBookRelease` (ditakrif dalam `mt5-term-api-market-info.proto`)
* **Enum dalam kaedah ini:** 0 enum (hasil boolean ringkas)

### RPC

* **Perkhidmatan:** `mt5_term_api.MarketInfo`
* **Kaedah:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Klien peringkat rendah (dijana):** `MarketInfoStub.MarketBookRelease(request, metadata)`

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
        Menutup Kedalaman Pasaran (DOM) untuk simbol dan nyahlanggan daripada kemas kini.

        Pulangan:
            MarketBookReleaseData: Hasil nyahlanggan.
        """
```

**Mesej permintaan:**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Input

| Parameter            | Jenis                          | Penerangan                                    |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Nama simbol (cth., "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | Tarikh akhir untuk operasi (pilihan)          |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event untuk membatalkan permintaan (pilihan)  |

---

## ⬆️ Output

Mengembalikan objek `MarketBookReleaseData`.

**Medan MarketBookReleaseData:**

| Medan                  | Jenis  | Penerangan                           |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True jika nyahlanggan berjaya        |

---

## 💬 Intipati sahaja

* **Apa itu.** Nyahlanggan daripada data pasaran Level 2 (order book) untuk simbol.
* **Mengapa anda perlukannya.** Bersihkan sumber dan hentikan penerimaan kemas kini DOM apabila tidak diperlukan lagi.
* **Amalan terbaik.** Sentiasa panggil apabila selesai memantau DOM untuk membebaskan sumber.

---

## 🎯 Tujuan

Guna ia untuk:

* Nyahlanggan daripada kemas kini DOM
* Bebaskan sumber sistem
* Bersihkan selepas analisis DOM
* Hentikan pemantauan kedalaman pasaran
* Urus kitaran hayat langganan
* Kurangkan penggunaan lebar jalur

---

## 📚 Tutorial

Untuk penerangan terperinci baris demi baris dengan contoh, lihat:
**[MarketBookRelease - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Nota & Petua

* **Sambungan semula automatik:** Semua kaedah `MT5Account` mempunyai perlindungan terbina dalam terhadap error gRPC sementara dengan sambungan semula automatik melalui `execute_with_reconnect`.
* **Pembersihan sumber:** Sentiasa panggil ini apabila selesai dengan pemantauan DOM.
* **Tiada error jika tidak dilanggan:** Selamat untuk dipanggil walaupun tidak sedang dilanggan.
* **Asas setiap simbol:** Setiap simbol mesti dilepaskan secara berasingan.
* **Berpasangan dengan add:** Setiap `market_book_add` perlu mempunyai `market_book_release` yang sepadan.
* **Pembersihan sesi:** Langganan kekal sehingga dilepaskan secara eksplisit atau sesi tamat.
* **Semak kejayaan:** Sentiasa sahkan `closed_successfully == True`.

---

## 🔗 Contoh Penggunaan

### 1) Nyahlanggan asas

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

        # Langgan DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] {symbol} DOM")

        # Buat beberapa analisis...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} tahap DOM")

        # Nyahlanggan apabila selesai
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] DOM {symbol} dibebaskan")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Corak context manager

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager untuk pembersihan langganan DOM automatik"""
    try:
        # Langgan
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Gagal melanggan DOM {symbol}")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        # Sentiasa lepaskan apabila keluar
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
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} tahap DOM")
        # DOM dilepaskan secara automatik di sini

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Lepaskan pelbagai simbol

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
        # Langgan pelbagai simbol
        print("[SUBSCRIBING] Melanggan pelbagai simbol...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} dilanggan")

        # Buat analisis...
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

### 4) Pengendalian error dan pembersihan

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
        # Langgan
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Gagal melanggan {symbol}")
            return

        subscribed = True
        print(f"[SUBSCRIBED] {symbol} DOM")

        # Lakukan analisis
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} tahap")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] Error tidak dijangka: {e}")

    finally:
        # Sentiasa bersihkan jika dilanggan
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] DOM {symbol} berjaya dibebaskan")
                else:
                    print(f"[WARNING] Gagal melepaskan DOM {symbol}")
            except Exception as e:
                print(f"[CLEANUP ERROR] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Kelas pengurus langganan

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Langgan DOM dengan penjejakan"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Total: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Tidak dapat melanggan {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Nyahlanggan daripada DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} tiada dalam langganan aktif")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Baki: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Tidak dapat nyahlanggan {symbol}")
            return False

    async def release_all(self):
        """Lepaskan semua langganan aktif"""
        print(f"[RELEASING] Semua {len(self.active_subscriptions)} langganan...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] Semua langganan telah dilepaskan")

    def list_active(self):
        """Senaraikan semua langganan aktif"""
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
        # Langgan pelbagai simbol
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Langganan: {manager.list_active()}")

        # Buat analisis...
        await asyncio.sleep(5)

        # Lepaskan simbol tertentu
        await manager.unsubscribe("GBPUSD")

        # Lepaskan semua yang berbaki
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Pembantu petikan DOM sementara

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Fungsi pembantu untuk mendapatkan petikan DOM pantas dengan pembersihan automatik.
    Langgan -> Dapatkan data -> Lepaskan
    """
    try:
        # Langgan
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Gagal melanggan {symbol}")
            return None

        # Dapatkan data DOM
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Sentiasa lepaskan
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Error semasa pembersihan: {e}")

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
            print(f"\n[SNAPSHOT] Mendapatkan DOM {symbol}...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Tahap: {len(dom_data.mql_book_infos)}")
                print(f"  Volum BUY: {buy_volume:.2f} lots")
                print(f"  Volum SELL: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Jeda ringkas antara petikan

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Lihat juga

* [MarketBookAdd](./market_book_add.md) - Langgan kemas kini DOM
* [MarketBookGet](./market_book_get.md) - Dapatkan data DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Urus simbol Market Watch
