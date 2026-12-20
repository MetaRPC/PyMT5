# Orkestrator Portfolio Rebalancer

> Menjaga portofolio multi-simbol pada bobot targetnya. Ia menetapkan ukuran posisi dari equity akun, mengawasi porsi setiap simbol, dan bertransaksi untuk menarik alokasi kembali setiap kali menyimpang melewati ambang batas.

!!! warning "Hanya demonstrasi — belum siap produksi"
    Orkestrator ini menunjukkan ide strategi dan panggilan API di baliknya. Deployment nyata membutuhkan position sizing yang tepat, kontrol slippage, logging, pemantauan, dan pengujian ekstensif. Jalankan hanya pada **akun demo**.

→ Sumber: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Apa yang dilakukannya

Memelihara alokasi target di beberapa simbol (mis. EURUSD 40% / GBPUSD 30% / USDJPY 30%). Ia menghitung volume yang tepat untuk setiap target dari equity saat ini, membuka posisinya, lalu memantau porsi equity setiap simbol. Ketika sebuah simbol menyimpang melebihi `rebalance_threshold`, ia bertransaksi untuk memulihkan target.

## Cara kerjanya

1. Membaca equity akun dan menghitung volume per-simbol dari persentase target.
   *(mis. equity $9,600 → EURUSD 40% ≈ 0.64 lot, GBPUSD 30% ≈ 0.48 lot)*
2. Membuka posisi portofolio (satu per target).
3. Melakukan streaming P&L melalui `stream_position_profits()` dan menghitung ulang porsi saat ini setiap simbol.
4. Ketika penyimpangan simbol mana pun melebihi `rebalance_threshold`, memicu rebalance — mengurangi simbol yang kelebihan bobot, menambah pada yang kekurangan bobot.
5. Berjalan selama `duration_minutes`, lalu menutup semua posisi portofolio saat keluar.

## Parameter

| Parameter | Tipe | Default | Arti |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming dan kuotasi. |
| `sugar` | `MT5Sugar` | — | Info akun, posisi, info simbol, open/close. |
| `targets` | `list[PortfolioTarget]` | — | Alokasi target (lihat di bawah). |
| `rebalance_threshold` | `float` | `5.0` | Penyimpangan % minimum yang memicu rebalance. |
| `check_interval_ms` | `int` | `5000` | Seberapa sering memeriksa ulang alokasi (ms). |
| `dry_run` | `bool` | `False` | Catat rebalance tanpa mengeksekusi. |

Field `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` atau `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` menjalankan loop.

## Contoh skenario

Target EURUSD 40% / GBPUSD 30% / USDJPY 30%. Setelah harga bergerak: EURUSD menyimpang ke 50% (+10%), GBPUSD dan USDJPY masing-masing ke 25% (−5%). Rebalance → kurangi EURUSD, tambah ke GBPUSD dan USDJPY → kembali ke 40/30/30.

## Menjalankannya

```bash
cd examples
python main.py rebalancer    # atau: portfolio, atau item menu [15]
```

## Penggunaan minimal

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget berada di modul orkestrator (15_portfolio_rebalancer.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Metode API yang digunakan

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (menutup posisi melalui `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Catatan

- Volume dihitung dari equity dan persentase target, sehingga posisi demo bisa cukup besar (sering 0.5–1.0 lot masing-masing); batas pengaman 5.0 lots berlaku.
- Demo ini **kompatibel dengan DEMO**: ia menggunakan estimasi margin sederhana (≈ $6,000 per lot) dan melewati `order_check()` / `order_calc_margin()`.
- Semua posisi portofolio ditutup secara otomatis ketika run berakhir.

## Lihat juga

- [Strategi — Ikhtisar Master](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
