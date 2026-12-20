# Obter negócios históricos (`get_deals`)

> **Método Sugar:** Recupera posições fechadas (deals) para o período especificado.

**Informações da API:**

* **Método:** `sugar.get_deals(period, from_date, to_date)`
* **Retorna:** Lista de objetos de posição fechada
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Não | `Period.TODAY` | Enum de período de tempo (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Não | `None` | Data inicial (obrigatória se period=CUSTOM) |
| `to_date` | `Optional[date]` | Não | `None` | Data final (obrigatória se period=CUSTOM) |

---

## Valor de retorno

| Tipo | Descrição |
|------|-------------|
| `List` | Lista de objetos de posição fechada (lista vazia se não houver negócios) |

---

## 🏛️ O essencial

**O que faz:**

- Busca posições fechadas do histórico
- Suporta períodos predefinidos via o enum Period
- Retorna os detalhes completos da posição (ticket, symbol, profit, commission, swap, etc.)
- Busca até 10.000 posições por solicitação

**Comportamentos-chave:**

- Usa positions_history (inclui profit/commission/swap)
- Ordenado por tempo de abertura em ordem crescente
- Retorna uma lista vazia se não houver negócios
- O período CUSTOM requer from_date e to_date

---

## ⚡ Nos bastidores

```
MT5Sugar.get_deals()
    ↓ converte o período em um intervalo de datetime
MT5Sugar._get_period_range()
    ↓ chama
MT5Service.get_positions_history()
    ↓ chama
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar converte o enum Period em um intervalo de datetime
2. O Sugar chama Service.get_positions_history() com o intervalo de datas
3. O Service encaminha para Account.positions_history()
4. O Account envia uma solicitação gRPC ao terminal
5. Retorna a lista de history_positions (até 10.000)

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Métodos de conveniência

Todos esses métodos chamam internamente `get_deals()` com períodos diferentes:

```python
# Negócios de hoje
deals = await sugar.get_deals_today()
# Igual a: await sugar.get_deals(Period.TODAY)

# Negócios de ontem
deals = await sugar.get_deals_yesterday()
# Igual a: await sugar.get_deals(Period.YESTERDAY)

# Negócios desta semana (de segunda-feira até hoje)
deals = await sugar.get_deals_this_week()
# Igual a: await sugar.get_deals(Period.THIS_WEEK)

# Negócios deste mês
deals = await sugar.get_deals_this_month()
# Igual a: await sugar.get_deals(Period.THIS_MONTH)

# Intervalo de datas customizado
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Igual a: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Quando usar

**Use `get_deals()` quando:**

- Estiver analisando o histórico de trading
- Estiver calculando estatísticas (taxa de acerto, lucro médio, etc.)
- Estiver revisando trades passados
- Estiver construindo um diário de trading

**Não use quando:**

- Precisar apenas do total de lucro (use `get_profit()`)
- Precisar das posições abertas atuais (use `get_open_positions()`)
- Precisar de dados em tempo real (estes são históricos)

---

## 🔗 Exemplos

### Exemplo 1: Negócios de hoje

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtém os negócios de hoje
    deals = await sugar.get_deals(Period.TODAY)
    # Ou: deals = await sugar.get_deals_today()

    print(f"Negócios de hoje: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Lucro: ${deal.profit:.2f}")

# Saída:
# Negócios de hoje: 5
# #123456: EURUSD 0.1 lots, Lucro: $12.50
# #123457: GBPUSD 0.05 lots, Lucro: -$3.20
```

### Exemplo 2: Desempenho desta semana

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtém os negócios desta semana
    deals = await sugar.get_deals_this_week()

    if deals:
        # Calcula as estatísticas
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Desempenho desta semana:")
        print(f"  Total de trades: {total_trades}")
        print(f"  Taxa de acerto: {win_rate:.1f}%")
        print(f"  P&L total: ${total_profit:.2f}")
```

### Exemplo 3: Análise de intervalo de datas customizado

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtém os negócios de janeiro de 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Ou: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Analisa por símbolo
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Janeiro de 2024 por símbolo:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} trades, ${profit:.2f}")
```

---

## Armadilhas comuns

**Armadilha 1: Faltar from_date/to_date para o período CUSTOM**
```python
# ERRO: CUSTOM requer datas
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Solução:** Sempre forneça datas para CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Armadilha 2: Supor que a lista nunca está vazia**
```python
# ERRO: Trava se não houver negócios
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError se estiver vazia
```

**Solução:** Verifique se a lista está vazia
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Nenhum negócio hoje")
```

**Armadilha 3: Exceder o limite de 10.000 posições**
```python
# Obtém os negócios do ano inteiro
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Retorna no máximo 10.000 posições
```

**Solução:** Divida intervalos de datas grandes
```python
# Obtém os negócios mês a mês para intervalos grandes
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## Dicas profissionais

**Dica 1: Calcule a taxa de acerto**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Taxa de acerto: {win_rate:.1f}%")
```

**Dica 2: Encontre o melhor/pior trade**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Melhor trade: #{best.ticket} ${best.profit:.2f}")
    print(f"Pior trade: #{worst.ticket} ${worst.profit:.2f}")
```

**Dica 3: Lucro médio por trade**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Média por trade: ${avg_profit:.2f}")
```

---

## 📚 Veja também

- [get_profit](get_profit.md) - Obter o lucro total do período
- [get_daily_stats](get_daily_stats.md) - Estatísticas diárias abrangentes
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Posições atuais
