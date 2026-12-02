# Troca de Lunar Arcanum

Ferramenta simples para montar e compartilhar sua lista de troca de cartas do Lunar Arcanum (Genshin Impact).

**Acesse:** https://rafaelazd.github.io/genshin-arcanum-trade-maker/

## O que dá para fazer

- Marcar as cartas que você **tem** sobrando e as que **procura**, com um toque ou arrastando
- Ajustar a quantidade de cada carta repetida
- Informar nick e UID
- **Gerar uma imagem** (1920×1080) pronta para postar, ou **copiar a lista como texto**
- Desfazer alterações (`Ctrl+Z`)
- Usar o site em português ou inglês (botão PT/EN; o idioma inicial segue o do navegador)

Tudo fica salvo no próprio navegador (localStorage). Nenhum dado é enviado para servidor.

## Como usar

Acesse a [versão publicada](https://rafaelazd.github.io/genshin-arcanum-trade-maker/) ou rode localmente.


## Estrutura

```
.
├── index.html       # página
├── css/style.css    # estilos
├── js/app.js        # lógica (estado, arrastar e soltar, exportação)
├── img/
│   ├── bg.webp       # fundo
│   └── cards/       # imagens das 22 cartas do Lunar Arcanum
```

## Tecnologias

HTML, CSS e JavaScript puros, sem dependências nem etapa de build. Fontes do Google Fonts (Cinzel e Inter).

## Aviso

Projeto de fã, sem fins lucrativos e sem vínculo com a HoYoverse. Genshin Impact e as artes relacionadas pertencem aos seus respectivos donos.
