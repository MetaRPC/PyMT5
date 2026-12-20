# Orkestrator Risk Manager

> Penjaga akun real-time: ia mengawasi kesehatan akun dan **menutup semuanya** begitu batas risiko mana pun dilanggar — drawdown, kerugian harian, level margin, atau jumlah posisi.

!!! warning "Hanya demonstrasi — belum siap produksi"
    Orkestrator ini menunjukkan ide strategi dan panggilan API di baliknya. Deployment nyata membutuhkan manajemen risiko yang komprehensif, penanganan error, logging, monitoring, serta pengujian ekstensif. Jalankan hanya pada **akun demo**.

→ Sumber: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Apa yang dilakukannya

Menangkap saldo awal, lalu memantau **semua** posisi terbuka secara real time. Jika ambang mana pun yang dikonfigurasi dilampaui, ia menutup setiap posisi sekaligus untuk melindungi akun dari drawdown liar, margin call, dan overleveraging. Tidak seperti orkestrator lainnya, ia mengambil pandangan menyeluruh akun ketimbang mengelola satu strategi.

## Cara kerjanya

1. Membuka 2 posisi uji (BUY + SELL, `0.01` lot) untuk demo.
2. Mencatat saldo akun awal.
3. Mengalirkan P&L untuk semua posisi melalui `stream_position_profits()`.
4. Setiap ~10 detik mencetak: drawdown saat ini, P&L harian %, level margin, jumlah posisi terbuka, total P&L.
5. **Perlindungan otomatis** — menutup semua posisi jika batas mana pun dilanggar:
   - drawdown > `max_drawdown_percent`;
   - kerugian harian > `max_daily_loss_percent`;
   - level margin < `min_margin_level`;
   - posisi terbuka > `max_positions`.
6. Mencatat setiap pelanggaran dan penutupan, lalu mencetak laporan risiko akhir. Posisi uji dibersihkan saat keluar.

## Parameter

Konstruktor menerima `service` dan `RiskLimits` opsional:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

Field `RiskLimits`:

| Field | Type | Default | Makna |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Tutup semua jika equity turun sejauh ini dari saldo awal. |
| `max_daily_loss_percent` | `float` | `5.0` | Tutup semua jika kerugian hari ini melampaui ini. |
| `min_margin_level` | `float` | `150.0` | Tutup semua jika level margin jatuh di bawah ini (%). |
| `max_positions` | `int` | `10` | Tutup semua jika posisi terbuka melampaui ini. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Dicadangkan untuk sizing per-trade di masa depan. |

`await start(duration_minutes=3.0)` menjalankan monitor. (Entri menu memanggil wrapper `run_risk_manager_example()` modul.)

## Contoh skenario

- **Drawdown:** mulai $10,000, batas 10%. Equity → $8,900 (−11%) → tutup semua 3 posisi.
- **Kerugian harian:** batas 5% ($500). Hari ini −$550 (−5.5%) → tutup semua.
- **Pencegahan margin call:** level margin 140% < 150% → tutup untuk membebaskan margin.
- **Batas posisi:** 12 terbuka > 10 → tutup semua.

## Menjalankannya

```bash
cd examples
python main.py risk          # atau: riskmanager, atau item menu [14]
```

## Penggunaan minimal

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits berada di modul orkestrator (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # lebih banyak ruang
        max_daily_loss_percent=3.0,  # batas harian lebih ketat
        min_margin_level=200.0,      # buffer margin lebih tinggi
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Metode API yang digunakan

- **MT5Service:** `stream_position_profits()` (inti), `get_opened_orders()`, `get_account_summary()`, `close_order()` (penutupan massal saat pelanggaran, via `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — digunakan hanya oleh helper demo yang membuka posisi uji (orkestrator itu sendiri hanya menerima `service`).

## Catatan

- Ini adalah perlindungan menyeluruh akun — ia bertindak pada **setiap** posisi terbuka, bukan hanya yang dibukanya sendiri (kecuali pembersihan demo atas trade ujinya sendiri).
- Ambang diperiksa pada setiap pembaruan stream, sehingga pelanggaran memicu penutupan yang nyaris seketika.
- Pasangkan dengan orkestrator lain mana pun di runner Anda sendiri untuk menambahkan jaring pengaman.

## Lihat juga

- [Strategi — Ikhtisar Utama](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
