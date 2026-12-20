# Contar Posições Abertas (`count_open_positions`)

> **Método Sugar:** Retorna o número de posições abertas (opcionalmente filtradas por símbolo).

**Informações da API:**

* **Método:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Retorna:** Número de posições como inteiro
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Parâmetros de Entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Não | `None` | Filtra por símbolo (None = conta todas) |

---

## Valor de Retorno

| Tipo | Descrição |
|------|-------------|
| `int` | Número de posições abertas (0 se nenhuma) |

---

## 🏛️ Fundamentos

**O que faz:**

- Conta as posições abertas
- Opcionalmente filtra por símbolo
- Retorna a contagem como inteiro
- Retorna 0 se não houver posições

**Comportamentos principais:**

- Sem símbolo: conta TODAS as posições
- Com símbolo: conta apenas aquele símbolo
- Correspondência de símbolo sensível a maiúsculas/minúsculas
- Sempre retorna um inteiro (nunca None)

---

## ⚡ Nos Bastidores

```
MT5Sugar.count_open_positions()
    ↓ chama
MT5Service.get_opened_orders(sort_mode=0)
    ↓ conta len(position_infos)
    ↓ ou sum(1 for pos if pos.symbol == symbol)
    ↓ retorna a contagem
```

**Cadeia de chamadas:**

1. Sugar chama Service.get_opened_orders()
2. Se não houver símbolo: retorna len(position_infos)
3. Se um símbolo for fornecido: conta as posições correspondentes
4. Retorna a contagem como inteiro

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Quando Usar

**Use `count_open_positions()` quando:**

- Precisar do número de posições
- Limitar o máximo de posições
- Monitorar a contagem de posições
- Estatísticas e relatórios

**Não use quando:**

- Apenas verificar a existência (use `has_open_position()`)
- Precisar dos detalhes das posições (use `get_open_positions()`)
- Precisar de uma posição específica (use `get_position_by_ticket()`)

---

## 🔗 Exemplos

### Exemplo 1: Contagem Básica de Posições

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Conta todas as posições
    total = await sugar.count_open_positions()
    print(f"Total de posições abertas: {total}")

    # Conta por símbolo
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Exemplo 2: Limitar o Máximo de Posições

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # Verifica antes de abrir
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Posição aberta #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Máximo de posições atingido ({max_positions})")
```

### Exemplo 3: Limites Específicos por Símbolo

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # Conta as posições de EURUSD
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Posição de {symbol} aberta ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Máximo de posições de {symbol} atingido")
```

---

## Armadilhas Comuns

**Armadilha 1: Símbolo sensível a maiúsculas/minúsculas**
```python
# ERRO: a capitalização do símbolo importa
count = await sugar.count_open_positions("eurusd")
# Retorna 0 se as posições forem "EURUSD"
```

**Solução:** Use símbolos em maiúsculas
```python
count = await sugar.count_open_positions("EURUSD")
```

**Armadilha 2: Esperar None em vez de 0**
```python
# count_open_positions retorna 0, não None
count = await sugar.count_open_positions()

if count:  # Isso funciona (0 é falsy)
    print("Tem posições")
```

**Solução:** Compare explicitamente ou use a avaliação de verdade
```python
# Ambos funcionam
if count > 0:
    print("Tem posições")

if count:
    print("Tem posições")
```

**Armadilha 3: Não armazenar a contagem em cache**
```python
# Ineficiente: contar repetidamente dentro de um loop
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Busca todas as posições a cada iteração
        pass
```

**Solução:** Armazene a contagem em cache se for verificar várias vezes
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Usa o valor em cache
        pass
```

---

## Dicas Profissionais

**Dica 1: Verificação de capacidade de posições**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Obtém quantas posições a mais podem ser abertas."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Uso
remaining = await get_remaining_capacity(sugar)
print(f"É possível abrir mais {remaining} posições")
```

**Dica 2: Análise de distribuição por símbolo**
```python
# Analisa a distribuição das posições entre os símbolos
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} posições")
```

**Dica 3: Aguardar até a contagem atingir o alvo**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Aguarda até a contagem de posições atingir o esperado."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Atingidas {current} posições")
            break

        print(f"Aguardando... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Veja Também

- [has_open_position](has_open_position.md) - Verifica se existem posições
- [get_open_positions](get_open_positions.md) - Obtém todas as posições
- [get_positions_by_symbol](get_positions_by_symbol.md) - Obtém as posições de um símbolo
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Fecha todas
