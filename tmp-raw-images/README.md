# Pasta de Entrada — Imagens Brutas Geradas por IA (`tmp-raw-images/`)

Salve aqui as **17 imagens** geradas no Gemini ou ChatGPT (em `.png`, `.jpg`, `.jpeg` ou `.webp`) usando os nomes-base abaixo (a extensão não importa):

## A. Banners Hero (`16:9`)
1. `hero-01-engenharia-nacional`
2. `hero-02-defesa-residencial`
3. `hero-03-tiro-desportivo-cac`
4. `hero-04-logistica-pce-teca`

## B. Armas do Catálogo (`4:3` curtas / `16:10` longas)
5. `tau-g3c-380-toro-01`
6. `tau-g3c-380-toro-02`
7. `tau-rt856-38-3in-01`
8. `imb-md2lx-380-01`
9. `cbc-puma-357-20in-01`
10. `cbc-mil30-12ga-19-01`
11. `cbc-7022-way-22lr-01`
12. `glk-g19-gen5-mos-9mm-01`
13. `glk-g19-gen5-mos-9mm-02`
14. `cz-shadow2-9mm-01`

## C. Cenas Institucionais & Bento Grid
15. `fluxo-rito-legal`
16. `cofre-guarda-dsa`
17. `armaria-inspecao-serial`

Depois de salvar os arquivos aqui, rode na raiz do repositório:

```bash
python3 scripts/optimize_media.py
```

O script redimensiona e comprime automaticamente cada arquivo para `.webp` em `web/public/images/{banners,armas,institucional}/` respeitando o orçamento total do pacote `< 2 MB`.
