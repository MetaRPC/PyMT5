# Orquestador Trailing Stop

> Gestiona automáticamente el stop-loss móvil y el cierre de posiciones. Abre posiciones de prueba, las supervisa en tiempo real y acerca el stop-loss al precio para proteger ganancias, además de cerrar posiciones que se estancan o acumulan pérdidas.

!!! warning "Solo demostración; no está listo para producción"
    Este orquestador ilustra una idea y las llamadas a la API. Un sistema real necesita dimensionamiento adecuado, control del deslizamiento, registros, supervisión y pruebas exhaustivas. Ejecútelo únicamente en una **cuenta demo**.

→ Código fuente: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Qué hace

Mantiene un stop-loss de protección detrás de una posición rentable para conservar parte de la ganancia si el precio se revierte. También aplica dos condiciones de salida: un límite máximo de pérdida y un tiempo máximo de espera para que la operación alcance la ganancia de activación.

Administra únicamente las posiciones que abrió y cuyo ticket registró; las posiciones restantes de la cuenta quedan fuera de su seguimiento.

## Cómo funciona

1. Abre automáticamente dos posiciones pequeñas de prueba (compra y venta, `0.01` lotes cada una).
2. Recibe su P&L en tiempo real mediante `stream_position_profits()` cada segundo.
3. En cada actualización comprueba las salidas automáticas:
   - si la pérdida supera `max_loss_pips`, intenta cerrar la posición;
   - si no alcanza `activation_profit_pips` antes de `max_wait_minutes`, intenta cerrarla.
4. Cuando la ganancia llega a `activation_profit_pips`, empieza a seguir el precio a una distancia de `trail_distance_pips`. El stop solo se mueve a favor de la operación; nunca se aleja para ampliar el riesgo.
5. Muestra el estado y los temporizadores aproximadamente cada 30 segundos.
6. Se ejecuta durante `duration_minutes` y después presenta un resumen del P&L.

## Parámetros

| Parámetro | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Fachada tipada para transmisiones, cotizaciones y `modify_order`. |
| `sugar` | `MT5Sugar` | — | Utilidades de alto nivel: `buy_market`, `close_position`, `get_symbol_info`. |
| `trail_distance_pips` | `float` | `20.0` | Distancia entre el precio y el stop cuando el trailing está activo. |
| `activation_profit_pips` | `float` | `30.0` | Ganancia mínima para activar el trailing. |
| `update_interval_ms` | `int` | `1000` | Intervalo de actualización de la transmisión, en milisegundos. |
| `symbols` | `list \| None` | `None` | Limita la supervisión a estos símbolos; `None` significa todos. |
| `dry_run` | `bool` | `False` | Registra las acciones previstas sin modificar órdenes. |
| `max_wait_minutes` | `float` | `2.0` | Cierra si el trailing no se activa dentro de este plazo. |
| `max_loss_pips` | `float` | `50.0` | Umbral de pérdida que activa el cierre. |
| `managed_tickets` | `list \| None` | `None` | Limita la gestión a estos tickets; `None` significa todas las posiciones supervisadas. |

`await start(duration_minutes=3.0, cancellation_event=None)` inicia el bucle.

## Ejemplo

Compra de EURUSD en 1.2000; trailing a 20 pips, activación a 30 pips, pérdida máxima de 50 pips y espera máxima de 2 minutos:

- **Operación rentable:** a 1.2040 (+40 pips) se activa el trailing y el stop se fija en 1.2020. A 1.2060 (+60 pips), el stop avanza a 1.2040. Una reversión puede activar el stop; la ejecución real puede diferir del nivel previsto.
- **Sin activación:** si el precio oscila ±10 pips durante 2 minutos sin alcanzar +30, se intenta cerrar la posición.
- **Pérdida elevada:** una caída a 1.1950 (−50 pips) activa el cierre según el límite configurado.

## Ejecución

```bash
cd examples
python main.py trailing      # también: trailingstop o la opción [11] del menú
```


## Uso mínimo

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
        service, sugar, trail_distance_pips=20.0,
        activation_profit_pips=30.0, max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)
    await account.disconnect()

asyncio.run(main())
```


## Métodos de la API utilizados

- **MT5Service:** `stream_position_profits()` (principal), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Notas

- El stop solo avanza en la dirección favorable y no amplía el riesgo de forma intencional; la ejecución y el deslizamiento pueden afectar al resultado.
- El tamaño del pip se calcula por símbolo; en símbolos de 3 o 5 dígitos, normalmente 1 pip = 10 puntos.
- La transmisión (1 s) busca reducir la latencia. `Ctrl+C` inicia una parada ordenada mediante el evento de cancelación.
- `dry_run=True` registra las modificaciones y cierres previstos sin tocar la cuenta; sirve para observar la lógica.

## Véase también

- [Estrategias — descripción general](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [Streaming gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
