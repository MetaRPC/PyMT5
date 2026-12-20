# Grid Trading Orchestrator

> Coloca uma rede de ordens stop pendentes em passos de preço fixos em torno do preço atual e, em seguida, recria um nível sempre que sua ordem é acionada e fechada — mantendo o grid intacto durante toda a execução.

!!! warning "Apenas demonstração — não pronto para produção"
    Este orchestrator mostra a ideia da estratégia e as chamadas de API por trás dela. Uma implantação real precisa de dimensionamento de posição adequado, controle de slippage, logging, monitoramento e testes extensivos. Execute-o apenas em uma **conta demo**.

→ Fonte: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## O que faz

Monta um grid de ordens pendentes a um passo fixo em pips acima e abaixo de um preço central, cada uma com um take-profit definido para o próximo nível. À medida que as ordens acionadas fecham no seu TP, ele coloca uma nova ordem de volta naquele nível para que o grid continue funcionando — ideal para mercados laterais e oscilantes.

## Como funciona

1. Lê o preço atual e calcula os níveis do grid em torno dele (o centro).
2. Coloca ordens pendentes — `BUY_STOP` acima e `SELL_STOP` abaixo para um grid de hedging.
3. Consulta os tickets de ordens/posições via `stream_opened_tickets()`.
4. Quando a ordem de um nível é acionada e fecha no TP, coloca uma nova ordem de volta naquele nível.
5. Mantém a estrutura por `duration_minutes` e, em seguida, cancela todas as ordens pendentes no encerramento.

### Dois modos

- **Hedging** (bidirecional): `BUY_STOP` acima + `SELL_STOP` abaixo — lucra com oscilações para qualquer lado.
- **Directional** (unidirecional): apenas `BUY_STOP` ou apenas `SELL_STOP` — segue uma tendência clara, menor atividade.

## Parâmetros

| Parâmetro | Tipo | Padrão | Significado |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Colocação de ordens, stream de tickets, cotações. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` para point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` ou `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Distância entre os níveis. |
| `levels_above` | `int` | `3` | Número de níveis acima do centro. |
| `levels_below` | `int` | `3` | Número de níveis abaixo do centro. |
| `volume_per_level` | `float` | `0.01` | Volume para cada ordem. |
| `take_profit_pips` | `float \| None` | `None` | Distância do TP (`None` → usa `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Intervalo de polling (ms). |
| `dry_run` | `bool` | `False` | Simula sem colocar ordens reais. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` executa o loop.

## Grid de exemplo

EURUSD, centro 1.2000, passo de 20 pips, 3 acima / 3 abaixo (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Quando o BUY em 1.2020 é acionado e fecha no seu TP (1.2040), uma nova `BUY_STOP` é colocada de volta em 1.2020.

## Como executar

```bash
cd examples
python main.py grid          # ou: gridtrading, ou item de menu [13]
```

## Uso mínimo

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType fica no módulo do orchestrator (13_grid_trader.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Métodos de API usados

- **MT5Service:** `stream_opened_tickets()` (núcleo, polling), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Notas

- Funciona melhor em mercados **laterais**; uma tendência forte e unidirecional continuará acionando stops no lado errado (use `DIRECTIONAL` nesse caso).
- Usa `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` com `OrderSendRequest`; as ordens pendentes são canceladas via `close_order()`.
- O rastreamento de tickets é **baseado em polling** (`stream_opened_tickets()`), não o `stream_trade_updates()` baseado em eventos.
- O encerramento gracioso cancela todas as ordens pendentes que o grid criou.

## Veja também

- [Strategies — Visão Geral Mestre](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
