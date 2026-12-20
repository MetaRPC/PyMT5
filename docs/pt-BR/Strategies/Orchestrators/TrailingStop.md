# Trailing Stop Orchestrator

> Gerenciamento automatizado de trailing stop-loss com fechamento automático inteligente. Abre posições de teste, as acompanha em tempo real e move o stop-loss para mais perto do preço a fim de travar o lucro — ao mesmo tempo em que corta posições que empacam ou perdem.

!!! warning "Apenas demonstração — não pronto para produção"
    Este orchestrator mostra a ideia da estratégia e as chamadas de API por trás dela. Uma implantação real precisa de dimensionamento de posição adequado, controle de slippage, logging, monitoramento e testes extensivos. Execute-o apenas em uma **conta demo**.

→ Código-fonte: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## O que faz

Mantém um stop-loss de proteção acompanhando (trailing) uma posição lucrativa de modo que, uma vez que o preço reverta, você fique com a maior parte do ganho em vez de devolvê-lo por inteiro. Também impõe duas saídas de segurança: um teto rígido de perda e um timeout do tipo "não deu certo a tempo".

Ele gerencia **apenas as posições que ele próprio abriu** (rastreadas por ticket), então deixa o resto da sua conta intocado.

## Como funciona

1. Abre automaticamente 2 posições de teste (BUY + SELL, `0.01` lote cada).
2. Transmite o P&L ao vivo delas via `stream_position_profits()` a cada segundo.
3. **Verificações de fechamento automático** (a cada atualização):
   - perda excede `max_loss_pips` → fecha imediatamente;
   - lucro não atingiu `activation_profit_pips` dentro de `max_wait_minutes` → fecha.
4. **Ativação do trailing** (lucro ≥ `activation_profit_pips`):
   - o stop começa a seguir o preço a `trail_distance_pips` atrás dele;
   - o stop só se move na direção favorável (nunca afrouxa).
5. Imprime um status detalhado com temporizadores de contagem regressiva a cada 30 segundos.
6. Roda por `duration_minutes` e depois imprime um resumo com o P&L total.

## Parâmetros

| Parâmetro | Tipo | Padrão | Significado |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Fachada tipada usada para streaming, cotações e `modify_order`. |
| `sugar` | `MT5Sugar` | — | Métodos auxiliares de alto nível (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Distância mantida entre o preço e o stop quando o trailing está ativo. |
| `activation_profit_pips` | `float` | `30.0` | Lucro mínimo antes de o trailing ser ligado. |
| `update_interval_ms` | `int` | `1000` | Com que frequência o stream de posição reporta (ms). |
| `symbols` | `list \| None` | `None` | Restringe a estes símbolos (`None` = todos). |
| `dry_run` | `bool` | `False` | Registra as ações pretendidas sem modificar ordens. |
| `max_wait_minutes` | `float` | `2.0` | Fecha automaticamente se o trailing nunca ativar dentro deste tempo. |
| `max_loss_pips` | `float` | `50.0` | Fecha automaticamente quando a perda excede este valor. |
| `managed_tickets` | `list \| None` | `None` | Gerencia apenas estes tickets (`None` = todas as posições). |

`await start(duration_minutes=3.0, cancellation_event=None)` executa o loop.

## Cenário de exemplo

BUY EURUSD em 1.2000 — trailing de 20 pips, ativação de 30 pips, perda máxima de 50 pips, espera máxima de 2 min.

- **Lucrativo:** preço → 1.2040 (+40p) ativa o trailing, SL definido em 1.2020. Preço → 1.2060 (+60p), SL → 1.2040. Preço reverte para 1.2038 → SL em 1.2040 é acionado = **+40 pips travados**.
- **Sem ativação:** preço oscila ±10p por 2 minutos (nunca chega a +30p) → fechamento automático em torno do break-even.
- **Perda grande:** preço cai para 1.1950 (−50p) → fechamento automático no teto de perda.

## Execute

```bash
cd examples
python main.py trailing      # ou: trailingstop, ou item de menu [11]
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
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Métodos de API usados

- **MT5Service:** `stream_position_profits()` (núcleo), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Notas

- Move o stop **apenas** na direção favorável — trava o lucro, nunca amplia o risco.
- O tamanho do pip é derivado por símbolo: em símbolos de 3/5 dígitos, 1 pip = 10 points.
- O streaming (1 s) mantém a latência baixa; `Ctrl+C` dispara um encerramento gracioso por meio do evento de cancelamento.
- `dry_run=True` registra cada modify/close pretendido sem tocar na conta — use-o para observar a lógica com segurança.

## Veja também

- [Strategies — Visão Geral Mestre](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
