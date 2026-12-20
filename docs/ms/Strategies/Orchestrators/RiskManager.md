# Orchestrator Risk Manager

> Penjaga akaun masa nyata: ia memerhatikan kesihatan akaun dan **menutup segalanya** pada saat mana-mana had risiko dilanggar — drawdown, kerugian harian, tahap margin atau kiraan posisi.

!!! warning "Demonstrasi sahaja — bukan sedia pengeluaran"
    Orchestrator ini menunjukkan idea strategi dan panggilan API di belakangnya. Penggunaan sebenar memerlukan pengurusan risiko yang menyeluruh, pengendalian error, pencatatan, pemantauan, dan ujian yang menyeluruh. Jalankannya pada **akaun demo** sahaja.

→ Sumber: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Apa yang dilakukannya

Menangkap baki permulaan, kemudian memantau **semua** posisi terbuka secara masa nyata. Jika mana-mana ambang yang dikonfigurasi dilintasi, ia menutup setiap posisi sekali gus untuk melindungi akaun daripada drawdown tidak terkawal, margin call dan terlebih leveraj. Tidak seperti orchestrator lain, ia mengambil pandangan seluruh akaun dan bukannya menguruskan satu strategi.

## Bagaimana ia berfungsi

1. Membuka 2 posisi ujian (BUY + SELL, `0.01` lot) untuk demo.
2. Merekod baki akaun permulaan.
3. Menstrim P&L untuk semua posisi melalui `stream_position_profits()`.
4. Setiap ~10 saat mencetak: drawdown semasa, P&L harian %, tahap margin, kiraan posisi terbuka, jumlah P&L.
5. **Perlindungan automatik** — menutup semua posisi jika mana-mana had dilanggar:
   - drawdown > `max_drawdown_percent`;
   - kerugian harian > `max_daily_loss_percent`;
   - tahap margin < `min_margin_level`;
   - posisi terbuka > `max_positions`.
6. Mencatat setiap pelanggaran dan penutupan, kemudian mencetak laporan risiko akhir. Posisi ujian dibersihkan semasa keluar.

## Parameter

Pembina mengambil `service` dan `RiskLimits` pilihan:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

Medan `RiskLimits`:

| Medan | Jenis | Lalai | Maksud |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Tutup semua jika Equity jatuh sejauh ini daripada baki permulaan. |
| `max_daily_loss_percent` | `float` | `5.0` | Tutup semua jika kerugian hari ini melebihi ini. |
| `min_margin_level` | `float` | `150.0` | Tutup semua jika tahap margin jatuh di bawah ini (%). |
| `max_positions` | `int` | `10` | Tutup semua jika posisi terbuka melebihi ini. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Dikhaskan untuk penentuan saiz setiap dagangan pada masa hadapan. |

`await start(duration_minutes=3.0)` menjalankan pemantau. (Entri menu memanggil pembalut `run_risk_manager_example()` modul.)

## Contoh senario

- **Drawdown:** mula $10,000, had 10%. Equity → $8,900 (−11%) → tutup semua 3 posisi.
- **Kerugian harian:** had 5% ($500). Hari ini −$550 (−5.5%) → tutup semua.
- **Pencegahan margin call:** tahap margin 140% < 150% → tutup untuk bebaskan margin.
- **Had posisi:** 12 terbuka > 10 → tutup semua.

## Jalankannya

```bash
cd examples
python main.py risk          # atau: riskmanager, atau item menu [14]
```

## Penggunaan minimum

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits tinggal dalam modul orchestrator (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # lebih ruang
        max_daily_loss_percent=3.0,  # had harian lebih ketat
        min_margin_level=200.0,      # penimbal margin lebih tinggi
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Kaedah API yang digunakan

- **MT5Service:** `stream_position_profits()` (teras), `get_opened_orders()`, `get_account_summary()`, `close_order()` (tutup pukal apabila dilanggar, melalui `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — digunakan hanya oleh pembantu demo yang membuka posisi ujian (orchestrator itu sendiri mengambil `service` sahaja).

## Nota

- Ini adalah perlindungan seluruh akaun — ia bertindak pada **setiap** posisi terbuka, bukan hanya yang dibukanya (kecuali pembersihan demo bagi dagangan ujiannya sendiri).
- Ambang disemak pada setiap kemas kini stream, jadi pelanggaran mencetuskan penutupan yang hampir serta-merta.
- Padankan ia dengan mana-mana orchestrator lain dalam runner anda sendiri untuk menambah jaring keselamatan.

## Lihat juga

- [Strategi — Gambaran Keseluruhan Induk](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
