# Strategies — Visão Geral Mestre

> Uma página para se orientar rápido: quais orchestrators acompanham o SDK PyMT5, como escolher um, como executá-lo e links para a especificação de cada estratégia.

---

!!! warning "Apenas para fins educacionais e de demonstração"
    Cada orchestrator aqui é um **exemplo de demonstração** que mostra a API do PyMT5 e serve como template para construir suas próprias estratégias. Eles **não** são sistemas de trading prontos para produção: a análise de mercado é simplificada, os controles de risco são mínimos e a lógica de execução é básica (sem tratamento de slippage, sem detecção de condições adversas).

    **Use apenas contas demo.** Antes de qualquer coisa ao vivo: entenda cada linha, faça backtest, faça forward-test em demo por bastante tempo, adicione gerenciamento de risco real e adicione monitoramento/alertas. O trading envolve risco substancial de perda; você é responsável pelas suas próprias decisões.

---

## Os orchestrators

Todos os cinco ficam em [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) e são executados a partir do menu interativo (`examples/main.py`).

| # | Estratégia | O que faz | Melhor para | Executar |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Faz o stop-loss acompanhar uma posição vencedora; fecha automaticamente trades parados/perdedores. | Deixar o lucro correr com segurança | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Adiciona volume em níveis — pyramiding ou averaging — sob um limite de volume. | Aumentar a posição durante um movimento | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Grid de ordens pendentes que recria os níveis à medida que são preenchidos. | Mercados laterais / oscilantes | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Guardião de toda a conta; fecha tudo quando um limite é violado. | Proteger a conta | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Mantém as alocações multi-símbolo nos pesos-alvo. | Portfólios multi-símbolo | `python main.py rebalancer` |

## Escolha um pelo objetivo

- **Proteger uma posição vencedora aberta** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Construir uma posição maior passo a passo** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Operar um range lateral automaticamente** → [Grid Trader](Orchestrators/GridTrader.md)
- **Impor limites de risco no nível da conta** → [Risk Manager](Orchestrators/RiskManager.md)
- **Manter vários símbolos em pesos fixos** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Como um orchestrator se encaixa no SDK

Os orchestrators ficam acima da API de três camadas — são classes Python simples que comandam `MT5Service` e `MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  loop async, transmite P&L da posição, decide, negocia
        ▼
MT5Sugar      métodos auxiliares de alto nível  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    fachada tipada        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    gRPC de baixo nível
```

Cada orchestrator é **async**, monitora posições por meio de um método de streaming (na maioria das vezes `stream_position_profits()`) e encerra de forma graciosa com `Ctrl+C` por meio de um evento de cancelamento. Veja [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) para o modelo de streaming.

## Padrão comum de execução

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) conectar
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) configurar + executar um orchestrator
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) desconectar
    await account.disconnect()

asyncio.run(main())
```

A forma mais rápida de experimentar qualquer um deles é o menu:

```bash
cd examples
python main.py              # menu interativo
python main.py trailing     # ou execute um diretamente: trailing / scaler / grid / risk / rebalancer
```

## Comportamento compartilhado

- **Seguro para demo:** cada demo abre suas próprias pequenas posições de teste e fecha **apenas essas** ao sair.
- **Pips vs points:** o tamanho do pip é derivado por símbolo (em símbolos de 3/5 dígitos, 1 pip = 10 points).
- **Dry run:** a maioria dos orchestrators aceita `dry_run=True` para registrar os trades pretendidos sem tocar na conta.
- **Parada graciosa:** `Ctrl+C` cancela o stream e limpa as ordens pendentes/posições.

---

## Documentação relacionada

- [MT5Account — Visão Geral Mestre](../MT5Account/MT5Account.Master.Overview.md) — API gRPC de baixo nível.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — métodos wrapper tipados.
- [MT5Sugar — Visão Geral Mestre](../MT5Sugar/MT5Sugar.Master.Overview.md) — métodos auxiliares de alto nível.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — assinaturas e cancelamento.
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — padrões async.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — escreva sua própria estratégia.

## Salto rápido

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
