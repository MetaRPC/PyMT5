# Orkestrator Grid Trading

> Menempatkan jaringan pending stop order pada langkah harga tetap di sekitar harga saat ini, lalu menanam ulang sebuah level setiap kali order-nya terpicu dan tertutup — menjaga grid tetap utuh sepanjang run berlangsung.

!!! warning "Hanya demonstrasi — belum siap produksi"
    Orkestrator ini menunjukkan ide strategi dan panggilan API di baliknya. Deployment nyata membutuhkan position sizing yang tepat, kontrol slippage, logging, pemantauan, dan pengujian ekstensif. Jalankan hanya pada **akun demo**.

→ Sumber: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Apa yang dilakukannya

Membangun grid pending order pada langkah pip tetap di atas dan di bawah harga pusat, masing-masing dengan take-profit yang diset ke level berikutnya. Saat order yang terpicu tertutup pada TP-nya, ia menempatkan order baru kembali di level tersebut sehingga grid terus bekerja — ideal untuk pasar ranging dan berosilasi.

## Cara kerjanya

1. Membaca harga saat ini dan menghitung level grid di sekitarnya (pusat).
2. Menempatkan pending order — `BUY_STOP` di atas dan `SELL_STOP` di bawah untuk grid hedging.
3. Melakukan polling ticket order/posisi melalui `stream_opened_tickets()`.
4. Ketika order sebuah level terpicu dan tertutup oleh TP, menempatkan order baru kembali di level tersebut.
5. Memelihara struktur selama `duration_minutes`, lalu membatalkan semua pending order saat shutdown.

### Dua mode

- **Hedging** (dua arah): `BUY_STOP` di atas + `SELL_STOP` di bawah — mengambil keuntungan dari osilasi ke arah mana pun.
- **Directional** (satu arah): hanya `BUY_STOP` atau hanya `SELL_STOP` — mengikuti tren yang jelas, aktivitas lebih rendah.

## Parameter

| Parameter | Tipe | Default | Arti |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Penempatan order, stream ticket, kuotasi. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` untuk point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` atau `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Jarak antar level. |
| `levels_above` | `int` | `3` | Jumlah level di atas pusat. |
| `levels_below` | `int` | `3` | Jumlah level di bawah pusat. |
| `volume_per_level` | `float` | `0.01` | Volume untuk setiap order. |
| `take_profit_pips` | `float \| None` | `None` | Jarak TP (`None` → gunakan `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Interval polling (ms). |
| `dry_run` | `bool` | `False` | Simulasikan tanpa menempatkan order nyata. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` menjalankan loop.

## Contoh grid

EURUSD, pusat 1.2000, langkah 20 pips, 3 di atas / 3 di bawah (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Ketika BUY pada 1.2020 terpicu dan tertutup pada TP-nya (1.2040), sebuah `BUY_STOP` baru ditempatkan kembali di 1.2020.

## Menjalankannya

```bash
cd examples
python main.py grid          # atau: gridtrading, atau item menu [13]
```

## Penggunaan minimal

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType berada di modul orkestrator (13_grid_trader.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Metode API yang digunakan

- **MT5Service:** `stream_opened_tickets()` (inti, polling), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Catatan

- Bekerja paling baik di pasar **ranging**; tren satu arah yang kuat akan terus menyentuh stop di sisi yang salah (gunakan `DIRECTIONAL` saat itu).
- Menggunakan `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` dengan `OrderSendRequest`; pending order dibatalkan melalui `close_order()`.
- Pelacakan ticket berbasis **polling** (`stream_opened_tickets()`), bukan `stream_trade_updates()` berbasis event.
- Shutdown yang halus membatalkan setiap pending order yang dibuat grid.

## Lihat juga

- [Strategi — Ikhtisar Master](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [Streaming gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
