# Orchestrator Grid Trading

> Meletakkan rangkaian pending stop order pada langkah harga tetap di sekeliling harga semasa, kemudian menyemai semula satu aras setiap kali order-nya tercetus dan tertutup — memastikan grid utuh sepanjang keseluruhan larian.

!!! warning "Demonstrasi sahaja — bukan sedia pengeluaran"
    Orchestrator ini menunjukkan idea strategi dan panggilan API di belakangnya. Penggunaan sebenar memerlukan penentuan saiz posisi yang betul, kawalan slippage, pencatatan, pemantauan, dan ujian yang menyeluruh. Jalankannya pada **akaun demo** sahaja.

→ Sumber: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Apa yang dilakukannya

Membina grid pending order pada langkah pip tetap di atas dan di bawah harga tengah, setiap satu dengan take-profit ditetapkan ke aras seterusnya. Apabila order yang tercetus tertutup pada TP-nya, ia meletakkan order baharu kembali pada aras itu supaya grid terus berfungsi — ideal untuk pasaran julat yang berayun.

## Bagaimana ia berfungsi

1. Membaca harga semasa dan mengira aras grid di sekelilingnya (tengah).
2. Meletakkan pending order — `BUY_STOP` di atas dan `SELL_STOP` di bawah untuk grid lindung nilai.
3. Meninjau tiket order/posisi melalui `stream_opened_tickets()`.
4. Apabila order sesuatu aras tercetus dan tertutup oleh TP, meletakkan order baharu kembali pada aras itu.
5. Mengekalkan struktur selama `duration_minutes`, kemudian membatalkan semua pending order semasa penutupan.

### Dua mod

- **Lindung nilai** (dwi-arah): `BUY_STOP` di atas + `SELL_STOP` di bawah — meraih keuntungan daripada ayunan ke mana-mana arah.
- **Berarah** (satu arah): hanya `BUY_STOP` atau hanya `SELL_STOP` — mengikut trend yang jelas, aktiviti lebih rendah.

## Parameter

| Parameter | Jenis | Lalai | Maksud |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Peletakan order, stream tiket, sebut harga. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` untuk point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` atau `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Jarak antara aras. |
| `levels_above` | `int` | `3` | Bilangan aras di atas tengah. |
| `levels_below` | `int` | `3` | Bilangan aras di bawah tengah. |
| `volume_per_level` | `float` | `0.01` | Volume untuk setiap order. |
| `take_profit_pips` | `float \| None` | `None` | Jarak TP (`None` → guna `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Selang tinjauan (ms). |
| `dry_run` | `bool` | `False` | Simulasi tanpa meletakkan order sebenar. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` menjalankan gelung.

## Contoh grid

EURUSD, tengah 1.2000, langkah 20 pips, 3 di atas / 3 di bawah (lindung nilai):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Apabila BUY pada 1.2020 tercetus dan tertutup pada TP-nya (1.2040), satu `BUY_STOP` baharu diletakkan kembali pada 1.2020.

## Jalankannya

```bash
cd examples
python main.py grid          # atau: gridtrading, atau item menu [13]
```

## Penggunaan minimum

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType tinggal dalam modul orchestrator (13_grid_trader.py)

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

## Kaedah API yang digunakan

- **MT5Service:** `stream_opened_tickets()` (teras, tinjauan), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Nota

- Berfungsi terbaik dalam pasaran **julat**; trend satu arah yang kuat akan terus mengena stops pada sisi yang salah (gunakan `DIRECTIONAL` ketika itu).
- Menggunakan `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` dengan `OrderSendRequest`; pending order dibatalkan melalui `close_order()`.
- Penjejakan tiket adalah **berasaskan tinjauan** (`stream_opened_tickets()`), bukan `stream_trade_updates()` yang berasaskan event.
- Penutupan anggun membatalkan setiap pending order yang dicipta oleh grid.

## Lihat juga

- [Strategi — Gambaran Keseluruhan Induk](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [Penstriman gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
