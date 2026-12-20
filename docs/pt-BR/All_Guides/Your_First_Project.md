# Seu Primeiro Projeto em 10 Minutos (Python)

> **Início Rápido Prático** - Construa um script PyMT5 pequeno e completo: conecte-se, leia uma cotação, opere com dimensionamento por risco e gere um relatório.

---

## Passo 0: Obtenha Sua Chave de API

Para se conectar aos endpoints do MetaRPC (`mt5.mrpc.pro:443`), obtenha sua chave de API:

1. Registre-se gratuitamente em [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Gere seu token de API no seu painel em [https://mrpc.pro/my](https://mrpc.pro/my).
3. Mantenha o token à mão — forneça-o através da variável de ambiente `MRPC_API_KEY` (ou passe o valor literal `TRIAL` para uma primeira olhada sem chave).

Defina a variável no seu shell antes de executar o script:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="seu_token_aqui"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "seu_token_aqui"
```

Você também precisa de uma conta **demo** do MT5 (login / senha / servidor, por exemplo `MetaQuotes-Demo`) — consulte [MT5 para Iniciantes](MT5_For_Beginners.md) para criar uma.

---

## Passo 1: Configure Seu Projeto

O SDK de três camadas (`MT5Account` → `MT5Service` → `MT5Sugar`) vem junto com o repositório, então clone-o e instale o cliente de baixo nível:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Crie `main.py` na raiz do repositório. Toda chamada é assíncrona, então o script inteiro roda dentro de `asyncio.run(...)`.

---

## Passo 2: Conecte-se

O PyMT5 é organizado em **três camadas** que você pode combinar livremente — a de baixo nível `MT5Account` (gRPC puro), a de nível intermediário `MT5Service` (objetos tipados) e a de alto nível `MT5Sugar` (métodos auxiliares de uma linha). Este projeto utiliza a camada amigável **Sugar**, que envolve as outras duas:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Cria o cliente de baixo nível (o id de sessão é gerado e anexado automaticamente).
    account = MT5Account(
        user=591129415,                  # seu login do MT5
        password="sua_senha",
        grpc_server="mt5.mrpc.pro:443",  # o endereço do gateway MetaRPC
    )

    # Envolve-o em Service + Sugar, com um símbolo padrão para cada método auxiliar.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Conecta pelo nome do broker/cluster (usa as credenciais acima).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("conectado?", sugar.is_connected())
```

> Prefere não deixar segredos fixos no código? Leia `user` / `password` de variáveis de ambiente e passe sua chave de API através de `MRPC_API_KEY` (ou `TRIAL` para um teste rápido sem chave). Consulte [Getting Started → Chave de API](GETTING_STARTED.md).

---

## Passo 3: Observe o Mercado

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` retorna um `PriceInfo` com `.bid`, `.ask`, `.spread` (ask − bid, em unidades de preço) e `.time`.

---

## Passo 4: Opere com Dimensionamento por Risco

Deixe o SDK dimensionar a posição para você — arrisque 1% do saldo sobre um stop de 20 pips, com um alvo de 40 pips:

```python
    # Dimensiona uma operação: arrisca 1% do saldo sobre um stop de 20 pips.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Verificação prévia antes de enviar qualquer coisa ao broker.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Não é possível operar: {reason}")

    # BUY a mercado com SL/TP expressos em pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"aberta #{ticket} com {lots} lots")
```

`can_open_position()` retorna uma tupla `(can_open, reason)`; `buy_market_with_pips()` retorna o **ticket da posição**.

---

## Passo 5: Gerencie e Gere Relatórios

```python
    print("posições abertas:", await sugar.count_open_positions())
    print("P/L flutuante:", await sugar.get_total_profit())

    # Arrumação para a demo — fecha tudo o que abrimos.
    await sugar.close_all_positions()

    # Resumo diário, direto do histórico de posições.
    stats = await sugar.get_daily_stats()
    print(f"hoje: {stats.deals_count} negócios, líquido {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` retorna quantas posições ele fechou; `get_daily_stats()` retorna um `DailyStats` com `.deals_count`, `.profit`, `.volume`, `.commission` e `.swap`.

---

## Passo 6: Execute

```bash
python main.py
```

Você deverá ver o indicador de conexão, a cotação ao vivo, o ticket aberto e o resumo diário, por exemplo:

```
conectado? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
aberta #123456789 com 0.5 lots
posições abertas: 1
P/L flutuante: -0.17
hoje: 1 negócios, líquido -0.02
```

---

## 🚀 Para Onde Ir Agora

Parabéns! Você construiu um ciclo completo de conectar → cotar → operar → relatar. A seguir:

- Transmita preços ao vivo → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**.
- Loops de estratégia → **[Visão Geral das Estratégias](../Strategies/Strategies.Master.Overview.md)**.
- Cada método auxiliar → **[API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 métodos + 7 propriedades).
- API completa do terminal → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 métodos).
