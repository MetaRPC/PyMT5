# Orquestador Portfolio Rebalancer

> Mantiene una cartera de varios símbolos cerca de sus ponderaciones objetivo. Calcula los volúmenes a partir del patrimonio de la cuenta, supervisa la proporción de cada símbolo y opera cuando la asignación se desvía más allá del umbral configurado.

!!! warning "Solo demostración; no está listo para producción"
    Este orquestador ilustra una idea y las llamadas a la API. Un sistema real necesita dimensionamiento adecuado, control del deslizamiento, registros, supervisión y pruebas exhaustivas. Ejecútelo únicamente en una **cuenta demo**.

→ Código fuente: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Qué hace

Mantiene una asignación objetivo entre varios símbolos, por ejemplo EURUSD 40 %, GBPUSD 30 % y USDJPY 30 %. Calcula el volumen aproximado de cada posición usando el patrimonio actual, abre las posiciones y supervisa el peso de cada símbolo. Si una ponderación se desvía más de `rebalance_threshold`, reduce o aumenta las posiciones para acercarse a los objetivos.

## Cómo funciona

1. Lee el patrimonio de la cuenta y calcula los volúmenes según los porcentajes objetivo.
   *(Por ejemplo, con un patrimonio de 9.600 USD: EURUSD 40 % ≈ 0,64 lotes y GBPUSD 30 % ≈ 0,48 lotes.)*
2. Abre una posición por cada objetivo.
3. Recibe el P&L mediante `stream_position_profits()` y vuelve a calcular el peso actual de cada símbolo.
4. Si una desviación supera `rebalance_threshold`, reduce las posiciones con ponderación excesiva y aumenta las que están por debajo del objetivo.
5. Se ejecuta durante `duration_minutes` y al terminar cierra las posiciones de la cartera creadas por la demostración.

## Parámetros

| Parámetro | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Transmisión y cotizaciones. |
| `sugar` | `MT5Sugar` | — | Datos de cuenta y posiciones, información de símbolos y operaciones de apertura/cierre. |
| `targets` | `list[PortfolioTarget]` | — | Asignación objetivo (véase abajo). |
| `rebalance_threshold` | `float` | `5.0` | Desviación mínima porcentual que activa el rebalanceo. |
| `check_interval_ms` | `int` | `5000` | Frecuencia de comprobación, en milisegundos. |
| `dry_run` | `bool` | `False` | Registra los rebalanceos previstos sin ejecutarlos. |

Campos de `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` o `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` inicia el bucle.

## Ejemplo

Objetivos: EURUSD 40 %, GBPUSD 30 % y USDJPY 30 %. Tras un movimiento de precios, EURUSD pasa a 50 % (+10 puntos porcentuales), y GBPUSD y USDJPY quedan en 25 % cada uno (−5 puntos). El ejemplo reduce EURUSD y aumenta GBPUSD y USDJPY para acercarse de nuevo a 40/30/30. El rebalanceo no garantiza recuperar pérdidas ni mantener exactamente esas proporciones.

## Ejecución

```bash
cd examples
python main.py rebalancer    # también: portfolio o la opción [15] del menú
```


## Uso mínimo

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget está en el módulo del orquestador (15_portfolio_rebalancer.py)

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
        service, sugar, targets=targets, rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)
    await account.disconnect()

asyncio.run(main())
```


## Métodos de la API utilizados

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (cierre de posiciones mediante `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Notas

- El volumen se calcula a partir del patrimonio y los porcentajes objetivo. Las posiciones de demostración pueden ser grandes; el ejemplo aplica un límite de seguridad de 5,0 lotes.
- La demostración es compatible con cuentas demo y usa una estimación sencilla del margen (≈ 6.000 USD por lote); omite `order_check()` y `order_calc_margin()`.
- Al terminar, cierra las posiciones de cartera que abrió.

## Véase también

- [Estrategias — descripción general](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
