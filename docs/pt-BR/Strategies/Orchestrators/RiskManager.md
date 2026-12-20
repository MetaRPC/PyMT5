# Risk Manager Orchestrator

> Um guardião da conta em tempo real: ele monitora a saúde da conta e **fecha tudo** no momento em que qualquer limite de risco é ultrapassado — drawdown, perda diária, nível de margem ou quantidade de posições.

!!! warning "Apenas demonstração — não pronto para produção"
    Este orchestrator mostra a ideia da estratégia e as chamadas de API por trás dela. Uma implantação real precisa de gerenciamento de risco abrangente, tratamento de erros, logging, monitoramento e testes extensivos. Execute-o apenas em uma **conta demo**.

→ Fonte: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## O que faz

Captura o saldo inicial e, em seguida, monitora **todas** as posições abertas em tempo real. Se qualquer limiar configurado for cruzado, fecha todas as posições de uma vez para proteger a conta de drawdown descontrolado, margin calls e alavancagem excessiva. Ao contrário dos outros orchestrators, ele adota uma visão de toda a conta em vez de gerenciar uma única estratégia.

## Como funciona

1. Abre 2 posições de teste (BUY + SELL, lote `0.01`) para a demonstração.
2. Registra o saldo inicial da conta.
3. Transmite o P&L de todas as posições via `stream_position_profits()`.
4. A cada ~10 segundos imprime: drawdown atual, P&L diário %, nível de margem, quantidade de posições abertas, P&L total.
5. **Proteção automática** — fecha todas as posições se qualquer limite for ultrapassado:
   - drawdown > `max_drawdown_percent`;
   - perda diária > `max_daily_loss_percent`;
   - nível de margem < `min_margin_level`;
   - posições abertas > `max_positions`.
6. Registra cada violação e fechamento e, em seguida, imprime um relatório final de risco. As posições de teste são limpas na saída.

## Parâmetros

O construtor recebe `service` e um `RiskLimits` opcional:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

Campos de `RiskLimits`:

| Campo | Tipo | Padrão | Significado |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Fecha tudo se o patrimônio líquido cair tanto assim em relação ao saldo inicial. |
| `max_daily_loss_percent` | `float` | `5.0` | Fecha tudo se a perda de hoje exceder isto. |
| `min_margin_level` | `float` | `150.0` | Fecha tudo se o nível de margem cair abaixo disto (%). |
| `max_positions` | `int` | `10` | Fecha tudo se as posições abertas excederem isto. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Reservado para dimensionamento por trade futuro. |

`await start(duration_minutes=3.0)` executa o monitor. (A entrada de menu chama o wrapper `run_risk_manager_example()` do módulo.)

## Cenários de exemplo

- **Drawdown:** começa com $10.000, limite de 10%. Patrimônio líquido → $8.900 (−11%) → fecha todas as 3 posições.
- **Perda diária:** limite de 5% ($500). Hoje −$550 (−5,5%) → fecha tudo.
- **Prevenção de margin call:** nível de margem 140% < 150% → fecha para liberar margem.
- **Limite de posições:** 12 abertas > 10 → fecha tudo.

## Como executar

```bash
cd examples
python main.py risk          # ou: riskmanager, ou item de menu [14]
```

## Uso mínimo

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits fica no módulo do orchestrator (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # mais folga
        max_daily_loss_percent=3.0,  # limite diário mais rígido
        min_margin_level=200.0,      # maior buffer de margem
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Métodos de API usados

- **MT5Service:** `stream_position_profits()` (núcleo), `get_opened_orders()`, `get_account_summary()`, `close_order()` (fechamento em massa na violação, via `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — usados apenas pelo helper de demonstração que abre as posições de teste (o próprio orchestrator recebe somente `service`).

## Notas

- Esta é uma proteção de toda a conta — ela atua sobre **todas** as posições abertas, não apenas as que ela abriu (exceto a limpeza de demonstração dos seus próprios trades de teste).
- Os limiares são verificados a cada atualização do stream, então uma violação dispara um fechamento quase imediato.
- Combine-o com qualquer outro orchestrator no seu próprio runner para adicionar uma rede de segurança.

## Veja também

- [Strategies — Visão Geral Mestre](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
