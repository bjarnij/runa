# Runa

Íslenskur orðaleikur fyrir síma: https://bjarnij.github.io/runa/

Þú færð stafarunu og finnur sem flest íslensk orð sem byrja á henni, hafa hana inni í sér (með staf báðum megin) eða enda á henni. `leikur/` er leikurinn sjálfur (engin þýðing, bara skrár á vefþjóni).

Keyra: `python3 -m http.server 8417 --directory leikur`

## Birting
Þróun fer fram á `develop`. Push á `main` birtir `leikur/` sjálfkrafa á GitHub Pages (`.github/workflows/deploy.yml`).
Stigaþjónninn birtist **ekki** sjálfkrafa, sjá næsta kafla. Í nýju afriti af repo-inu þarf fyrst að velja **Settings → Pages → Source: GitHub Actions** í repo-inu.

## Stigatafla dagsins
`thjonn/` er lítill Cloudflare Worker með D1 gagnagrunni. Leikurinn sendir orðin sem fundust, þjónninn reiknar stigin sjálfur og geymir gælunafn, dag, stig og fjölda orða í 30 daga. Leikurinn geymir númer eigin færslna í vafranum (`runa-saeti`) og sækir sætin með `GET /saeti?id=…`; viðurkenningar fyrir efstu þrjú sætin og úrslit síðustu 30 daga (`runa-dagar`) eru bara til þar. Slóðin á þjóninn er í `TAFLA_A` í `leikur/index.html`. Ef hún er tóm birtist engin tafla.

Keyra á eigin tölvu:
```
cd thjonn && npm install
echo 'UPPRUNI="http://127.0.0.1:8419 http://localhost:8419"' > .dev.vars
npx wrangler d1 migrations apply runa-stig --local
npm run dev     # þjónninn á 8787, leikurinn þarf að keyra á 8419
npm run prof    # ber stigagjöf þjónsins saman við leikinn
```
Allt eftirfarandi keyrist í `thjonn/`.

Setja upp nýjan þjón (bara einu sinni): `npx wrangler login`, `npx wrangler d1 create runa-stig --jurisdiction eu`, setja `database_id` og `UPPRUNI` í `wrangler.toml` og svo `npx wrangler d1 migrations apply runa-stig --remote`.

Birta þjóninn: `npm run prof && npx wrangler deploy`. Ef ný skrá er komin í `migrations/` þarf fyrst `npx wrangler d1 migrations apply runa-stig --remote`. Það þarf að gera þegar `thjonn/`, orðalistinn eða stigagjöfin breytist, annars reikna leikurinn og þjónninn ekki sömu stig.

Slökkva á töflunni í skyndi: tæma slóðina í `TAFLA_A` og birta leikinn. `npx wrangler delete` tekur þjóninn niður.

Finna færslu: `npx wrangler d1 execute runa-stig --remote --command "SELECT id,dagur,nafn,stig FROM stig ORDER BY id DESC LIMIT 20"`

Eyða færslu: `npx wrangler d1 execute runa-stig --remote --command "DELETE FROM stig WHERE id=123"`

## Endurbyggja orðalistann
```
python3 -m venv venv && venv/bin/pip install islenska icegrams
venv/bin/python gagnavinnsla/1_saekja_ord.py
venv/bin/python gagnavinnsla/2_reikna_tidni.py
venv/bin/python gagnavinnsla/3_byggja_lista.py leikur
node gagnavinnsla/3b_skipta_runum.mjs           # skipta út runum sem eiga alltaf sama staf við hliðina, t.d. „ókn“
node gagnavinnsla/5_runur_eftir_lengd.mjs      # runur með 2 til 5 stöfum fyrir frjálsan leik
venv/bin/python gagnavinnsla/6_onnur_ord.py    # atviksorð og önnur orð sem gilda ekki, bara fyrir skilaboð
(cd gagnavinnsla/gogn && venv/bin/python ../7_samsetningar.py ../../leikur)  # samsett orð úr BÍN, les bin.pkl úr gagnavinnsla/gogn sem er utan git
node gagnavinnsla/8_ord_dagsins.mjs   # samsetningar fyrir orð dagsins í thjonn/, röðin er handvalin í leikur/ord-dagsins.json
node gagnavinnsla/4_gild_ord_fyrir_thjon.mjs   # gild orð fyrir stigaþjóninn, birta hann svo aftur
```
Mörkin og handvirku listarnir (`BAETA`, `FJARLAEGJA`) eru efst í `3_byggja_lista.py`.

### Varnir
Þjónninn tekur bara við orðum, ekki stigum, og hafnar fleiri orðum en hægt er að slá inn á tímanum. Hann hamlar fjölda beiðna eftir neti, síar gælunöfn og geymir mest 500 færslur á dag. Leikurinn keyrir samt í vafra spilarans, svo ekki er hægt að útiloka að einhver sendi inn gild orð sem hann fann ekki sjálfur.

## Leyfi
- **Kóðinn** er með [GNU AGPL-3.0](LICENSE) (`AGPL-3.0-only`). © 2026 Bjarni Þór Jónsson. Þú mátt nota hann og breyta honum, en ef þú dreifir breyttri útgáfu eða rekur hana á vefnum þarf kóðinn þinn að vera opinn með sama leyfi.
- **Orðagögnin** (`ord.csv`, `mynstur.json`, `runur.json`, `runur-lengd.json`, `samsetningar.json`, `ord-dagsins.json` og `onnur-ord.json` í `leikur/` og `gildi.txt` og `gildi-ord.txt` í `thjonn/src/`) eru með [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Þau eru unnin úr [Beygingarlýsingu íslensks nútímamáls](https://bin.arnastofnun.is), Stofnun Árna Magnússonar í íslenskum fræðum. Höfundur og ritstjóri: Kristín Bjarnadóttir. Gögnunum hefur verið breytt, sjá [LICENSE-gogn.md](leikur/LICENSE-gogn.md).
- **Leturgerðin** Familjen Grotesk í `leikur/letur/` er með [SIL Open Font License 1.1](leikur/letur/OFL.txt).

Orðtíðni er úr [Icegrams](https://github.com/mideind/Icegrams) frá Miðeind ehf. (MIT), sem byggir á Risamálheildinni.
