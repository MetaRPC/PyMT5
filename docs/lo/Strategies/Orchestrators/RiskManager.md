# Orchestrator ຈັດການຄວາມສ່ຽງ

> ຜູ້ເຝົ້າລະວັງບັນຊີແບບ real-time: ຕິດຕາມສະພາບບັນຊີ ແລະ **ປິດທຸກຢ່າງ** ທັນທີເມື່ອເກີນຂີດຈຳກັດຄວາມສ່ຽງລາຍການໃດໜຶ່ງ — drawdown, ຂາດທຶນລາຍວັນ, margin level ຫຼືຈຳນວນ position.

!!! warning "ສຳລັບສາທິດເທົ່ານັ້ນ — ຍັງບໍ່ພ້ອມໃຊ້ງານຈິງ"
    orchestrator ນີ້ສາທິດແນວຄິດຂອງ strategy ແລະ API call ທີ່ໃຊ້. ກ່ອນນຳໄປໃຊ້ຈິງ ຕ້ອງມີການຈັດການຄວາມສ່ຽງຢ່າງຄົບຖ້ວນ, error-handling, ບັນທຶກ log, ຕິດຕາມຜົນ ແລະທົດສອບຢ່າງລະອຽດ. ໃຫ້ລອງໃນ **demo account** ເທົ່ານັ້ນ.

→ ແຫຼ່ງທີ່ມາ: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## ມັນເຮັດຫຍັງ

ບັນທຶກ balance ເລີ່ມຕົ້ນ ແລ້ວຕິດຕາມ position ທີ່ເປີດຢູ່ **ທັງໝົດ** ແບບ real-time. ຖ້າເກີນຂີດຈຳກັດທີ່ກຳນົດໄວ້ຂໍ້ໃດໜຶ່ງ ຈະປິດທຸກ position ພ້ອມກັນ ເພື່ອປົກປ້ອງບັນຊີຈາກ drawdown ທີ່ເພີ່ມຂຶ້ນ, margin call ແລະການໃຊ້ leverage ເກີນຄວນ. ຕ່າງຈາກ orchestrator ອື່ນ ມັນເບິ່ງຄວາມສ່ຽງທັງບັນຊີ ບໍ່ໄດ້ຈັດການພຽງ strategy ດຽວ.

## ວິທີເຮັດວຽກ

1. ເປີດ position ທົດສອບ 2 ລາຍການ (BUY + SELL, `0.01` lot) ໃນ demo.
2. ບັນທຶກ balance ເລີ່ມຕົ້ນຂອງບັນຊີ.
3. ຮັບ P&L ຂອງ position ທັງໝົດຜ່ານ `stream_position_profits()`.
4. ປະມານທຸກ 10 ວິນາທີ ສະແດງ drawdown ປັດຈຸບັນ, P&L ລາຍວັນເປັນ %, margin level, ຈຳນວນ position ທີ່ເປີດ ແລະ P&L ລວມ.
5. **ປົກປ້ອງອັດຕະໂນມັດ** — ປິດ position ທັງໝົດຖ້າເກີນຂີດຈຳກັດລາຍການໃດໜຶ່ງ:
   - drawdown > `max_drawdown_percent`;
   - ຂາດທຶນລາຍວັນ > `max_daily_loss_percent`;
   - margin level < `min_margin_level`;
   - position ທີ່ເປີດ > `max_positions`.
6. ບັນທຶກການລະເມີດແລະການປິດທຸກລາຍການ ແລ້ວສະແດງລາຍງານຄວາມສ່ຽງສຸດທ້າຍ. ເມື່ອອອກ ຈະຈັດການລ້າງ position ທົດສອບ.

## ພາຣາມິເຕີ

constructor ຮັບ `service` ແລະ `RiskLimits` ທີ່ຈະສົ່ງຫຼືບໍ່ກໍໄດ້:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

field ຂອງ `RiskLimits`:

