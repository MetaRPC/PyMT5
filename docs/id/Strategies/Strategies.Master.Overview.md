# Strategi — Ikhtisar Utama

> Satu halaman untuk berorientasi cepat: orkestrator mana yang disertakan dengan PyMT5 SDK, cara memilih salah satunya, cara menjalankannya, dan tautan ke setiap spesifikasi strategi.

---

!!! warning "Tujuan edukasi & demonstrasi saja"
    Setiap orkestrator di sini adalah **contoh demonstrasi** yang memamerkan PyMT5 API dan berfungsi sebagai template untuk membangun strategi Anda sendiri. Mereka **bukan** sistem trading siap produksi: analisis pasar disederhanakan, kontrol risiko minimal, dan logika eksekusi mendasar (tanpa penanganan slippage, tanpa deteksi kondisi merugikan).

    **Gunakan hanya akun demo.** Sebelum apa pun yang live: pahami setiap baris, lakukan backtest, forward-test di demo untuk waktu yang lama, tambahkan manajemen risiko nyata, dan tambahkan monitoring/alerting. Trading melibatkan risiko kerugian yang substansial; Anda bertanggung jawab atas keputusan Anda sendiri.

---

## Orkestrator-orkestratornya

Kelimanya berada di [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) dan berjalan dari menu interaktif (`examples/main.py`).

| # | Strategi | Apa yang dilakukannya | Terbaik untuk | Jalankan |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Men-trail stop-loss di belakang posisi yang menang; auto-close trade yang mandek/merugi. | Membiarkan keuntungan berjalan dengan aman | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Menambah volume pada level — pyramiding atau averaging — di bawah batas volume. | Menskalakan ke dalam suatu pergerakan | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Grid order tertunda yang menyemai ulang level saat terisi. | Pasar ranging / berosilasi | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Penjaga menyeluruh akun; menutup semuanya saat batas dilanggar. | Melindungi akun | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Menjaga alokasi multi-simbol pada bobot target. | Portofolio multi-simbol | `python main.py rebalancer` |

## Pilih satu berdasarkan tujuan

- **Lindungi posisi menang yang terbuka** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Bangun posisi lebih besar langkah demi langkah** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Trade range menyamping secara otomatis** → [Grid Trader](Orchestrators/GridTrader.md)
- **Tegakkan batas risiko tingkat akun** → [Risk Manager](Orchestrators/RiskManager.md)
- **Tahan beberapa simbol pada bobot tetap** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Bagaimana orkestrator cocok dengan SDK

Orkestrator duduk di atas API tiga lapis — mereka adalah kelas Python biasa yang menggerakkan `MT5Service` dan `MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async loop, mengalirkan P&L posisi, memutuskan, trade
        ▼
MT5Sugar      helper tingkat tinggi  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    facade bertipe         (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    gRPC tingkat rendah
```

Setiap orkestrator bersifat **async**, memantau posisi melalui metode streaming (sebagian besar `stream_position_profits()`), dan shutdown dengan anggun saat `Ctrl+C` melalui cancellation event. Lihat [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) untuk model streaming.

## Pola jalankan umum

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) hubungkan
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) konfigurasikan + jalankan sebuah orkestrator
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) putuskan koneksi
    await account.disconnect()

asyncio.run(main())
```

Cara tercepat untuk mencoba salah satunya adalah melalui menu:

```bash
cd examples
python main.py              # menu interaktif
python main.py trailing     # atau jalankan satu secara langsung: trailing / scaler / grid / risk / rebalancer
```

## Perilaku bersama

- **Aman-demo:** setiap demo membuka posisi uji kecilnya sendiri dan menutup **hanya posisi itu** saat keluar.
- **Pips vs points:** ukuran pip diturunkan per simbol (pada simbol 3/5 digit, 1 pip = 10 points).
- **Dry run:** sebagian besar orkestrator menerima `dry_run=True` untuk mencatat trade yang dimaksudkan tanpa menyentuh akun.
- **Stop anggun:** `Ctrl+C` membatalkan stream dan membersihkan order/posisi tertunda.

---

## Dokumentasi terkait

- [MT5Account — Ikhtisar Utama](../MT5Account/MT5Account.Master.Overview.md) — API gRPC tingkat rendah.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — metode wrapper bertipe.
- [MT5Sugar — Ikhtisar Utama](../MT5Sugar/MT5Sugar.Master.Overview.md) — helper tingkat tinggi.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — langganan dan pembatalan.
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — pola async.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — tulis strategi Anda sendiri.

## Lompat cepat

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
