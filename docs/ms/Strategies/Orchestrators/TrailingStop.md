# Orchestrator Trailing Stop

> Pengurusan trailing stop-loss automatik dengan auto-tutup bijak. Membuka posisi ujian, memerhatikannya secara masa nyata, dan menggerakkan stop-loss lebih dekat dengan harga untuk mengunci keuntungan — sambil memotong posisi yang terhenti atau rugi.

!!! warning "Demonstrasi sahaja — bukan sedia pengeluaran"
    Orchestrator ini menunjukkan idea strategi dan panggilan API di belakangnya. Penggunaan sebenar memerlukan penentuan saiz posisi yang betul, kawalan slippage, pencatatan, pemantauan, dan ujian yang menyeluruh. Jalankannya pada **akaun demo** sahaja.

→ Sumber: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Apa yang dilakukannya

Memastikan stop-loss perlindungan mengekori di belakang posisi yang menguntungkan supaya, apabila harga berbalik, anda mengekalkan sebahagian besar keuntungan dan bukannya memulangkan semuanya. Ia juga menguatkuasakan dua jalan keluar keselamatan: had kerugian keras, dan tamat masa "tidak menjadi tepat pada masanya".

Ia menguruskan **hanya posisi yang dibukanya** (dijejak mengikut tiket), jadi ia membiarkan baki akaun anda tidak tersentuh.

## Bagaimana ia berfungsi

1. Membuka 2 posisi ujian secara automatik (BUY + SELL, `0.01` lot setiap satu).
2. Menstrim P&L langsung untuknya melalui `stream_position_profits()` setiap saat.
3. **Semakan auto-tutup** (setiap kemas kini):
   - kerugian melebihi `max_loss_pips` → tutup serta-merta;
   - keuntungan belum mencapai `activation_profit_pips` dalam `max_wait_minutes` → tutup.
4. **Pengaktifan trailing** (keuntungan ≥ `activation_profit_pips`):
   - stop mula mengikut harga pada `trail_distance_pips` di belakangnya;
   - stop hanya bergerak dalam arah yang menguntungkan (ia tidak pernah longgar).
5. Mencetak status terperinci dengan pemasa kira detik setiap 30 saat.
6. Berjalan selama `duration_minutes`, kemudian mencetak ringkasan dengan jumlah P&L.

## Parameter

| Parameter | Jenis | Lalai | Maksud |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Fasad bertaip digunakan untuk penstriman, sebut harga dan `modify_order`. |
| `sugar` | `MT5Sugar` | — | Pembantu peringkat tinggi (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Jarak dikekalkan antara harga dan stop apabila trailing aktif. |
| `activation_profit_pips` | `float` | `30.0` | Keuntungan minimum sebelum trailing dihidupkan. |
| `update_interval_ms` | `int` | `1000` | Kekerapan stream posisi melapor (ms). |
| `symbols` | `list \| None` | `None` | Hadkan kepada simbol ini (`None` = semua). |
| `dry_run` | `bool` | `False` | Catat tindakan yang dihasratkan tanpa mengubah suai order. |
| `max_wait_minutes` | `float` | `2.0` | Auto-tutup jika trailing tidak pernah aktif dalam masa ini. |
| `max_loss_pips` | `float` | `50.0` | Auto-tutup apabila kerugian melebihi ini. |
| `managed_tickets` | `list \| None` | `None` | Hanya urus tiket ini (`None` = setiap posisi). |

`await start(duration_minutes=3.0, cancellation_event=None)` menjalankan gelung.

## Contoh senario

BUY EURUSD pada 1.2000 — trail 20 pips, pengaktifan 30 pips, kerugian maksimum 50 pips, tunggu maksimum 2 min.

- **Menguntungkan:** harga → 1.2040 (+40p) mengaktifkan trailing, SL ditetapkan ke 1.2020. Harga → 1.2060 (+60p), SL → 1.2040. Harga berbalik ke 1.2038 → SL pada 1.2040 tercetus = **+40 pips dikunci**.
- **Tiada pengaktifan:** harga berayun ±10p selama 2 minit (tidak pernah mencapai +30p) → auto-tutup sekitar pulang modal.
- **Kerugian besar:** harga jatuh ke 1.1950 (−50p) → auto-tutup pada had kerugian.

## Jalankannya

```bash
cd examples
python main.py trailing      # atau: trailingstop, atau item menu [11]
```

## Penggunaan minimum

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Kaedah API yang digunakan

- **MT5Service:** `stream_position_profits()` (teras), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Nota

- Menggerakkan stop **hanya** dalam arah yang menguntungkan — ia mengunci keuntungan, tidak pernah meluaskan risiko.
- Saiz pip diperoleh setiap simbol: pada simbol 3/5 digit 1 pip = 10 points.
- Penstriman (1 s) memastikan latensi rendah; `Ctrl+C` mencetuskan penutupan anggun melalui event pembatalan.
- `dry_run=True` mencatat setiap modify/close yang dihasratkan tanpa menyentuh akaun — gunakannya untuk memerhatikan logik dengan selamat.

## Lihat juga

- [Strategi — Gambaran Keseluruhan Induk](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [Penstriman gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
