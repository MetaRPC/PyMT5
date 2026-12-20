# Risk Manager Orchestrator

> Strážce účtu v reálném čase: sleduje stav účtu a **uzavře vše** ve chvíli, kdy je překročen jakýkoli rizikový limit — drawdown, denní ztráta, úroveň marže nebo počet pozic.

!!! warning "Pouze pro demonstraci — není připraveno pro produkci"
    Tento orchestrator ukazuje myšlenku strategie a API volání, která za ní stojí. Reálné nasazení vyžaduje komplexní řízení rizik, ošetření chyb, logování, monitoring a rozsáhlé testování. Spouštějte jej pouze na **demo účtu**.

→ Zdroj: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Co dělá

Zaznamená počáteční zůstatek a poté sleduje **všechny** otevřené pozice v reálném čase. Pokud je překročen jakýkoli nakonfigurovaný práh, uzavře naráz každou pozici, aby ochránil účet před nekontrolovaným drawdownem, margin cally a nadměrným pákovým efektem. Na rozdíl od ostatních orchestratorů zaujímá pohled na celý účet, nikoli řízení jedné strategie.

## Jak to funguje

1. Otevře 2 testovací pozice (BUY + SELL, `0.01` lot) pro demo.
2. Zaznamená počáteční zůstatek účtu.
3. Streamuje P/L pro všechny pozice přes `stream_position_profits()`.
4. Každých ~10 sekund vypíše: aktuální drawdown, denní P/L %, úroveň marže, počet otevřených pozic, celkové P/L.
5. **Automatická ochrana** — uzavře všechny pozice, pokud je překročen jakýkoli limit:
   - drawdown > `max_drawdown_percent`;
   - denní ztráta > `max_daily_loss_percent`;
   - úroveň marže < `min_margin_level`;
   - otevřené pozice > `max_positions`.
6. Loguje každé porušení a uzavření a poté vypíše závěrečnou rizikovou zprávu. Testovací pozice se při ukončení uklidí.

## Parametry

Konstruktor přijímá `service` a volitelné `RiskLimits`:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

Pole `RiskLimits`:

| Pole | Typ | Výchozí | Význam |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Uzavřít vše, pokud vlastní kapitál klesne o tolik oproti počátečnímu zůstatku. |
| `max_daily_loss_percent` | `float` | `5.0` | Uzavřít vše, pokud dnešní ztráta překročí tuto hodnotu. |
| `min_margin_level` | `float` | `150.0` | Uzavřít vše, pokud úroveň marže klesne pod tuto hodnotu (%). |
| `max_positions` | `int` | `10` | Uzavřít vše, pokud počet otevřených pozic překročí tuto hodnotu. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Rezervováno pro budoucí dimenzování podle jednotlivých obchodů. |

`await start(duration_minutes=3.0)` spouští monitor. (Položka menu volá wrapper `run_risk_manager_example()` daného modulu.)

## Příklady scénářů

- **Drawdown:** start $10,000, limit 10 %. Vlastní kapitál → $8,900 (−11 %) → uzavřít všechny 3 pozice.
- **Denní ztráta:** limit 5 % ($500). Dnes −$550 (−5,5 %) → uzavřít vše.
- **Prevence margin callu:** úroveň marže 140 % < 150 % → uzavřít a uvolnit marži.
- **Limit pozic:** 12 otevřených > 10 → uzavřít vše.

## Spuštění

```bash
cd examples
python main.py risk          # nebo: riskmanager, nebo položka menu [14]
```

## Minimální použití

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits se nachází v modulu orchestratoru (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # více prostoru
        max_daily_loss_percent=3.0,  # přísnější denní limit
        min_margin_level=200.0,      # vyšší rezerva marže
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Použité API metody

- **MT5Service:** `stream_position_profits()` (jádro), `get_opened_orders()`, `get_account_summary()`, `close_order()` (hromadné uzavření při překročení, přes `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — používá je pouze demo pomocník, který otevírá testovací pozice (samotný orchestrator přijímá jen `service`).

## Poznámky

- Jde o ochranu na úrovni celého účtu — zasahuje proti **každé** otevřené pozici, nejen těm, které sám otevřel (s výjimkou demo úklidu vlastních testovacích obchodů).
- Prahy se kontrolují při každé aktualizaci streamu, takže překročení spustí téměř okamžité uzavření.
- Spárujte jej s libovolným jiným orchestratorem ve vlastním runneru a přidejte tak záchrannou síť.

## Viz také

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
