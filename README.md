# Grau Brasil 3D — Co-op online (sem Render)

Este pacote contém o jogo HTML e o servidor multiplayer Colyseus. O servidor também entrega a página do jogo, então os jogadores usam a mesma URL pública.

## Publicar gratuitamente no Koyeb

1. Envie **o conteúdo desta pasta** para a raiz de um repositório GitHub (o `package.json`, `server.js` e `index.html` precisam ficar na raiz).
2. Entre em https://app.koyeb.com/ e crie um App usando **GitHub** como origem.
3. Selecione o repositório e configure um Web Service:
   - Builder: Buildpack / Node.js
   - Build command: `npm install`
   - Run command: `npm start`
   - Port: `8000` (HTTP; o processo usa a variável `PORT` fornecida pelo host)
   - Instance: `free` (512 MB RAM, 0.1 vCPU; limitado para testes)
4. Faça o deploy e aguarde o serviço ficar Healthy. Abra a URL HTTPS fornecida pelo Koyeb.
5. No jogo, abra **Online**. Como a página e o servidor estão no mesmo serviço, o endereço do servidor deve ser a própria URL do jogo. Se o campo não preencher sozinho, cole a URL HTTPS do Koyeb.

## Como jogar

- **Sala pública:** todos entram pela opção pública.
- **Sala privada:** todos digitam exatamente o mesmo código.
- Limite configurado: 32 jogadores por sala.
- O servidor sincroniza posição, rotação, inclinação e caminhada e transmite o chat.

## Importante

- GitHub hospeda o código; o Koyeb executa o servidor. O multiplayer só funciona depois do deploy estar saudável.
- O plano Free do Koyeb tem 512 MB RAM, 0.1 vCPU e escala a zero após 1 hora sem tráfego; pode haver demora ao acordar. É indicado para teste, não para produção.
- O SDK Colyseus do navegador é carregado de unpkg, então os jogadores precisam de internet.
- Não coloque segredos ou senhas neste repositório.
