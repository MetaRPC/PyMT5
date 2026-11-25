# Orquestador Grid Trading

> Coloca órdenes stop pendientes en niveles de precio fijos alrededor del precio actual y vuelve a crear cada nivel cuando la orden se activa y se cierra, manteniendo la cuadrícula durante la ejecución.

!!! warning "Solo demostración; no está listo para producción"
    Este orquestador ilustra la idea de la estrategia y las llamadas a la API. Un sistema real requiere dimensionamiento adecuado de posiciones, control del deslizamiento, registros, supervisión y pruebas exhaustivas. Ejecútelo únicamente en una **cuenta demo**.

→ Código fuente: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Qué hace

Construye una cuadrícula de órdenes pendientes separadas por una distancia fija en pips por encima y por debajo de un precio central. Cada orden incluye un take-profit en el nivel siguiente. Cuando la orden activada se cierra por TP, crea otra orden en el nivel original para mantener la cuadrícula. Está pensado para mercados laterales u oscilantes; no garantiza resultados.

## Cómo funciona

1. Obtiene el precio actual y calcula los niveles alrededor del centro.
2. Coloca órdenes pendientes: `BUY_STOP` por encima y `SELL_STOP` por debajo en modo bidireccional.
3. Consulta los tickets de órdenes y posiciones mediante `stream_opened_tickets()`.
4. Cuando una orden se activa y se cierra por TP, vuelve a colocar una orden en ese nivel.
5. Mantiene la estructura durante `duration_minutes` y cancela las órdenes pendientes al detenerse.

### Modos

- **Hedging (bidireccional):** `BUY_STOP` arriba y `SELL_STOP` abajo; opera en ambas direcciones.
- **Directional (direccional):** solo `BUY_STOP` o solo `SELL_STOP`; sigue una dirección de mercado.

## Parámetros

| Parámetro | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Colocación de órdenes, transmisión de tickets y cotizaciones. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` para obtener puntos y dígitos. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` o `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Distancia entre niveles. |
| `levels_above` | `int` | `3` | Número de niveles por encima del centro. |
| `levels_below` | `int` | `3` | Número de niveles por debajo del centro. |
| `volume_per_level` | `float` | `0.01` | Volumen de cada orden. |
| `take_profit_pips` | `float \| None` | `None` | Distancia del TP; `None` usa `grid_step_pips`. |
| `update_interval_ms` | `int` | `1000` | Intervalo de consulta en milisegundos. |
| `dry_run` | `bool` | `False` | Simula la operación sin colocar órdenes. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` inicia el bucle.

## Ejemplo de cuadrícula

EURUSD, centro 1.2000, paso de 20 pips, 3 niveles arriba y abajo (hedging):

```text
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTRO
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Si la compra en 1.2020 se activa y cierra en su TP (1.2040), se vuelve a colocar un `BUY_STOP` en 1.2020.

## Ejecución

```bash
cd examples
python main.py grid          # también: gridtrading o la opción [13] del menú
```

## Uso mínimo

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType está en el módulo del orquestador (13_grid_trader.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])
    orch = GridTradingOrchestrator(
        service, sugar, grid_type=GridType.HEDGING,
        grid_step_pips=20.0, levels_above=3, levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)
    await account.disconnect()

asyncio.run(main())
```

## Métodos de la API utilizados

- **MT5Service:** `stream_opened_tickets()` (consulta), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Notas

- Una tendencia fuerte puede activar repetidamente órdenes del lado contrario; el modo `DIRECTIONAL` cambia la dirección operada, pero no elimina el riesgo.
- Usa `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` con `OrderSendRequest`; las órdenes pendientes se cancelan mediante `close_order()`.
- El seguimiento de tickets se basa en consultas con `stream_opened_tickets()`, no en eventos de `stream_trade_updates()`.
- Al detenerse, cancela las órdenes pendientes creadas por la cuadrícula.

## Véase también

- [Estrategias — descripción general](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [Streaming gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
