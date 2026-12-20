## order_history — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método assíncrono de baixo nível `order_history()` para recuperar **dados históricos de trading para um intervalo de tempo determinado** e realizar **análise personalizada de trades** no lado do cliente.

Neste cenário, o método é usado como fonte de dados crus para calcular:

* número de trades vencedores
* número de trades perdedores
* taxa de acerto (win rate)
* lucro e prejuízo totais

Toda a lógica analítica é implementada no código do usuário.

---

## Assinatura do método

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* O método é assíncrono e chamado com `await`
* `from_dt` / `to_dt` definem o intervalo de tempo para a recuperação do histórico
* `items_per_page=0` desativa a paginação e retorna todos os dados de uma vez
* O método retorna os registros históricos sem qualquer análise

---

## 🧩 Exemplo de código — Análise de trades vencedores vs. perdedores

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analisa trades vencedores vs. perdedores"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("Estatísticas de trading:")
    print(f"  Total de trades: {total_trades}")
    print(f"  Vitórias: {wins} ({win_rate:.1f}%)")
    print(f"  Derrotas: {losses}")
    print(f"  Lucro das vitórias: ${total_win_profit:.2f}")
    print(f"  Prejuízo das derrotas: ${total_loss_profit:.2f}")
    print(f"  Lucro líquido: ${result['net_profit']:+.2f}")

    return result
```

Este exemplo demonstra um fluxo completo de análise em nível de usuário construído sobre dados históricos crus.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Chamando o método order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

Nesta etapa:

* uma única solicitação assíncrona é realizada
* o servidor retorna todos os registros históricos dentro do intervalo de tempo determinado
* nenhuma filtragem, agregação ou classificação é aplicada

O resultado representa **dados históricos crus de trading**.

---

### 2️⃣ Inicializando contadores e acumuladores

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Essas variáveis fazem parte da lógica do usuário:

* a API não rastreia estatísticas de vitórias/derrotas
* todos os contadores são inicializados manualmente

---

### 3️⃣ Iterando pelos registros históricos

```python
for item in data.history_data:
```

`history_data` é uma lista de registros do histórico.

Cada registro pode representar entidades diferentes (ordens, deals, etc.), então o código do usuário deve decidir o que processar.

---

### 4️⃣ Filtrando apenas os deals executados

```python
if item.history_deal:
```

Neste exemplo:

* apenas os deals executados são analisados
* os registros sem um deal são ignorados

Essa regra de filtragem é inteiramente definida pelo usuário.

---

### 5️⃣ Classificando os trades por lucro

```python
profit = item.history_deal.profit
```

O valor do profit é então classificado:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

A API não define o que constitui uma vitória ou uma derrota.

---

### 6️⃣ Calculando as estatísticas finais

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Todos os cálculos estatísticos são realizados no código do usuário, incluindo o tratamento de casos extremos.

---

### 7️⃣ Construindo o objeto de resultado

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

O resultado analítico final é uma construção puramente do lado do cliente.

---

## O papel do método de baixo nível

Fronteira clara de responsabilidade:

**`order_history()`**:

* recupera os registros históricos de trading
* filtra por intervalo de tempo
* oferece suporte a ordenação e paginação
* não analisa nem agrega os dados

**Código do usuário**:

* seleciona quais registros processar
* define a lógica de vitória/derrota
* calcula as estatísticas
* produz a saída analítica

---

## Resumo

Este exemplo ilustra o padrão habitual de trabalho com dados históricos:

> **recuperar histórico cru → filtrar registros → analisar resultados → construir estatísticas**

O método `order_history()` fornece acesso aos dados históricos, enquanto toda a lógica analítica e de tomada de decisão permanece do lado do usuário.
