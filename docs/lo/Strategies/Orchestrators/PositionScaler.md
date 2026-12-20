# Orchestrator ປັບຂະໜາດ Position

> ເພີ່ມ volume ໃຫ້ position ທີ່ມີຢູ່ເມື່ອລາຄາຮອດລະດັບທີ່ກຳນົດ — ຈະ **pyramiding** ເພີ່ມກັບ position ທີ່ກຳໄລ ຫຼື **averaging** ເພີ່ມກັບ position ທີ່ຂາດທຶນ — ໂດຍຈຳກັດ volume ລວມບໍ່ໃຫ້ເກີນຄ່າສູງສຸດ.

!!! warning "ສຳລັບສາທິດເທົ່ານັ້ນ — ຍັງບໍ່ພ້ອມໃຊ້ງານຈິງ"
    orchestrator ນີ້ສາທິດແນວຄິດຂອງ strategy ແລະ API call ທີ່ໃຊ້. ກ່ອນນຳໄປໃຊ້ຈິງ ຕ້ອງຈັດການຂະໜາດ position, ຄວບຄຸມ slippage, ບັນທຶກ log, ຕິດຕາມຜົນ ແລະທົດສອບຢ່າງລະອຽດ. ໃຫ້ລອງໃນ **demo account** ເທົ່ານັ້ນ.

→ ແຫຼ່ງທີ່ມາ: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## ມັນເຮັດຫຍັງ

ຄ່ອຍໆເພີ່ມ volume ໃຫ້ position ຫຼັກທີລະຂັ້ນ. ເມື່ອລາຄາຮອດລະດັບຖັດໄປທີ່ກຳນົດ ຈະເພີ່ມ volume ບາງສ່ວນ ແລະບັນທຶກວ່າລະດັບນັ້ນຖືກໃຊ້ແລ້ວ (ຈຶ່ງບໍ່ເພີ່ມຊ້ຳຢູ່ລະດັບດຽວກັນ). ຈຳກັດ exposure ລວມໃຫ້ບໍ່ເກີນ `max_total_volume` ສະເໝີ.

## ວິທີເຮັດວຽກ

1. ເລືອກ position ຫຼັກ (ຖ້າບໍ່ໄດ້ສົ່ງມາ ຈະເປີດ position ທົດສອບ) ແລະຮັບ P&L ຜ່ານ `stream_position_profits()`.
2. ໃນແຕ່ລະການອັບເດດ ວັດແທກກຳໄລ/ຂາດທຶນເປັນ pip ທຽບກັບ `scale_levels_pips` ທີ່ກຳນົດ.
3. ເມື່ອຮອດລະດັບ ຈະເພີ່ມ volume ເທົ່າກັບ `scale_volume_percent` ຂອງ volume ຫຼັກ — ໂດຍ volume ລວມໃໝ່ຕ້ອງບໍ່ເກີນ `max_total_volume` ແລະ margin ຕ້ອງພຽງພໍ.
4. ແຕ່ລະລະດັບຈະກະຕຸ້ນພຽງ **ຄັ້ງດຽວ**. progress bar ແບບ real-time ແລະສະຖານະເປັນໄລຍະຈະສະແດງ volume ລວມ ແລະຈຳນວນຄັ້ງທີ່ເພີ່ມ.

### ມີສອງໂໝດ

- **Pyramiding** (ຕາມແນວໂນ້ມ): ເພີ່ມ volume ໃຫ້ position ທີ່ **ກຳໄລ** ເມື່ອຮອດ `+30/+60/+90` pips. ຄວາມສ່ຽງຕ່ຳກວ່າ ແຕ່ຕ້ອງມີແນວໂນ້ມຕະຫຼາດຊັດເຈນ.
- **Averaging** (ລາຄາກັບຄືນຫາຄ່າກາງ): ເພີ່ມ volume ໃຫ້ position ທີ່ **ຂາດທຶນ** ເມື່ອຮອດ `−30/−60/−90` pips. ຄວາມສ່ຽງສູງກວ່າ — ຄວນຈຳກັດຢ່າງເຂັ້ມງວດ.

## ພາຣາມິເຕີ

| ພາຣາມິເຕີ | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄວາມໝາຍ |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | ການຮັບ stream, ລາຄາສະເໜີ ແລະສະຫຼຸບຂໍ້ມູນບັນຊີ. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, helper ສຳລັບ margin ແລະ symbol, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` ຫຼື `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | ລະດັບ pip ທີ່ຈະເພີ່ມ volume. |
| `scale_volume_percent` | `float` | `50.0` | ເປີເຊັນຂອງ volume ຫຼັກທີ່ເພີ່ມໃນແຕ່ລະລະດັບ. |
| `max_total_volume` | `float` | `0.50` | ຂີດຈຳກັດຕາຍຕົວຂອງ volume ລວມ (lot). |
| `update_interval_ms` | `int` | `1000` | ໄລຍະຫ່າງຂອງ position stream (ms). |
| `dry_run` | `bool` | `False` | ຈຳລອງການເພີ່ມ volume ໂດຍບໍ່ດຳເນີນການຈິງ. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` ເລີ່ມວົງຈອນການເຮັດວຽກ. ຖ້າບໍ່ກຳນົດ `base_ticket`, ຕົວຢ່າງຈະເປີດ position ທົດສອບເອງ.

## ສະຖານະການຕົວຢ່າງ (pyramiding)

BUY EURUSD ທີ່ 1.2000, volume ຫຼັກ `0.10`, ລະດັບ `+30/+60/+90`, ເພີ່ມ 50% (`0.05`) ຕໍ່ລະດັບ, ຈຳກັດສູງສຸດ `0.30`:

- ລາຄາ → 1.2030 (+30p) → ເພີ່ມ 0.05 → ລວມ 0.15
- ລາຄາ → 1.2060 (+60p) → ເພີ່ມ 0.05 → ລວມ 0.20
- ລາຄາ → 1.2090 (+90p) → ເພີ່ມ 0.05 → ລວມ 0.25

## ວິທີເລີ່ມໃຊ້

```bash
cd examples
python main.py scaler        # ຫຼືໃຊ້ຊື່ positionscaler ຫຼືເລືອກລາຍການ [12]
```

## ຕົວຢ່າງການໃຊ້ງານແບບສັ້ນ

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType ຢູ່ໃນໂມດູນ orchestrator (12_position_scaler.py)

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

## method ຂອງ API ທີ່ໃຊ້

- **MT5Service:** `stream_position_profits()` (method ຫຼັກ), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## ໝາຍເຫດ

- ຈຳກັດຕາມ `max_total_volume` ສະເໝີ ແລະກວດ free margin ກ່ອນເພີ່ມ volume.
- **Averaging** ເພີ່ມ volume ໃຫ້ position ທີ່ຂາດທຶນ — ເປັນໂໝດທີ່ສ່ຽງກວ່າ; ຄວນຕັ້ງ `max_total_volume` ໃຫ້ຕ່ຳແລະເໝາະສົມ.
- ຕົວຢ່າງເປີດ position ທົດສອບຂະໜາດນ້ອຍ 2 ລາຍການ, ໃຊ້ລາຍການທຳອິດເປັນຫຼັກ ແລະອີກລາຍການເປັນສຳຮອງ. ເມື່ອອອກ ຈະປິດ **ສະເພາະ** position ທົດສອບທີ່ຕົນເອງເປີດໄວ້ເທົ່ານັ້ນ.

## ເບິ່ງເພີ່ມເຕີມ

- [Strategies — ພາບລວມຫຼັກ](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
