# Orquestador Risk Manager

> Supervisor de la cuenta en tiempo real: vigila su estado y cierra todas las posiciones cuando se supera cualquiera de los límites definidos, como drawdown, pérdida diaria, nivel de margen o número de posiciones.

!!! warning "Solo demostración; no está listo para producción"
    Este orquestador ilustra una idea y las llamadas a la API. Un sistema real requiere controles de riesgo completos, manejo de errores, registros, supervisión y pruebas exhaustivas. Ejecútelo únicamente en una **cuenta demo**.

→ Código fuente: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Qué hace

Registra el saldo inicial y supervisa todas las posiciones abiertas. Si se supera un umbral configurado, intenta cerrar todas las posiciones para limitar el drawdown, las llamadas de margen y el exceso de apalancamiento. A diferencia de los demás orquestadores, supervisa la cuenta completa, no una sola estrategia.

## Cómo funciona

1. La demostración abre dos posiciones pequeñas de prueba (compra y venta, `0.01` lotes cada una).
2. Registra el saldo inicial de la cuenta.
3. Recibe el P&L de todas las posiciones mediante `stream_position_profits()`.
4. Aproximadamente cada 10 segundos muestra el drawdown actual, el P&L diario porcentual, el nivel de margen, el número de posiciones abiertas y el P&L total.
5. Si se supera un límite, intenta cerrar todas las posiciones:
   - drawdown > `max_drawdown_percent`;
   - pérdida diaria > `max_daily_loss_percent`;
   - nivel de margen < `min_margin_level`;
   - posiciones abiertas > `max_positions`.
6. Registra las infracciones y los cierres, y muestra un informe final. Al salir, limpia las posiciones de prueba propias.

## Parámetros

El constructor recibe `service` y un objeto opcional `RiskLimits`:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```


Campos de `RiskLimits`:

| Campo | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Umbral de caída del patrimonio respecto del saldo inicial que activa el cierre. |
| `max_daily_loss_percent` | `float` | `5.0` | Umbral de pérdida diaria que activa el cierre. |
| `min_margin_level` | `float` | `150.0` | Nivel de margen mínimo porcentual; por debajo se activa el cierre. |
| `max_positions` | `int` | `10` | Número máximo de posiciones abiertas antes de activar el cierre. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Reservado para dimensionamiento futuro por operación. |

`await start(duration_minutes=3.0)` inicia la supervisión. La opción del menú llama al wrapper `run_risk_manager_example()` del módulo.

## Ejemplos de escenarios

- **Drawdown:** saldo inicial de 10.000 USD, límite del 10 %. Si el patrimonio cae a 8.900 USD (−11 %), intenta cerrar todas las posiciones.
- **Pérdida diaria:** límite del 5 % (500 USD). Una pérdida diaria de 550 USD (−5,5 %) activa el cierre.
- **Nivel de margen:** 140 % por debajo del mínimo de 150 % activa el cierre para intentar liberar margen.
- **Número de posiciones:** 12 posiciones superan el límite de 10.

Son ejemplos ilustrativos; el precio de ejecución y el resultado del cierre pueden variar.

## Ejecución

```bash
cd examples
python main.py risk          # también: riskmanager o la opción [14] del menú
```


## Uso mínimo

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits está en el módulo del orquestador (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    limits = RiskLimits(
        max_drawdown_percent=15.0,
        max_daily_loss_percent=3.0,
        min_margin_level=200.0,
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)
    await account.disconnect()

asyncio.run(main())
```


## Métodos de la API utilizados

- **MT5Service:** `stream_position_profits()` (principal), `get_opened_orders()`, `get_account_summary()`, `close_order()` (cierre colectivo mediante `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` se utilizan únicamente en el helper de demostración para abrir posiciones de prueba; el orquestador recibe solo `service`.

## Notas

- La protección abarca toda la cuenta: puede actuar sobre posiciones que no abrió este orquestador. La limpieza de la demostración cierra únicamente sus propias posiciones de prueba.
- Los umbrales se comprueban en cada actualización de la transmisión; esto no garantiza que el cierre sea instantáneo ni que pueda ejecutarse al precio esperado.
- Puede combinarse con otro orquestador en un runner propio como capa adicional de supervisión, pero no sustituye controles de riesgo completos.

## Véase también

- [Estrategias — descripción general](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
