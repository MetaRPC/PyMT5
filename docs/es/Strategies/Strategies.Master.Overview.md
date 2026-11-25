# Estrategias — descripción general

> Guía rápida de los orquestadores incluidos en el SDK de PyMT5: qué hace cada uno, cómo elegirlo y cómo ejecutarlo.

!!! warning "Solo con fines educativos y de demostración"
    Los orquestadores son **ejemplos de demostración** y plantillas para crear estrategias propias. No son sistemas listos para producción: el análisis de mercado es simplificado, los controles de riesgo son mínimos y la ejecución no contempla deslizamiento ni condiciones adversas.

    **Utilícelos únicamente en cuentas demo.** Antes de operar en real, comprenda cada línea, realice pruebas retrospectivas y prospectivas prolongadas en demo, incorpore controles de riesgo y configure supervisión y alertas. Operar implica un riesgo considerable de pérdida; cada usuario es responsable de sus decisiones.

---

## Orquestadores disponibles

Los cinco ejemplos están en [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) y se ejecutan desde el menú interactivo (`examples/main.py`).

| N.º | Estrategia | Función | Adecuada para | Comando |
| --- | --- | --- | --- | --- |
| 11 | [Trailing Stop](Orchestrators/TrailingStop.md) | Sigue el precio con el stop-loss y cierra operaciones que se estancan o pierden. | Dejar correr las ganancias con un stop | `python main.py trailing` |
| 12 | [Position Scaler](Orchestrators/PositionScaler.md) | Añade volumen en niveles, con un límite total. | Aumentar una posición gradualmente | `python main.py scaler` |
| 13 | [Grid Trader](Orchestrators/GridTrader.md) | Mantiene una cuadrícula de órdenes pendientes y repone los niveles ejecutados. | Mercados laterales u oscilantes | `python main.py grid` |
| 14 | [Risk Manager](Orchestrators/RiskManager.md) | Supervisa la cuenta y cierra posiciones si se supera un límite de riesgo. | Vigilar el riesgo de toda la cuenta | `python main.py risk` |
| 15 | [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md) | Ajusta la cartera de varios símbolos a sus ponderaciones objetivo. | Carteras con varios símbolos | `python main.py rebalancer` |

## Elegir según el objetivo

- **Proteger una posición abierta con ganancias:** [Trailing Stop](Orchestrators/TrailingStop.md).
- **Aumentar una posición por etapas:** [Position Scaler](Orchestrators/PositionScaler.md).
- **Operar automáticamente dentro de un rango lateral:** [Grid Trader](Orchestrators/GridTrader.md).
- **Aplicar límites de riesgo a toda la cuenta:** [Risk Manager](Orchestrators/RiskManager.md).
- **Mantener varios símbolos con ponderaciones objetivo:** [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md).

## Cómo encajan en el SDK

Los orquestadores son clases Python asíncronas que utilizan `MT5Service` y `MT5Sugar` sobre la API de tres capas:

```text
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  bucle asíncrono, seguimiento de P&L, decisiones y operaciones
        ▼
MT5Sugar      utilidades de alto nivel (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    fachada tipada (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    gRPC de bajo nivel
```

Cada orquestador supervisa posiciones mediante una transmisión (normalmente `stream_position_profits()`) y gestiona la interrupción con `Ctrl+C` usando un evento de cancelación. Consulte [Administración de streaming gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md).

## Patrón básico de ejecución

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

    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)
    await account.disconnect()

asyncio.run(main())
```

Para probarlos rápidamente desde el menú:

```bash
cd examples
python main.py              # menú interactivo
python main.py trailing     # también: scaler / grid / risk / rebalancer
```

## Comportamiento común

- Las demostraciones abren posiciones de prueba y, al terminar, cierran las posiciones que ellas mismas crearon.
- El tamaño del pip se calcula por símbolo; en símbolos de 3 o 5 dígitos, normalmente 1 pip = 10 puntos.
- La mayoría admite `dry_run=True` para registrar las acciones previstas sin enviar órdenes.
- La parada con `Ctrl+C` cancela la transmisión y limpia las órdenes o posiciones pendientes según el ejemplo.

## Documentación relacionada

- [MT5Account — descripción general](../MT5Account/MT5Account.Master.Overview.md) — API gRPC de bajo nivel.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — métodos de la capa tipada.
- [MT5Sugar — descripción general](../MT5Sugar/MT5Sugar.Master.Overview.md) — utilidades de alto nivel.
- [Streaming gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — suscripciones y cancelación.
- [Síncrono y asíncrono](../All_Guides/SYNC_VS_ASYNC.md) — patrones asíncronos.
- [Sandbox de UserCode](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — cómo escribir una estrategia propia.

## Acceso rápido

- [Trailing Stop](Orchestrators/TrailingStop.md) · [Position Scaler](Orchestrators/PositionScaler.md) · [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md) · [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
