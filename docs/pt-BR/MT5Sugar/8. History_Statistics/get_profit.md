# Obter lucro histórico (`get_profit`)

> **Método Sugar:** Calcula o lucro/prejuízo realizado total para o período especificado.

**Informações da API:**

* **Método:** `sugar.get_profit(period, from_date, to_date)`
* **Retorna:** Lucro total como float
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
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
| `float` | Lucro/prejuízo realizado total na moeda da conta (positivo = lucro, negativo = prejuízo) |

---

## 🏛️ O essencial

**O que faz:**

- Busca as posições fechadas do período
- Soma o campo profit de todos os negócios
- Retorna o P&L realizado total
- Retorna 0.0 se não houver negócios

**Comportamentos-chave:**

- Apenas posições fechadas (lucro realizado)
- Inclui tanto lucros quanto prejuízos
- NÃO subtrai commission/swap (use `get_daily_stats` para o valor líquido)
- Retorna 0.0 se não houver negócios (não None)

---

## ⚡ Nos bastidores

```
MT5Sugar.get_profit()
    ↓ chama
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ soma order.profit de todos os negócios
    ↓ retorna o total
```

**Cadeia de chamadas:**

1. O Sugar chama get_deals() para buscar as posições
2. O Sugar soma o campo order.profit de todas as posições
3. Retorna a soma total

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Chama get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Métodos de conveniência

Todos esses métodos chamam internamente `get_profit()` com períodos diferentes:

```python
# Lucro de hoje
profit = await sugar.get_profit_today()
# Igual a: await sugar.get_profit(Period.TODAY)

# Lucro desta semana (de segunda-feira até hoje)
profit = await sugar.get_profit_this_week()
# Igual a: await sugar.get_profit(Period.THIS_WEEK)

# Lucro deste mês
profit = await sugar.get_profit_this_month()
# Igual a: await sugar.get_profit(Period.THIS_MONTH)

# Intervalo de datas customizado
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Quando usar

**Use `get_profit()` quando:**

- For uma verificação rápida do lucro do período
- Estiver acompanhando o desempenho diário/semanal/mensal
- Estiver comparando a lucratividade entre períodos
- Forem relatórios de desempenho

**Não use quando:**

- Precisar dos detalhes dos negócios (use `get_deals()`)
- Precisar do detalhamento de commission/swap (use `get_daily_stats()`)
- Precisar do lucro flutuante (use `get_total_profit()`)

---

## 🔗 Exemplos

### Exemplo 1: Desempenho de hoje

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtém o lucro de hoje
    profit = await sugar.get_profit(Period.TODAY)
    # Ou: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Lucro de hoje: ${profit:.2f}")
    elif profit < 0:
        print(f"Prejuízo de hoje: ${abs(profit):.2f}")
    else:
        print("Empate ou sem trades hoje")

# Saída:
# Lucro de hoje: $125.50
```

### Exemplo 2: Acompanhamento do progresso semanal

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtém o lucro desta semana
    weekly = await sugar.get_profit_this_week()

    # Obtém o saldo para calcular o percentual
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Desempenho desta semana:")
    print(f"  Lucro: ${weekly:.2f}")
    print(f"  Retorno: {weekly_pct:+.2f}%")
```

### Exemplo 3: Comparação mensal

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Compara os últimos 3 meses
    months = [
        ("Janeiro", date(2024, 1, 1), date(2024, 1, 31)),
        ("Fevereiro", date(2024, 2, 1), date(2024, 2, 29)),
        ("Março", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Desempenho mensal:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Saída:
# Desempenho mensal:
#   Janeiro: $+250.30
#   Fevereiro: $-45.20
#   Março: $+180.50
```

---

## Armadilhas comuns

**Armadilha 1: Confundir com o lucro flutuante**
```python
# get_profit() = lucro REALIZADO (posições fechadas)
realized = await sugar.get_profit_today()

# get_total_profit() = lucro FLUTUANTE (posições abertas)
floating = await sugar.get_total_profit()

# São diferentes!
print(f"Realizado: ${realized:.2f}")
print(f"Flutuante: ${floating:.2f}")
```

**Armadilha 2: Esperar None em vez de 0**
```python
# Retorna 0.0 se não houver trades, não None
profit = await sugar.get_profit_today()

if profit:  # 0.0 é falsy, mas é válido
    print("Houve lucro/prejuízo")
```

**Solução:** Compare explicitamente
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Lucro: ${profit:.2f}")
elif profit < 0:
    print(f"Prejuízo: ${abs(profit):.2f}")
else:
    print("Sem trades ou empate")
```

**Armadilha 3: Não considerar commission/swap**
```python
# get_profit() soma apenas o campo order.profit
# Não subtrai commission e swap separadamente
profit = await sugar.get_profit_today()
# Este é o lucro bruto, não o líquido
```

**Solução:** Use get_daily_stats para o detalhamento
```python
stats = await sugar.get_daily_stats()
print(f"Lucro bruto: ${stats.total_profit:.2f}")
print(f"Commission: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Lucro líquido: ${stats.net_profit:.2f}")
```

---

## Dicas profissionais

**Dica 1: Meta de lucro diária**
```python
# Define a meta de lucro diária
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Meta atingida: ${profit:.2f}")

    # Para de operar pelo resto do dia
    await sugar.close_all_positions()
```

**Dica 2: Compare hoje com ontem**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Hoje: ${today:.2f}")
print(f"Ontem: ${yesterday:.2f}")
print(f"Variação: ${change:+.2f}")
```

**Dica 3: Lucro por dia da semana**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Calcula o lucro médio por dia da semana."""
    from collections import defaultdict

    # Obtém os dados do último mês
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=seg, 6=dom
        by_weekday[weekday].append(deal.profit)

    days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} média")
```

---

## 📚 Veja também

- [get_deals](get_deals.md) - Obter os negócios históricos (posições)
- [get_daily_stats](get_daily_stats.md) - Estatísticas diárias abrangentes com commission/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Lucro flutuante (posições abertas)
