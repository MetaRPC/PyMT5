# Orchestrator Portfolio Rebalancer

> Mengekalkan portfolio pelbagai simbol pada berat sasarannya. Ia menentukan saiz posisi daripada Equity akaun, memerhatikan bahagian setiap simbol, dan berdagang untuk menarik peruntukan kembali setiap kali ia menyimpang melepasi ambang.

!!! warning "Demonstrasi sahaja — bukan sedia pengeluaran"
    Orchestrator ini menunjukkan idea strategi dan panggilan API di belakangnya. Penggunaan sebenar memerlukan penentuan saiz posisi yang betul, kawalan slippage, pencatatan, pemantauan, dan ujian yang menyeluruh. Jalankannya pada **akaun demo** sahaja.

→ Sumber: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Apa yang dilakukannya

Mengekalkan peruntukan sasaran merentasi beberapa simbol (cth. EURUSD 40% / GBPUSD 30% / USDJPY 30%). Ia mengira volume yang betul untuk setiap sasaran daripada Equity semasa, membuka posisi, kemudian memantau bahagian Equity setiap simbol. Apabila sesuatu simbol menyimpang melebihi `rebalance_threshold`, ia berdagang untuk memulihkan sasaran.

## Bagaimana ia berfungsi

1. Membaca Equity akaun dan mengira volume setiap simbol daripada peratusan sasaran.
   *(cth. Equity $9,600 → EURUSD 40% ≈ 0.64 lot, GBPUSD 30% ≈ 0.48 lot)*
2. Membuka posisi portfolio (satu setiap sasaran).
3. Menstrim P&L melalui `stream_position_profits()` dan mengira semula bahagian semasa setiap simbol.
4. Apabila sisihan mana-mana simbol melebihi `rebalance_threshold`, mencetuskan pengimbangan semula — kurangkan simbol yang terlebih berat, tambah pada yang terkurang berat.
5. Berjalan selama `duration_minutes`, kemudian menutup semua posisi portfolio semasa keluar.

## Parameter

| Parameter | Jenis | Lalai | Maksud |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Penstriman dan sebut harga. |
| `sugar` | `MT5Sugar` | — | Maklumat akaun, posisi, maklumat simbol, buka/tutup. |
| `targets` | `list[PortfolioTarget]` | — | Peruntukan sasaran (lihat di bawah). |
| `rebalance_threshold` | `float` | `5.0` | Sisihan % minimum yang mencetuskan pengimbangan semula. |
| `check_interval_ms` | `int` | `5000` | Kekerapan menyemak semula peruntukan (ms). |
| `dry_run` | `bool` | `False` | Catat pengimbangan semula tanpa melaksanakannya. |

Medan `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` atau `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` menjalankan gelung.

## Contoh senario

Sasaran EURUSD 40% / GBPUSD 30% / USDJPY 30%. Selepas harga bergerak: EURUSD menyimpang ke 50% (+10%), GBPUSD dan USDJPY ke 25% setiap satu (−5%). Pengimbangan semula → kurangkan EURUSD, tambah pada GBPUSD dan USDJPY → kembali ke 40/30/30.

## Jalankannya

```bash
cd examples
python main.py rebalancer    # atau: portfolio, atau item menu [15]
```

## Penggunaan minimum

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget tinggal dalam modul orchestrator (15_portfolio_rebalancer.py)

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

## Kaedah API yang digunakan

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (menutup posisi melalui `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Nota

- Volume dikira daripada Equity dan peratusan sasaran, jadi posisi demo boleh agak besar (selalunya 0.5–1.0 lot setiap satu); had keselamatan 5.0 lots dikenakan.
- Demo ini **serasi-DEMO**: ia menggunakan anggaran margin ringkas (≈ $6,000 setiap lot) dan melangkau `order_check()` / `order_calc_margin()`.
- Semua posisi portfolio ditutup secara automatik apabila larian tamat.

## Lihat juga

- [Strategi — Gambaran Keseluruhan Induk](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