| Field | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄວາມໝາຍ |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | ປິດທັງໝົດຖ້າ equity ຫຼຸດຈາກ balance ເລີ່ມຕົ້ນເຖິງຄ່ານີ້. |
| `max_daily_loss_percent` | `float` | `5.0` | ປິດທັງໝົດຖ້າຂາດທຶນມື້ນີ້ເກີນຄ່ານີ້. |
| `min_margin_level` | `float` | `150.0` | ປິດທັງໝົດຖ້າ margin level ຕ່ຳກວ່າຄ່ານີ້ (%). |
| `max_positions` | `int` | `10` | ປິດທັງໝົດຖ້າ position ທີ່ເປີດມີຈຳນວນເກີນຄ່ານີ້. |
| `max_risk_per_trade_percent` | `float` | `2.0` | ສຳຮອງໄວ້ສຳລັບການກຳນົດຂະໜາດຄວາມສ່ຽງຕໍ່ການຊື້ຂາຍໃນອະນາຄົດ. |

`await start(duration_minutes=3.0)` ເລີ່ມຕົວຕິດຕາມ. (ລາຍການໃນເມນູເອີ້ນ wrapper `run_risk_manager_example()` ຂອງໂມດູນ.)

## ສະຖານະການຕົວຢ່າງ

- **Drawdown:** ເລີ່ມທີ່ $10,000, ກຳນົດເພດານ 10%. Equity → $8,900 (−11%) → ປິດ 3 position ທັງໝົດ.
- **ຂາດທຶນລາຍວັນ:** ເພດານ 5% ($500). ມື້ນີ້ຂາດທຶນ −$550 (−5.5%) → ປິດທັງໝົດ.
- **ປ້ອງກັນ margin call:** margin level 140% < 150% → ປິດ position ເພື່ອເພີ່ມ free margin.
- **ຈຳກັດຈຳນວນ position:** ເປີດ 12 > 10 → ປິດທັງໝົດ.

## ວິທີເລີ່ມໃຊ້

```bash
cd examples
python main.py risk          # ຫຼືໃຊ້ຊື່ riskmanager ຫຼືເລືອກລາຍການ [14]
```

## ຕົວຢ່າງການໃຊ້ງານແບບສັ້ນ

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits ຢູ່ໃນໂມດູນ orchestrator (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # ເພີ່ມຂອບເຂດໃຫ້ກວ້າງຂຶ້ນ
        max_daily_loss_percent=3.0,  # ຈຳກັດຂາດທຶນລາຍວັນໃຫ້ເຂັ້ມງວດຂຶ້ນ
        min_margin_level=200.0,      # ເພີ່ມສ່ວນກັນຊົນ margin
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## method ຂອງ API ທີ່ໃຊ້

- **MT5Service:** `stream_position_profits()` (ຫຼັກ), `get_opened_orders()`, `get_account_summary()`, `close_order()` (ປິດທັງໝົດເມື່ອເກີນຂີດຈຳກັດ ຜ່ານ `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — ໃຊ້ພຽງໃນ helper ຂອງ demo ເພື່ອເປີດ position ທົດສອບ (ຕົວ orchestrator ເອງຮັບພຽງ `service`).

## ໝາຍເຫດ

- ນີ້ແມ່ນການປົກປ້ອງທັງບັນຊີ — ມີຜົນກັບ position ທີ່ເປີດຢູ່ **ທຸກລາຍການ**, ບໍ່ແມ່ນພຽງ position ທີ່ມັນເປີດ (ຍົກເວັ້ນຕອນ demo ລ້າງການຊື້ຂາຍທົດສອບຂອງຕົນເອງ).
- ກວດ threshold ໃນທຸກການອັບເດດ stream, ດັ່ງນັ້ນຖ້າເກີນຄ່າຈະສັ່ງປິດເກືອບທັນທີ.
- ນຳໄປໃຊ້ຄູ່ກັບ orchestrator ອື່ນໃນ runner ຂອງທ່ານເພື່ອເພີ່ມຕາຂ່າຍຄວາມປອດໄພ.

## ເບິ່ງເພີ່ມເຕີມ

- [Strategies — ພາບລວມຫຼັກ](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [ປັບຂະໜາດ Position](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
