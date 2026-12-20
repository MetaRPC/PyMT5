# Obter Lucro por Símbolo (`get_profit_by_symbol`)

> **Método Sugar:** Retorna o lucro/prejuízo não realizado total de um símbolo específico.

**Informações da API:**

* **Método:** `sugar.get_profit_by_symbol(symbol)`
* **Retorna:** Floating P&L total do símbolo como float
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 Parâmetros de Entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sim | - | Símbolo de trading (ex.: "EURUSD") |

---

## Valor de Retorno

| Tipo | Descrição |
|------|-------------|
| `float` | Floating P&L total do símbolo na moeda da conta (positivo = lucro, negativo = prejuízo) |

---

## 🏛️ Fundamentos

**O que faz:**

- Soma o lucro/prejuízo de todas as posições do símbolo especificado
- Retorna o P&L não realizado total daquele símbolo
- Retorna 0.0 se não houver posições para o símbolo
- Calculado na moeda da conta

**Comportamentos principais:**

- Correspondência de símbolo sensível a maiúsculas/minúsculas
- Inclui posições BUY e SELL
- Retorna 0.0 se não houver posições correspondentes
- Apenas floating P&L (não realizado)

---

## ⚡ Nos Bastidores

```
MT5Sugar.get_profit_by_symbol()
    ↓ chama
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtra por símbolo
    ↓ soma pos.profit onde pos.symbol == symbol
    ↓ retorna o total
```

**Cadeia de chamadas:**

1. Sugar chama Service.get_opened_orders()
2. Sugar filtra position_infos por símbolo
3. Soma pos.profit das posições correspondentes
4. Retorna a soma total (0.0 se não houver correspondências)

**Arquivos relacionados:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Quando Usar

**Use `get_profit_by_symbol()` quando:**

- Monitorar o desempenho específico de um símbolo
- Gerenciamento de risco baseado em símbolo
- Comparar a lucratividade entre símbolos
- Estratégias focadas em um símbolo

**Não use quando:**

- Precisar do lucro total de todos os símbolos (use `get_total_profit()`)
- Precisar do lucro de uma posição específica (use position.profit)
- Precisar do lucro realizado (use os métodos de histórico)

---

## 🔗 Exemplos

### Exemplo 1: P&L Básico por Símbolo

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtém o lucro de EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"Lucro de EURUSD: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"Prejuízo de EURUSD: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD no zero a zero ou sem posições")
```

### Exemplo 2: Comparar o Desempenho dos Símbolos

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Desempenho dos símbolos:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "lucro" if profit > 0 else "prejuízo"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: sem posições")
```

### Exemplo 3: Stop Loss Específico por Símbolo

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Fecha EURUSD se o prejuízo exceder $50

    # Abre posições de EURUSD
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Monitorando {symbol} para prejuízo máximo de ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"P&L de {symbol}: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Prejuízo máximo atingido, fechando todas as posições de {symbol}")

            # Fecha todas as posições do símbolo
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Fechadas {closed} posições de {symbol}")
            break

        await asyncio.sleep(5)
```

---

## Armadilhas Comuns

**Armadilha 1: Símbolo sensível a maiúsculas/minúsculas**
```python
# ERRO: a capitalização do símbolo importa
profit = await sugar.get_profit_by_symbol("eurusd")
# Retorna 0.0 se as posições forem "EURUSD"
```

**Solução:** Use símbolos em maiúsculas
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Armadilha 2: Esperar None em vez de 0**
```python
# Retorna 0.0 se não houver posições, não None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 é falsy
    print("Tem lucro/prejuízo")
```

**Solução:** Compare explicitamente
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"P&L de EURUSD: ${profit:.2f}")
else:
    print("EURUSD neutro ou sem posições")
```

**Armadilha 3: Não verificar se existem posições**
```python
# Obter o lucro de um símbolo sem posições
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Retorna 0.0, não é possível distinguir entre:
# 1. Sem posições
# 2. Posições no zero a zero
```

**Solução:** Verifique primeiro a contagem de posições
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} posições: ${profit:.2f}")
else:
    print("Nenhuma posição de XAUUSD")
```

---

## Dicas Profissionais

**Dica 1: Encontrar o símbolo de melhor/pior desempenho**
```python
# Obtém todos os símbolos negociados
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Encontra o de melhor desempenho
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Melhor: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Pior: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Dica 2: Exposição por símbolo com P&L**
```python
async def symbol_exposure(sugar, symbol):
    """Obtém informações completas de exposição de um símbolo."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# Uso
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} pos, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**Dica 3: Fechar o símbolo se não for lucrativo**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Fecha as posições de símbolos com prejuízo > limite."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Fechadas {closed} posições de {symbol} (prejuízo: ${profit:.2f})")
```

---

## 📚 Veja Também

- [get_total_profit](get_total_profit.md) - Lucro total de todos os símbolos
- [get_positions_by_symbol](get_positions_by_symbol.md) - Obtém as posições de um símbolo
- [count_open_positions](count_open_positions.md) - Conta por símbolo
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Fecha todas de um símbolo
