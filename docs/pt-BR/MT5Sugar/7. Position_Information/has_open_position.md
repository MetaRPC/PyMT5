# Verificar se Existem Posições (`has_open_position`)

> **Método Sugar:** Verificação rápida de se há alguma posição aberta (opcionalmente filtrada por símbolo).

**Informações da API:**

* **Método:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Retorna:** `True` se existirem posições, `False` caso contrário
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Parâmetros de Entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Não | `None` | Filtra por símbolo (None = verifica qualquer símbolo) |

---

## Valor de Retorno

| Tipo | Descrição |
|------|-------------|
| `bool` | `True` se existirem posições (correspondendo ao filtro), `False` caso contrário |

---

## 🏛️ Fundamentos

**O que faz:**

- Verifica se existe alguma posição aberta
- Opcionalmente filtra por símbolo
- Retorna um booleano (True/False)
- Verificação eficiente sem recuperar os detalhes completos

**Comportamentos principais:**

- Sem símbolo: verifica QUALQUER posição aberta
- Com símbolo: verifica as posições apenas daquele símbolo
- Correspondência de símbolo sensível a maiúsculas/minúsculas
- Retorna False se não houver posições

---

## ⚡ Nos Bastidores

```
MT5Sugar.has_open_position()
    ↓ chama
MT5Service.get_opened_orders(sort_mode=0)
    ↓ verifica len(position_infos) > 0
    ↓ ou any(pos.symbol == symbol)
    ↓ retorna o booleano
```

**Cadeia de chamadas:**

1. Sugar chama Service.get_opened_orders()
2. Se não houver símbolo: verifica se o comprimento de position_infos > 0
3. Se um símbolo for fornecido: verifica se alguma posição corresponde ao símbolo
4. Retorna True se encontrado, False caso contrário

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Quando Usar

**Use `has_open_position()` quando:**

- Verificação rápida de existência antes de operações
- Validar que não há posições antes de uma ação
- Lógica condicional baseada em posições
- Verificações preliminares

**Não use quando:**

- Precisar da contagem de posições (use `count_open_positions()`)
- Precisar dos detalhes das posições (use `get_open_positions()`)
- Precisar de uma posição específica (use `get_position_by_ticket()`)

---

## 🔗 Exemplos

### Exemplo 1: Verificar Antes de Abrir

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Abre apenas se não houver posições
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Posição aberta #{ticket}")
    else:
        print("Já há posições abertas, pulando")
```

### Exemplo 2: Verificação Específica por Símbolo

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Verifica um símbolo específico
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"Posições de EURUSD: {'Sim' if has_eurusd else 'Não'}")
    print(f"Posições de GBPUSD: {'Sim' if has_gbpusd else 'Não'}")

    # Abre apenas se não houver EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Exemplo 3: Aguardar Até Tudo Fechar

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Fecha todas as posições
    await sugar.close_all_positions()

    print("Aguardando o fechamento de todas as posições...")

    # Aguarda até não restar nenhuma posição
    while await sugar.has_open_position():
        print("Ainda há posições abertas...")
        await asyncio.sleep(2)

    print("Todas as posições fechadas")
```

---

## Armadilhas Comuns

**Armadilha 1: Símbolo sensível a maiúsculas/minúsculas**
```python
# ERRO: a capitalização do símbolo importa
has_pos = await sugar.has_open_position("eurusd")
# Retorna False se as posições forem "EURUSD"
```

**Solução:** Use símbolos em maiúsculas
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Armadilha 2: Confundir com a contagem**
```python
# has_open_position retorna bool, não a contagem
if await sugar.has_open_position():
    # Não se sabe QUANTAS posições
    pass
```

**Solução:** Use count se precisar do número
```python
count = await sugar.count_open_positions()
print(f"Tem {count} posições")
```

**Armadilha 3: Não usar await (método assíncrono)**
```python
# ERRO: Esquecer o await
if sugar.has_open_position():  # await faltando
    pass
```

**Solução:** Sempre use await em métodos assíncronos
```python
if await sugar.has_open_position():
    pass
```

---

## Dicas Profissionais

**Dica 1: Padrão de verificação rápida prévia**
```python
# Padrão comum: verificar antes da ação
if await sugar.has_open_position("EURUSD"):
    print("Já negociando EURUSD")
else:
    # Seguro para abrir uma nova posição
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Dica 2: Verificação de múltiplos símbolos**
```python
# Verifica vários símbolos de forma eficiente
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: negociando")
    else:
        print(f"{symbol}: neutro")
```

**Dica 3: Usar como asserção**
```python
# Garante que não há posições antes do teste
assert not await sugar.has_open_position(), "Deve começar sem posições"

# Executa a lógica do teste
ticket = await sugar.buy_market(volume=0.01)

# Verifica se a posição foi aberta
assert await sugar.has_open_position(), "A posição deveria estar aberta"
```

---

## 📚 Veja Também

- [count_open_positions](count_open_positions.md) - Obtém a contagem de posições
- [get_open_positions](get_open_positions.md) - Obtém todas as posições
- [get_positions_by_symbol](get_positions_by_symbol.md) - Obtém as posições de um símbolo
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Fecha todas
