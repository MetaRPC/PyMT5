# Strategi — Gambaran Keseluruhan Induk

> Satu halaman untuk orientasi pantas: orchestrator mana yang disertakan dengan SDK PyMT5, cara memilih satu, cara menjalankannya, dan pautan ke setiap spesifikasi strategi.

---

!!! warning "Tujuan pendidikan & demonstrasi sahaja"
    Setiap orchestrator di sini ialah **contoh demonstrasi** yang mempamerkan API PyMT5 dan berfungsi sebagai templat untuk membina strategi anda sendiri. Ia **bukan** sistem dagangan sedia pengeluaran: analisis pasaran dipermudahkan, kawalan risiko minimum, dan logik pelaksanaan adalah asas (tiada pengendalian slippage, tiada pengesanan keadaan buruk).

    **Gunakan akaun demo sahaja.** Sebelum apa-apa yang langsung: fahami setiap baris, backtest, forward-test pada demo untuk masa yang lama, tambah pengurusan risiko sebenar, dan tambah pemantauan/amaran. Dagangan melibatkan risiko kerugian yang besar; anda bertanggungjawab atas keputusan anda sendiri.

---

## Orchestrator

Kelima-limanya tinggal di [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) dan berjalan dari menu interaktif (`examples/main.py`).

| # | Strategi | Apa yang dilakukannya | Terbaik untuk | Jalankan |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Mengekori stop-loss di belakang pemenang; menutup secara automatik dagangan yang terhenti/rugi. | Membiarkan keuntungan berjalan dengan selamat | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Menambah volume pada aras — pyramiding atau purata — di bawah had volume. | Menskalakan ke dalam pergerakan | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Grid pending order yang menyemai semula aras apabila ia terisi. | Pasaran julat / berayun | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Penjaga seluruh akaun; menutup segalanya apabila had dilanggar. | Melindungi akaun | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Mengekalkan peruntukan pelbagai simbol pada berat sasaran. | Portfolio pelbagai simbol | `python main.py rebalancer` |

## Pilih satu mengikut matlamat

- **Lindungi pemenang terbuka** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Bina posisi yang lebih besar langkah demi langkah** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Dagang julat mendatar secara automatik** → [Grid Trader](Orchestrators/GridTrader.md)
- **Kuatkuasakan had risiko peringkat akaun** → [Risk Manager](Orchestrators/RiskManager.md)
- **Pegang beberapa simbol pada berat tetap** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Bagaimana orchestrator muat dengan SDK

Orchestrator duduk di atas API tiga lapisan — ia adalah kelas Python biasa yang memacu `MT5Service` dan `MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  gelung async, menstrim P&L posisi, membuat keputusan, berdagang
        ▼
MT5Sugar      pembantu peringkat tinggi  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    fasad bertaip        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    gRPC peringkat rendah
```

Setiap orchestrator adalah **async**, memantau posisi melalui kaedah penstriman (kebanyakannya `stream_position_profits()`), dan ditutup dengan anggun pada `Ctrl+C` melalui event pembatalan. Lihat [Penstriman gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md) untuk model penstriman.

## Corak jalankan biasa

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) sambung
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) konfigur + jalankan orchestrator
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) putuskan sambungan
    await account.disconnect()

asyncio.run(main())
```

Cara terpantas untuk mencuba mana-mana daripadanya ialah menu:

```bash
cd examples
python main.py              # menu interaktif
python main.py trailing     # atau jalankan satu secara terus: trailing / scaler / grid / risk / rebalancer
```

## Tingkah laku dikongsi

- **Selamat-demo:** setiap demo membuka posisi ujian kecilnya sendiri dan menutup **hanya posisi itu** semasa keluar.
- **Pips vs points:** saiz pip diperoleh setiap simbol (pada simbol 3/5 digit 1 pip = 10 points).
- **Dry run:** kebanyakan orchestrator menerima `dry_run=True` untuk mencatat dagangan yang dihasratkan tanpa menyentuh akaun.
- **Henti anggun:** `Ctrl+C` membatalkan stream dan membersihkan pending order/posisi.

---

## Dokumentasi berkaitan

- [MT5Account — Gambaran Keseluruhan Induk](../MT5Account/MT5Account.Master.Overview.md) — API gRPC peringkat rendah.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — kaedah pembalut bertaip.
- [MT5Sugar — Gambaran Keseluruhan Induk](../MT5Sugar/MT5Sugar.Master.Overview.md) — pembantu peringkat tinggi.
- [Penstriman gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — langganan dan pembatalan.
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — corak async.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — tulis strategi anda sendiri.

## Lompat pantas

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
