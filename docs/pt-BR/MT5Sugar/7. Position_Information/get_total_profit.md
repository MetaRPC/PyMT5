# Obter Lucro Flutuante Total (`get_total_profit`)

> **Método Sugar:** Retorna o lucro/prejuízo não realizado total de todas as posições abertas.

**Informações da API:**

* **Método:** `sugar.get_total_profit()`
* **Retorna:** Floating P&L total como float
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Parâmetros de Entrada

Nenhum

---

## Valor de Retorno

| Tipo | Descrição |
|------|-------------|
| `float` | Lucro/prejuízo flutuante total na moeda da conta (positivo = lucro, negativo = prejuízo) |

---

## 🏛️ Fundamentos

**O que faz:**

- Soma o lucro/prejuízo de todas as posições abertas
- Retorna o P&L não realizado total
- Retorna 0.0 se não houver posições
- Calculado na moeda da conta (USD, EUR, etc.)

**Comportamentos principais:**

- Inclui TODAS as posições abertas
- Positivo = lucro total
- Negativo = prejuízo total
- Retorna 0.0 se não houver posições (não None)
- Apenas floating P&L (não realizado)

---

## ⚡ Nos Bastidores

```
MT5Sugar.get_total_profit()
    ↓ chama
MT5Service.get_opened_orders(sort_mode=0)
    ↓ soma todos os valores pos.profit
    ↓ retorna o total
```

**Cadeia de chamadas:**

1. Sugar chama Service.get_opened_orders()
2. Sugar itera por position_infos
3. Soma pos.profit de cada posição
4. Retorna a soma total

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Quando Usar

**Use `get_total_profit()` quando:**

- Monitorar o desempenho geral da conta
- Gerenciamento de risco (fechar tudo se o prejuízo for alto demais)
- Acompanhamento diário de lucro/prejuízo
- Limites de P&L para toda a conta

**Não use quando:**

- Precisar do lucro de um símbolo específico (use `get_profit_by_symbol()`)
- Precisar do lucro realizado (use os métodos de histórico)
- Precisar da propriedade de lucro flutuante (use `get_floating_profit()`)

---

## 🔗 Exemplos

### Exemplo 1: Verificação Básica de P&L

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtém o lucro total
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Lucro total: ${total:.2f}")
    elif total < 0:
        print(f"Prejuízo total: ${abs(total):.2f}")
    else:
        print("Zero a zero ou sem posições")
```

### Exemplo 2: Stop Loss para Todas as Posições

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # Fecha tudo se o prejuízo exceder $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"P&L atual: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Prejuízo máximo atingido (${total_profit:.2f}), fechando todas as posições")
            closed = await sugar.close_all_positions()
            print(f"Fechadas {closed} posições")
            break

        await asyncio.sleep(5)
```

### Exemplo 3: Alvo de Lucro

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Abre várias posições
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Monitorando para ${target_profit} de lucro total...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Alvo atingido: ${total:.2f}")

            # Fecha tudo e garante o lucro
            await sugar.close_all_positions()
            break

        print(f"Atual: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Armadilhas Comuns

**Armadilha 1: Confundir com a propriedade floating_profit**
```python
# Ambos fazem a mesma coisa, mas com sintaxe diferente
total1 = await sugar.get_total_profit()      # Método
total2 = await sugar.get_floating_profit()   # Também é método (Account_Properties)

# Use get_floating_profit() do grupo Account_Properties
```

**Armadilha 2: Esperar None em vez de 0**
```python
# Retorna 0.0 se não houver posições, não None
profit = await sugar.get_total_profit()

if profit:  # 0.0 é falsy, mas válido
    print("Tem lucro/prejuízo")
```

**Solução:** Compare explicitamente
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("Sem P&L ou sem posições")
```

**Armadilha 3: Usar para o lucro realizado**
```python
# ERRO: get_total_profit() mostra apenas as posições ABERTAS
# O lucro das posições fechadas não é incluído
profit = await sugar.get_total_profit()
# Este é apenas o lucro flutuante (não realizado)
```

**Solução:** Use os métodos de histórico para o lucro realizado
```python
# Lucro flutuante (posições abertas)
floating = await sugar.get_total_profit()

# Lucro realizado (fechadas hoje)
# realized = await sugar.get_profit_today()

print(f"Flutuante: ${floating:.2f}")
# print(f"Realizado: ${realized:.2f}")
```

---

## Dicas Profissionais

**Dica 1: Calcular a porcentagem de lucro**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Floating P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Dica 2: Comparar com a margem utilizada**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Retorno sobre a margem: {return_on_margin:+.2f}%")
```

**Dica 3: Registrar as mudanças de lucro**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Registra se a mudança for >= $1
            print(f"P&L mudou: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Veja Também

- [get_profit_by_symbol](get_profit_by_symbol.md) - Lucro de um símbolo específico
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Igual a get_total_profit
- [get_open_positions](get_open_positions.md) - Obtém todas as posições
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Fecha todas
