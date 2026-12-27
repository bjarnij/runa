# Runa

Íslenskur orðaleikur. `leikur/` er leikurinn sjálfur (engin þýðing, bara skrár á vefþjóni).

Keyra: `python3 -m http.server 8417 --directory leikur`

## Birting
Þróun fer fram á `develop`. Push á `main` birtir `leikur/` sjálfkrafa á GitHub Pages (`.github/workflows/deploy.yml`).
Fyrst þarf að velja **Settings → Pages → Source: GitHub Actions** í repo-inu.

## Stigatafla dagsins
`thjonn/` er lítill Cloudflare Worker með D1 gagnagrunni. Leikurinn sendir orðin sem fundust, þjónninn reiknar stigin sjálfur og geymir gælunafn, dag, stig og fjölda orða í 30 daga. Slóðin á þjóninn er í `TAFLA_A` í `leikur/index.html`. Ef hún er tóm birtist engin tafla.

Keyra á eigin tölvu:
```
cd thjonn && npm install
echo 'UPPRUNI="http://127.0.0.1:8419 http://localhost:8419"' > .dev.vars
npx wrangler d1 migrations apply runa-stig --local
npm run dev     # þjónninn á 8787, leikurinn þarf að keyra á 8419
npm run prof    # ber stigagjöf þjónsins saman við leikinn
```
Eyða færslu: `npx wrangler d1 execute runa-stig --remote --command "DELETE FROM stig WHERE id=123"`

## Endurbyggja orðalistann
```
python3 -m venv venv && venv/bin/pip install islenska icegrams
venv/bin/python gagnavinnsla/1_saekja_ord.py
venv/bin/python gagnavinnsla/2_reikna_tidni.py
venv/bin/python gagnavinnsla/3_byggja_lista.py leikur
node gagnavinnsla/4_gild_ord_fyrir_thjon.mjs   # gild orð fyrir stigaþjóninn, birta hann svo aftur
```
Mörkin og handvirku listarnir (`BAETA`, `FJARLAEGJA`) eru efst í `3_byggja_lista.py`.

## Leyfi
- **Kóðinn** er með [GNU AGPL-3.0](LICENSE) (`AGPL-3.0-only`). © 2026 Bjarni Þór Jónsson. Þú mátt nota hann og breyta honum, en ef þú dreifir breyttri útgáfu eða rekur hana á vefnum þarf kóðinn þinn að vera opinn með sama leyfi.
- **Orðagögnin** (`ord.csv`, `mynstur.json` og `runur.json` í `leikur/`) eru með [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Þau eru unnin úr [Beygingarlýsingu íslensks nútímamáls](https://bin.arnastofnun.is), Stofnun Árna Magnússonar í íslenskum fræðum. Höfundur og ritstjóri: Kristín Bjarnadóttir. Gögnunum hefur verið breytt, sjá [LICENSE-gogn.md](leikur/LICENSE-gogn.md).

Orðtíðni er úr [Icegrams](https://github.com/mideind/Icegrams) frá Miðeind ehf. (MIT), sem byggir á Risamálheildinni.
