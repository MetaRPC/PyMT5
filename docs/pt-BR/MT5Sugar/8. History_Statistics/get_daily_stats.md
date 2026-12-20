# Obter estatísticas diárias (`get_daily_stats`)

> **Método Sugar:** Retorna estatísticas de trading abrangentes para um dia específico.

**Informações da API:**

* **Método:** `sugar.get_daily_stats(target_date)`
* **Retorna:** dataclass `DailyStats` com estatísticas completas
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Não | `None` | Data para obter as estatísticas (None = hoje) |

---

## Valor de retorno

dataclass `DailyStats` com os seguintes campos:

| Campo | Tipo | Descrição |
|-------|------|-------------|
| `date` | `date` | A data dessas estatísticas |
| `deals_count` | `int` | Número de posições fechadas |
| `profit` | `float` | Lucro/prejuízo bruto total |
| `commission` | `float` | Commission total paga |
| `swap` | `float` | Swap total (rollover) |
| `volume` | `float` | Volume total negociado em lots |

**Campo calculado:**

- `net_profit = profit + commission + swap` (calcule manualmente)

---

## 🏛️ O essencial

**O que faz:**

- Busca todas as posições fechadas do dia especificado
- Calcula estatísticas abrangentes
- Retorna um objeto DailyStats estruturado
- Inclui o detalhamento de commission e swap

**Comportamentos-chave:**

- Usa hoje por padrão se nenhuma data for especificada
- Busca até 10.000 posições
- A commission geralmente é negativa
- O swap pode ser positivo ou negativo
- Retorna as estatísticas mesmo sem negócios (tudo zerado)

---

## ⚡ Nos bastidores

```
MT5Sugar.get_daily_stats()
    ↓ converte a data em um intervalo de datetime
    ↓ chama
MT5Service.get_positions_history()
    ↓ itera sobre as posições
    ↓ soma profit, commission, swap, volume
    ↓ retorna a dataclass DailyStats
```

**Cadeia de chamadas:**

1. O Sugar converte a data em um intervalo de datetime (00:00:00 a 23:59:59)
2. O Sugar chama Service.get_positions_history() para o dia
3. O Sugar itera sobre history_positions
4. O Sugar soma: profit, commission, swap, volume
5. Retorna a dataclass DailyStats com os resultados

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Quando usar

**Use `get_daily_stats()` quando:**

- Precisar de um detalhamento diário completo
- Estiver acompanhando os custos de commission
- Estiver analisando o lucro líquido após as taxas
- Forem relatórios diários de desempenho
- For uma análise de volume

**Não use quando:**

- Precisar apenas do lucro bruto (use `get_profit()`)
- Precisar dos detalhes dos negócios (use `get_deals()`)
- Precisar de estatísticas de múltiplos dias (chame várias vezes)

---

## 🔗 Exemplos

### Exemplo 1: Estatísticas completas de hoje

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtém as estatísticas de hoje
    stats = await sugar.get_daily_stats()

    # Calcula o lucro líquido
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Relatório diário de {stats.date}:")
    print(f"  Trades: {stats.deals_count}")
    print(f"  Volume: {stats.volume} lots")
    print(f"  Lucro bruto: ${stats.profit:.2f}")
    print(f"  Commission: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Lucro líquido: ${net_profit:.2f}")

# Saída:
# Relatório diário de 2026-02-03:
#   Trades: 12
#   Volume: 1.5 lots
#   Lucro bruto: $180.50
#   Commission: $-15.30
#   Swap: $-2.10
#   Lucro líquido: $163.10
```

### Exemplo 2: Comparar vários dias

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtém os últimos 5 dias
    print("Desempenho dos últimos 5 dias:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} trades, "
              f"${net:+.2f} P&L líquido")

# Saída:
# Desempenho dos últimos 5 dias:
# 2026-02-03: 12 trades, $+163.10 P&L líquido
# 2026-02-02: 8 trades, $-45.20 P&L líquido
# 2026-02-01: 15 trades, $+220.50 P&L líquido
```

### Exemplo 3: Análise de custos

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # Calcula os custos por trade
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Análise de custos:")
        print(f"  Commission média por trade: ${avg_commission:.2f}")
        print(f"  Custos totais de trading: ${total_costs:.2f}")
        print(f"  Custos como % do lucro bruto: {costs_pct:.1f}%")
```

---

## Armadilhas comuns

**Armadilha 1: Esquecer que a commission é negativa**
```python
stats = await sugar.get_daily_stats()

# ERRO: A commission já é negativa, não subtraia de novo
net_profit = stats.profit - stats.commission  # ERRADO!

# CORRETO: A commission é negativa, então some-a
net_profit = stats.profit + stats.commission  # CERTO
```

**Armadilha 2: Não verificar deals_count**
```python
stats = await sugar.get_daily_stats()

# Calcular a média sem verificar se é zero
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError se não houver negócios
```

**Solução:** Sempre verifique deals_count primeiro
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Armadilha 3: Esperar que os dados históricos existam**
```python
# Pedir uma data anterior à existência da conta
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Retorna tudo zerado, não um erro
```

**Solução:** Verifique se os dados existem
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Nenhum trade nesta data")
```

---

## Dicas profissionais

**Dica 1: Função auxiliar para calcular o lucro líquido**
```python
def calculate_net(stats):
    """Calcula o lucro líquido a partir de DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Lucro líquido: ${net:.2f}")
```

**Dica 2: Resumo semanal**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Agrega as estatísticas semanais."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Obtém os últimos 7 dias
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Resumo semanal:")
    print(f"  Total de trades: {total_deals}")
    print(f"  Volume total: {total_volume} lots")
    print(f"  Lucro líquido: ${net_profit:.2f}")
```

**Dica 3: Cálculo do profit factor**
```python
async def profit_factor():
    """Calcula o profit factor (lucro bruto / prejuízo bruto)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Obtém este mês
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"Profit Factor: {pf:.2f}")
    else:
        print("Nenhum trade perdedor")
```

---

## 📚 Veja também

- [get_deals](get_deals.md) - Obter os negócios históricos
- [get_profit](get_profit.md) - Obter o lucro bruto do período
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Lucro flutuante
