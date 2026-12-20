# Position Scaler Orchestrator

> Adiciona volume a uma posição existente em níveis de preço predefinidos — fazendo **pyramiding** em uma posição vencedora ou **averaging** em uma perdedora — enquanto respeita um teto rígido de volume total.

!!! warning "Apenas demonstração — não pronto para produção"
    Este orchestrator mostra a ideia da estratégia e as chamadas de API por trás dela. Uma implantação real precisa de dimensionamento de posição adequado, controle de slippage, logging, monitoramento e testes extensivos. Execute-o apenas em uma **conta demo**.

→ Código-fonte: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## O que faz

Escala uma única posição-base em etapas. Cada vez que o preço atinge o próximo nível configurado, ele adiciona uma fatia de volume e registra que o nível foi disparado (de modo que nunca dobra no mesmo nível). A exposição total é sempre limitada a `max_total_volume`.

## Como funciona

1. Escolhe uma posição-base (abre posições de teste se nenhuma for passada) e transmite o P&L dela via `stream_position_profits()`.
2. A cada atualização, mede lucro/perda em pips em relação aos `scale_levels_pips` configurados.
3. Quando um nível é atingido, adiciona `scale_volume_percent` do volume-base — desde que o novo total permaneça abaixo de `max_total_volume` e a margem permita.
4. Cada nível dispara **uma vez**. Uma barra de progresso ao vivo e um status periódico mostram o volume total e a contagem de escalas.

### Dois modos

- **Pyramiding** (seguir tendência): adiciona a posições **lucrativas** em `+30/+60/+90` pips. Menor risco, precisa de uma tendência real.
- **Averaging** (reversão à média): adiciona a posições **perdedoras** em `−30/−60/−90` pips. Maior risco — use limites estritos.

## Parâmetros

| Parâmetro | Tipo | Padrão | Significado |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming, cotações, resumo da conta. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, métodos auxiliares de margem e símbolo, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` ou `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Níveis em pips nos quais adicionar volume. |
| `scale_volume_percent` | `float` | `50.0` | Percentual do volume-base adicionado por nível. |
| `max_total_volume` | `float` | `0.50` | Teto rígido do volume combinado (lotes). |
| `update_interval_ms` | `int` | `1000` | Intervalo do stream de posição (ms). |
| `dry_run` | `bool` | `False` | Simula as adições sem executar. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` executa o loop. Se `base_ticket` for omitido, a demo abre suas próprias posições de teste.

## Cenário de exemplo (pyramiding)

BUY EURUSD em 1.2000, volume-base `0.10`, níveis `+30/+60/+90`, adiciona 50% (`0.05`) por nível, teto `0.30`:

- preço → 1.2030 (+30p) → adiciona 0.05 → total 0.15
- preço → 1.2060 (+60p) → adiciona 0.05 → total 0.20
- preço → 1.2090 (+90p) → adiciona 0.05 → total 0.25

## Execute

```bash
cd examples
python main.py scaler        # ou: positionscaler, ou item de menu [12]
```

## Uso mínimo

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType fica no módulo do orchestrator (12_position_scaler.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Métodos de API usados

- **MT5Service:** `stream_position_profits()` (núcleo), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Notas

- Sempre respeita `max_total_volume` e verifica a margem livre antes de adicionar.
- **Averaging** adiciona a perdedoras — é o modo de maior risco; mantenha `max_total_volume` apertado.
- A demo abre 2 pequenas posições de teste, usa a primeira como base e a segunda como backup, e fecha **apenas** suas próprias posições de teste ao sair.

## Veja também

- [Strategies — Visão Geral Mestre](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
