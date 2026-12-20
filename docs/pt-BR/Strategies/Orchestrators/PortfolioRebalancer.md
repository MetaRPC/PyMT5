# Portfolio Rebalancer Orchestrator

> Mantém um portfólio multi-símbolo nos seus pesos-alvo. Ele dimensiona as posições a partir do patrimônio líquido da conta, acompanha a participação de cada símbolo e negocia para trazer as alocações de volta sempre que elas se desviam além de um limiar.

!!! warning "Apenas demonstração — não pronto para produção"
    Este orchestrator mostra a ideia da estratégia e as chamadas de API por trás dela. Uma implantação real precisa de dimensionamento de posição adequado, controle de slippage, logging, monitoramento e testes extensivos. Execute-o apenas em uma **conta demo**.

→ Fonte: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## O que faz

Mantém uma alocação-alvo entre vários símbolos (por exemplo, EURUSD 40% / GBPUSD 30% / USDJPY 30%). Ele calcula o volume certo para cada alvo a partir do patrimônio líquido atual, abre as posições e, em seguida, monitora a participação de cada símbolo no patrimônio líquido. Quando um símbolo se desvia além de `rebalance_threshold`, ele negocia para restaurar os alvos.

## Como funciona

1. Lê o patrimônio líquido da conta e calcula os volumes por símbolo a partir das porcentagens-alvo.
   *(por exemplo, patrimônio líquido $9.600 → EURUSD 40% ≈ 0,64 lote, GBPUSD 30% ≈ 0,48 lote)*
2. Abre as posições do portfólio (uma por alvo).
3. Transmite o P&L via `stream_position_profits()` e recalcula a participação atual de cada símbolo.
4. Quando o desvio de qualquer símbolo excede `rebalance_threshold`, dispara um rebalance — reduz os símbolos acima do peso, aumenta os que estão abaixo do peso.
5. Executa por `duration_minutes` e, em seguida, fecha todas as posições do portfólio na saída.

## Parâmetros

| Parâmetro | Tipo | Padrão | Significado |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming e cotações. |
| `sugar` | `MT5Sugar` | — | Informações da conta, posições, informações de símbolo, abertura/fechamento. |
| `targets` | `list[PortfolioTarget]` | — | Alocação-alvo (veja abaixo). |
| `rebalance_threshold` | `float` | `5.0` | Desvio % mínimo que dispara um rebalance. |
| `check_interval_ms` | `int` | `5000` | Com que frequência reverificar a alocação (ms). |
| `dry_run` | `bool` | `False` | Registra os rebalances sem executá-los. |

Campos de `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` ou `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` executa o loop.

## Cenário de exemplo

Alvo EURUSD 40% / GBPUSD 30% / USDJPY 30%. Após o preço se mover: EURUSD desvia para 50% (+10%), GBPUSD e USDJPY para 25% cada (−5%). Rebalance → reduz EURUSD, aumenta GBPUSD e USDJPY → de volta a 40/30/30.

## Como executar

```bash
cd examples
python main.py rebalancer    # ou: portfolio, ou item de menu [15]
```

## Uso mínimo

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget fica no módulo do orchestrator (15_portfolio_rebalancer.py)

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

## Métodos de API usados

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (fechando posições via `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Notas

- Os volumes são calculados a partir do patrimônio líquido e das porcentagens-alvo, então as posições de demonstração podem ser bem grandes (frequentemente 0,5–1,0 lote cada); aplica-se um teto de segurança de 5,0 lotes.
- A demonstração é **compatível com DEMO**: usa uma estimativa simples de margem (≈ $6.000 por lote) e pula `order_check()` / `order_calc_margin()`.
- Todas as posições do portfólio são fechadas automaticamente quando a execução termina.

## Veja também

- [Strategies — Visão Geral Mestre](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
