# Orkestrator Position Scaler

> Menambah volume ke posisi yang sudah ada pada level harga yang telah ditentukan — baik **pyramiding** ke posisi yang menang maupun **averaging** ke posisi yang kalah — sambil tetap menghormati batas keras total volume.

!!! warning "Hanya demonstrasi — belum siap produksi"
    Orkestrator ini menunjukkan ide strategi dan panggilan API di baliknya. Deployment nyata membutuhkan position sizing yang tepat, kontrol slippage, logging, monitoring, serta pengujian ekstensif. Jalankan hanya pada **akun demo**.

→ Sumber: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Apa yang dilakukannya

Menskalakan satu posisi dasar secara bertahap. Setiap kali harga mencapai level berikutnya yang dikonfigurasi, ia menambah sepotong volume dan mencatat bahwa level tersebut telah terpicu (sehingga tidak pernah menggandakan pada level yang sama). Total eksposur selalu dibatasi pada `max_total_volume`.

## Cara kerjanya

1. Memilih posisi dasar (membuka posisi uji jika tidak ada yang diteruskan) dan mengalirkan P&L-nya melalui `stream_position_profits()`.
2. Pada setiap pembaruan, mengukur keuntungan/kerugian dalam pips terhadap `scale_levels_pips` yang dikonfigurasi.
3. Ketika sebuah level tercapai, menambah `scale_volume_percent` dari volume dasar — selama total baru tetap di bawah `max_total_volume` dan margin mengizinkan.
4. Setiap level terpicu **sekali**. Bilah progres langsung dan status berkala menunjukkan total volume dan jumlah skala.

### Dua mode

- **Pyramiding** (mengikuti tren): menambah ke posisi yang **menguntungkan** pada `+30/+60/+90` pips. Risiko lebih rendah, membutuhkan tren yang nyata.
- **Averaging** (mean-reversion): menambah ke posisi yang **merugi** pada `−30/−60/−90` pips. Risiko lebih tinggi — gunakan batas yang ketat.

## Parameter

| Parameter | Type | Default | Makna |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming, kuotasi, ringkasan akun. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, helper margin & simbol, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` atau `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Level pip tempat menambah volume. |
| `scale_volume_percent` | `float` | `50.0` | Persen volume dasar yang ditambahkan per level. |
| `max_total_volume` | `float` | `0.50` | Batas keras volume gabungan (lots). |
| `update_interval_ms` | `int` | `1000` | Interval stream posisi (ms). |
| `dry_run` | `bool` | `False` | Mensimulasikan penambahan tanpa mengeksekusi. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` menjalankan loop. Jika `base_ticket` dihilangkan, demo membuka posisi ujinya sendiri.

## Contoh skenario (pyramiding)

BUY EURUSD pada 1.2000, volume dasar `0.10`, level `+30/+60/+90`, tambah 50% (`0.05`) per level, batas `0.30`:

- harga → 1.2030 (+30p) → tambah 0.05 → total 0.15
- harga → 1.2060 (+60p) → tambah 0.05 → total 0.20
- harga → 1.2090 (+90p) → tambah 0.05 → total 0.25

## Menjalankannya

```bash
cd examples
python main.py scaler        # atau: positionscaler, atau item menu [12]
```

## Penggunaan minimal

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType berada di modul orkestrator (12_position_scaler.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Metode API yang digunakan

- **MT5Service:** `stream_position_profits()` (inti), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Catatan

- Selalu menghormati `max_total_volume`, dan memeriksa margin bebas sebelum menambah.
- **Averaging** menambah ke posisi yang merugi — ini adalah mode berisiko lebih tinggi; jaga `max_total_volume` tetap ketat.
- Demo membuka 2 posisi uji kecil, menggunakan yang pertama sebagai dasar dan yang kedua sebagai cadangan, dan menutup **hanya** posisi ujinya sendiri saat keluar.

## Lihat juga

- [Strategi — Ikhtisar Utama](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
