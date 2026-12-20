# Orchestrator ປັບສົມດຸນ Portfolio

> ຮັກສາສັດສ່ວນຂອງ portfolio ຫຼາຍ symbol ໃຫ້ຕາມເປົ້າໝາຍ. ຄຳນວນຂະໜາດ position ຈາກ equity ຂອງບັນຊີ, ຕິດຕາມສັດສ່ວນຂອງແຕ່ລະ symbol ແລະຊື້ຂາຍເພື່ອປັບສັດສ່ວນກັບຄືນ ເມື່ອສັດສ່ວນຫ່າງຈາກເປົ້າໝາຍເກີນຄ່າທີ່ກຳນົດ.

!!! warning "ສຳລັບສາທິດເທົ່ານັ້ນ — ຍັງບໍ່ພ້ອມໃຊ້ງານຈິງ"
    orchestrator ນີ້ສາທິດແນວຄິດຂອງ strategy ແລະ API call ທີ່ໃຊ້. ກ່ອນນຳໄປໃຊ້ຈິງ ຕ້ອງຈັດການຂະໜາດ position, ຄວບຄຸມ slippage, ບັນທຶກ log, ຕິດຕາມຜົນ ແລະທົດສອບຢ່າງລະອຽດ. ໃຫ້ລອງໃນ **demo account** ເທົ່ານັ້ນ.

→ ແຫຼ່ງທີ່ມາ: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## ມັນເຮັດຫຍັງ

ຮັກສາການຈັດສັນສັດສ່ວນຕາມເປົ້າໝາຍຂອງຫຼາຍ symbol (ເຊັ່ນ EURUSD 40% / GBPUSD 30% / USDJPY 30%). ຄຳນວນ volume ທີ່ເໝາະສົມສຳລັບແຕ່ລະເປົ້າໝາຍຈາກ equity ປັດຈຸບັນ, ເປີດ position ແລ້ວຕິດຕາມສັດສ່ວນ equity ຂອງແຕ່ລະ symbol. ເມື່ອສັດສ່ວນຂອງ symbol ຫ່າງຈາກເປົ້າໝາຍເກີນ `rebalance_threshold`, ຈະຊື້ຂາຍເພື່ອປັບກັບໄປຕາມເປົ້າໝາຍ.

## ວິທີເຮັດວຽກ

1. ອ່ານ equity ຂອງບັນຊີ ແລະຄຳນວນ volume ຂອງແຕ່ລະ symbol ຈາກເປີເຊັນເປົ້າໝາຍ.
   *(ເຊັ່ນ equity $9,600 → EURUSD 40% ≈ 0.64 lot, GBPUSD 30% ≈ 0.48 lot)*
2. ເປີດ position ຕາມ portfolio (ໜຶ່ງ position ຕໍ່ໜຶ່ງເປົ້າໝາຍ).
3. ຮັບ P&L ຜ່ານ `stream_position_profits()` ແລະຄຳນວນສັດສ່ວນປັດຈຸບັນຂອງແຕ່ລະ symbol ຄືນ.
4. ເມື່ອສັດສ່ວນຂອງ symbol ໃດໜຶ່ງຫ່າງຈາກເປົ້າໝາຍເກີນ `rebalance_threshold`, ຈະປັບສົມດຸນ — ຫຼຸດສັດສ່ວນຂອງ symbol ທີ່ເກີນ ແລະເພີ່ມໃຫ້ symbol ທີ່ຂາດ.
5. ເຮັດວຽກຕາມ `duration_minutes`, ແລ້ວປິດ position ທັງໝົດໃນ portfolio ເມື່ອອອກ.

## ພາຣາມິເຕີ

| ພາຣາມິເຕີ | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄວາມໝາຍ |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | ການຮັບ stream ແລະລາຄາສະເໜີ. |
| `sugar` | `MT5Sugar` | — | ຂໍ້ມູນບັນຊີ, position, ຂໍ້ມູນ symbol ແລະການເປີດ/ປິດ. |
| `targets` | `list[PortfolioTarget]` | — | ສັດສ່ວນທີ່ຕ້ອງການ (ເບິ່ງດ້ານລຸ່ມ). |
| `rebalance_threshold` | `float` | `5.0` | ຄ່າຄວາມຫ່າງຂັ້ນຕ່ຳຈາກເປົ້າໝາຍ (%) ທີ່ຈະກະຕຸ້ນການປັບສົມດຸນ. |
| `check_interval_ms` | `int` | `5000` | ຄວາມຖີ່ໃນການກວດສັດສ່ວນຄືນ (ms). |
| `dry_run` | `bool` | `False` | ບັນທຶກການປັບສົມດຸນໂດຍບໍ່ດຳເນີນການຈິງ. |

field ຂອງ `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` ຫຼື `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` ເລີ່ມວົງຈອນການເຮັດວຽກ.

## ສະຖານະການຕົວຢ່າງ

ເປົ້າໝາຍ: EURUSD 40% / GBPUSD 30% / USDJPY 30%. ຫຼັງລາຄາປ່ຽນ: EURUSD ເພີ່ມເປັນ 50% (+10%), ສ່ວນ GBPUSD ແລະ USDJPY ເຫຼືອ 25% ແຕ່ລະລາຍການ (−5%). ປັບສົມດຸນ → ຫຼຸດ EURUSD, ເພີ່ມ GBPUSD ແລະ USDJPY → ກັບໄປເປັນ 40/30/30.

## ວິທີເລີ່ມໃຊ້

```bash
cd examples
python main.py rebalancer    # ຫຼືໃຊ້ຊື່ portfolio ຫຼືເລືອກລາຍການ [15]
```

## ຕົວຢ່າງການໃຊ້ງານແບບສັ້ນ

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget ຢູ່ໃນໂມດູນ orchestrator (15_portfolio_rebalancer.py)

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

## method ຂອງ API ທີ່ໃຊ້

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (ປິດ position ຜ່ານ `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## ໝາຍເຫດ

- ຄຳນວນ volume ຈາກ equity ແລະເປີເຊັນເປົ້າໝາຍ, ດັ່ງນັ້ນ position ໃນ demo ອາດມີຂະໜາດຄ່ອນຂ້າງໃຫຍ່ (ມັກຈະ 0.5–1.0 lot ຕໍ່ລາຍການ); ກຳນົດເພດານຄວາມປອດໄພໄວ້ທີ່ 5.0 lot.
- ຕົວຢ່າງນີ້ **ໃຊ້ກັບ DEMO ໄດ້**: ໃຊ້ການປະເມີນ margin ແບບງ່າຍ (ປະມານ $6,000 ຕໍ່ lot) ແລະຂ້າມ `order_check()` / `order_calc_margin()`.
- ເມື່ອຈົບການເຮັດວຽກ ຈະປິດ position ທັງໝົດໃນ portfolio ອັດຕະໂນມັດ.

## ເບິ່ງເພີ່ມເຕີມ

- [Strategies — ພາບລວມຫຼັກ](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
