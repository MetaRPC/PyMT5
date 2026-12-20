# Orchestrator Position Scaler

> Menambah volume pada posisi sedia ada pada aras harga yang dipratetapkan — sama ada **pyramiding** ke dalam pemenang atau **purata** ke dalam yang rugi — sambil menghormati had jumlah volume yang keras.

!!! warning "Demonstrasi sahaja — bukan sedia pengeluaran"
    Orchestrator ini menunjukkan idea strategi dan panggilan API di belakangnya. Penggunaan sebenar memerlukan penentuan saiz posisi yang betul, kawalan slippage, pencatatan, pemantauan, dan ujian yang menyeluruh. Jalankannya pada **akaun demo** sahaja.

→ Sumber: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Apa yang dilakukannya

Menskalakan satu posisi asas dalam langkah. Setiap kali harga mencapai aras seterusnya yang dikonfigurasi, ia menambah sekeping volume dan merekod bahawa aras itu telah tercetus (jadi ia tidak pernah berganda pada aras yang sama). Pendedahan keseluruhan sentiasa diapit kepada `max_total_volume`.

## Bagaimana ia berfungsi

1. Memilih posisi asas (membuka posisi ujian jika tiada diberikan) dan menstrim P&L-nya melalui `stream_position_profits()`.
2. Pada setiap kemas kini, mengukur keuntungan/kerugian dalam pips terhadap `scale_levels_pips` yang dikonfigurasi.
3. Apabila sesuatu aras dicapai, menambah `scale_volume_percent` daripada volume asas — selagi jumlah baharu kekal di bawah `max_total_volume` dan margin membenarkan.
4. Setiap aras tercetus **sekali**. Bar kemajuan langsung dan status berkala menunjukkan jumlah volume dan kiraan skala.

### Dua mod

- **Pyramiding** (mengikut trend): menambah pada posisi **yang menguntungkan** pada `+30/+60/+90` pips. Risiko lebih rendah, memerlukan trend sebenar.
- **Purata** (pembalikan min): menambah pada posisi **yang rugi** pada `−30/−60/−90` pips. Risiko lebih tinggi — gunakan had ketat.

## Parameter

| Parameter | Jenis | Lalai | Maksud |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Penstriman, sebut harga, ringkasan akaun. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, pembantu margin & simbol, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` atau `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Aras pip pada mana volume ditambah. |
| `scale_volume_percent` | `float` | `50.0` | Peratus volume asas ditambah setiap aras. |
| `max_total_volume` | `float` | `0.50` | Had keras pada volume gabungan (lots). |
| `update_interval_ms` | `int` | `1000` | Selang stream posisi (ms). |
| `dry_run` | `bool` | `False` | Simulasi penambahan tanpa melaksanakannya. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` menjalankan gelung. Jika `base_ticket` ditinggalkan, demo membuka posisi ujiannya sendiri.

## Contoh senario (pyramiding)

BUY EURUSD pada 1.2000, volume asas `0.10`, aras `+30/+60/+90`, tambah 50% (`0.05`) setiap aras, had `0.30`:

- harga → 1.2030 (+30p) → tambah 0.05 → jumlah 0.15
- harga → 1.2060 (+60p) → tambah 0.05 → jumlah 0.20
- harga → 1.2090 (+90p) → tambah 0.05 → jumlah 0.25

## Jalankannya

```bash
cd examples
python main.py scaler        # atau: positionscaler, atau item menu [12]
```

## Penggunaan minimum

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType tinggal dalam modul orchestrator (12_position_scaler.py)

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

## Kaedah API yang digunakan

- **MT5Service:** `stream_position_profits()` (teras), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Nota

- Sentiasa menghormati `max_total_volume`, dan menyemak margin bebas sebelum menambah.
- **Purata** menambah pada yang rugi — ia mod berisiko lebih tinggi; kekalkan `max_total_volume` ketat.
- Demo membuka 2 posisi ujian kecil, menggunakan yang pertama sebagai asas dan yang kedua sebagai sandaran, dan menutup **hanya** posisi ujiannya sendiri semasa keluar.

## Lihat juga

- [Strategi — Gambaran Keseluruhan Induk](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
