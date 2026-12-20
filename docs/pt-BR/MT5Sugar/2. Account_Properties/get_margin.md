# Obter margem usada (`get_margin`)

> **Método Sugar:** Retorna a margem usada atualmente (fundos bloqueados) em uma linha.

**Informações da API:**

* **Método:** `sugar.get_margin()`
* **Retorna:** Margem usada como `float`
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def get_margin(self) -> float
```

---

## ℹ️ Entrada / Saída

| Entrada | Tipo | Descrição |
|-------|------|-------------|
| *Nenhuma* | - | Nenhum parâmetro necessário |

| Saída | Tipo | Descrição |
|--------|------|-------------|
| `margin` | `float` | Margem usada atualmente |

---

## 🏛️ Fundamentos

* **O que é:** Soma da margem bloqueada por todas as suas posições abertas.
* **Por que você precisa:** Verificar a margem disponível antes de abrir novas operações, calcular o nível de margem.
* **Fórmula:** Margem total necessária para manter as posições abertas atuais.

---

## ⚡ Nos bastidores

```
MT5Sugar.get_margin()
    ↓ chama
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ chama
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**O que acontece:**

1. **Camada Sugar:** Chama o service com a constante ACCOUNT_MARGIN
2. **Camada Service:** Chama a conta com o property_id da margem
3. **Camada Account:** Chamada gRPC com o enum específico da propriedade
4. **Resultado:** Margem usada como float

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Quando usar

**Antes de operar** - Verificar se você tem margem livre para novas posições

**Gestão de risco** - Monitorar o uso da margem em relação ao tamanho da conta

**Cálculo do nível de margem** - Calcular (Patrimônio líquido / Margem) * 100

**Dimensionamento de posições** - Garantir que você não exceda os limites de margem

**Várias posições** - Acompanhar o comprometimento total de margem

---

## 🔗 Exemplos de uso

### 1) Uso básico

```python
margin = await sugar.get_margin()
print(f"Margem usada: ${margin:.2f}")
# Saída: Margem usada: $500.00
```

---

### 2) Verificar a margem disponível antes de operar

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Patrimônio líquido: ${equity:.2f}")
print(f"Margem usada:  ${margin:.2f}")
print(f"Margem livre:  ${free_margin:.2f}")

if free_margin < 100:
    print("Margem livre insuficiente para operar")
```

---

### 3) Calcular o nível de margem

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Nível de margem: {margin_level:.2f}%")

    if margin_level < 200:
        print("AVISO: Nível de margem baixo")
    elif margin_level < 100:
        print("PERIGO: Risco de stop-out!")
else:
    print("Nenhuma posição aberta")
```

---

## Métodos relacionados

**Métodos relacionados à margem:**

* `get_free_margin()` - Margem disponível para operar
* `get_margin_level()` - Percentual do nível de margem
* `get_equity()` - Valor atual da conta
* `calculate_required_margin()` - Calcula a margem para uma operação planejada
* `get_account_info()` - Todos os dados da conta, incluindo a margem

**Cálculo de margem:**

```python
# Cálculo manual
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Ou use os métodos dedicados
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Armadilhas comuns

### 1) Confundir margem com saldo

```python
# ERRADO - a margem não é o saldo
margin = await sugar.get_margin()
print(f"Tenho ${margin:.2f}")  # Isto está bloqueado, não disponível!

# CORRETO - use o saldo ou o patrimônio líquido
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
```

### 2) Não verificar a margem antes de operar

```python
# ERRADO - abrir operação sem verificar a margem
ticket = await sugar.buy_market("EURUSD", 1.0)  # Pode falhar!

# CORRETO - verifique a margem livre primeiro
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Margem insuficiente")
```

---

## Dicas profissionais

1. **Margem zero = Sem posições** - A margem é 0 quando você não tem posições abertas

2. **A margem aumenta com a alavancagem** - Menor alavancagem = mais margem necessária

3. **Fique de olho no nível de margem** - Mantenha o nível de margem acima de 200% por segurança

4. **Use get_free_margin()** - Mais simples do que o cálculo patrimônio líquido - margem

5. **Calcule antes de operar** - Use `calculate_required_margin()` para planejar operações

---

## 📚 Veja também

- [get_free_margin](get_free_margin.md) - Obtém a margem disponível para operar
- [get_margin_level](get_margin_level.md) - Obtém o percentual do nível de margem
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Calcula a margem necessária para uma operação
