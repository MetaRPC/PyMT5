# Position Scaler Orchestrator

> Přidává objem k existující pozici na předem definovaných cenových hladinách — buď **pyramidováním** do ziskové pozice, nebo **průměrováním** do ztrátové — a přitom respektuje tvrdý strop celkového objemu.

!!! warning "Pouze demonstrace — není připraveno pro produkci"
    Tento orchestrátor ukazuje myšlenku strategie a volání API za ní. Skutečné nasazení potřebuje řádné dimenzování pozic, kontrolu skluzu, logování, monitorování a rozsáhlé testování. Spouštějte jej pouze na **demo účtu**.

→ Zdroj: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Co dělá

Škáluje jedinou základní pozici po krocích. Pokaždé, když cena dosáhne další nakonfigurované hladiny, přidá díl objemu a zaznamená, že hladina zafungovala (takže na téže hladině nikdy nezdvojuje). Celková expozice je vždy omezena na `max_total_volume`.

## Jak to funguje

1. Vybere základní pozici (otevře testovací pozice, pokud žádná není předána) a streamuje její P&L přes `stream_position_profits()`.
2. Při každé aktualizaci měří zisk/ztrátu v pipech vůči nakonfigurovaným `scale_levels_pips`.
3. Když je hladina dosažena, přidá `scale_volume_percent` základního objemu — pokud nový součet zůstane pod `max_total_volume` a marže to dovolí.
4. Každá hladina zafunguje **jednou**. Živý ukazatel průběhu a periodický stav ukazují celkový objem a počet škálování.

### Dva režimy

- **Pyramidování** (sledování trendu): přidává k **ziskovým** pozicím na `+30/+60/+90` pipech. Nižší riziko, potřebuje skutečný trend.
- **Průměrování** (návrat k průměru): přidává ke **ztrátovým** pozicím na `−30/−60/−90` pipech. Vyšší riziko — používejte přísné limity.

## Parametry

| Parametr | Typ | Výchozí | Význam |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streamování, kotace, souhrn účtu. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, pomocné metody pro marži a symboly, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` nebo `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Hladiny v pipech, na kterých se přidává objem. |
| `scale_volume_percent` | `float` | `50.0` | Procento základního objemu přidané na každou hladinu. |
| `max_total_volume` | `float` | `0.50` | Tvrdý strop na kombinovaný objem (loty). |
| `update_interval_ms` | `int` | `1000` | Interval streamu pozice (ms). |
| `dry_run` | `bool` | `False` | Simulovat přidávání bez provedení. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` spouští smyčku. Pokud je `base_ticket` vynechán, demo otevře své vlastní testovací pozice.

## Příklad scénáře (pyramidování)

BUY EURUSD na 1.2000, základní objem `0.10`, hladiny `+30/+60/+90`, přidat 50 % (`0.05`) na hladinu, strop `0.30`:

- cena → 1.2030 (+30p) → přidat 0.05 → celkem 0.15
- cena → 1.2060 (+60p) → přidat 0.05 → celkem 0.20
- cena → 1.2090 (+90p) → přidat 0.05 → celkem 0.25

## Spuštění

```bash
cd examples
python main.py scaler        # nebo: positionscaler, nebo položka nabídky [12]
```

## Minimální použití

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType žije v modulu orchestrátoru (12_position_scaler.py)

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

## Použité metody API

- **MT5Service:** `stream_position_profits()` (jádro), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Poznámky

- Vždy respektuje `max_total_volume` a před přidáním kontroluje volnou marži.
- **Průměrování** přidává ke ztrátovým pozicím — je to rizikovější režim; držte `max_total_volume` nízko.
- Demo otevře 2 malé testovací pozice, první použije jako základní a druhou jako záložní, a při ukončení zavře **pouze** své vlastní testovací pozice.

## Viz také

- [Strategie — Master Overview](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
