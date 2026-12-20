# Orkestrator Trailing Stop

> Manajemen stop-loss trailing otomatis dengan auto-close cerdas. Membuka posisi uji, mengawasinya secara real time, dan memindahkan stop-loss lebih dekat ke harga untuk mengunci keuntungan — sambil memangkas posisi yang mandek atau merugi.

!!! warning "Hanya demonstrasi — belum siap produksi"
    Orkestrator ini menunjukkan ide strategi dan panggilan API di baliknya. Deployment nyata membutuhkan position sizing yang tepat, kontrol slippage, logging, monitoring, serta pengujian ekstensif. Jalankan hanya pada **akun demo**.

→ Sumber: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Apa yang dilakukannya

Menjaga stop-loss pelindung tetap trailing di belakang posisi yang menguntungkan sehingga, begitu harga berbalik, Anda mempertahankan sebagian besar keuntungan alih-alih mengembalikan semuanya. Ia juga menegakkan dua jalan keluar pengaman: batas keras kerugian, dan timeout "tidak berhasil tepat waktu".

Ia mengelola **hanya posisi yang dibukanya sendiri** (dilacak melalui ticket), sehingga membiarkan sisa akun Anda tak tersentuh.

## Cara kerjanya

1. Membuka 2 posisi uji secara otomatis (BUY + SELL, masing-masing `0.01` lot).
2. Mengalirkan P&L langsung untuk mereka melalui `stream_position_profits()` setiap detik.
3. **Pemeriksaan auto-close** (setiap pembaruan):
   - kerugian melampaui `max_loss_pips` → tutup segera;
   - keuntungan belum mencapai `activation_profit_pips` dalam `max_wait_minutes` → tutup.
4. **Aktivasi trailing** (keuntungan ≥ `activation_profit_pips`):
   - stop mulai mengikuti harga pada jarak `trail_distance_pips` di belakangnya;
   - stop hanya pernah bergerak ke arah yang menguntungkan (ia tidak pernah melonggar).
5. Mencetak status terperinci dengan timer hitung mundur setiap 30 detik.
6. Berjalan selama `duration_minutes`, lalu mencetak ringkasan dengan total P&L.

## Parameter

| Parameter | Type | Default | Makna |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Facade bertipe yang digunakan untuk streaming, kuotasi, dan `modify_order`. |
| `sugar` | `MT5Sugar` | — | Helper tingkat tinggi (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Jarak yang dijaga antara harga dan stop setelah trailing aktif. |
| `activation_profit_pips` | `float` | `30.0` | Keuntungan minimum sebelum trailing menyala. |
| `update_interval_ms` | `int` | `1000` | Seberapa sering stream posisi melaporkan (ms). |
| `symbols` | `list \| None` | `None` | Batasi ke simbol-simbol ini (`None` = semua). |
| `dry_run` | `bool` | `False` | Mencatat tindakan yang dimaksudkan tanpa memodifikasi order. |
| `max_wait_minutes` | `float` | `2.0` | Auto-close jika trailing tidak pernah aktif dalam waktu ini. |
| `max_loss_pips` | `float` | `50.0` | Auto-close begitu kerugian melampaui ini. |
| `managed_tickets` | `list \| None` | `None` | Hanya mengelola ticket-ticket ini (`None` = setiap posisi). |

`await start(duration_minutes=3.0, cancellation_event=None)` menjalankan loop.

## Contoh skenario

BUY EURUSD pada 1.2000 — trail 20 pips, aktivasi 30 pips, kerugian maks 50 pips, tunggu maks 2 mnt.

- **Menguntungkan:** harga → 1.2040 (+40p) mengaktifkan trailing, SL diatur ke 1.2020. Harga → 1.2060 (+60p), SL → 1.2040. Harga berbalik ke 1.2038 → SL pada 1.2040 terpicu = **+40 pips terkunci**.
- **Tanpa aktivasi:** harga berosilasi ±10p selama 2 menit (tidak pernah mencapai +30p) → auto-close di sekitar titik impas.
- **Kerugian besar:** harga turun ke 1.1950 (−50p) → auto-close pada batas kerugian.

## Menjalankannya

```bash
cd examples
python main.py trailing      # atau: trailingstop, atau item menu [11]
```

## Penggunaan minimal

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Metode API yang digunakan

- **MT5Service:** `stream_position_profits()` (inti), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Catatan

- Memindahkan stop **hanya** ke arah yang menguntungkan — ia mengunci keuntungan, tidak pernah memperlebar risiko.
- Ukuran pip diturunkan per simbol: pada simbol 3/5 digit, 1 pip = 10 points.
- Streaming (1 d) menjaga latensi tetap rendah; `Ctrl+C` memicu shutdown yang anggun melalui cancellation event.
- `dry_run=True` mencatat setiap modify/close yang dimaksudkan tanpa menyentuh akun — gunakan untuk mengamati logika dengan aman.

## Lihat juga

- [Strategi — Ikhtisar Utama](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
