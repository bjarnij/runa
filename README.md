# Runa

Íslenskur orðaleikur. `leikur/` er leikurinn sjálfur (engin þýðing, bara skrár á vefþjóni).

Keyra: `python3 -m http.server 8417 --directory leikur`

## Birting
Þróun fer fram á `develop`. Push á `main` birtir `leikur/` sjálfkrafa á GitHub Pages (`.github/workflows/deploy.yml`).
Fyrst þarf að velja **Settings → Pages → Source: GitHub Actions** í repo-inu.

## Endurbyggja orðalistann
```
python3 -m venv venv && venv/bin/pip install islenska icegrams
venv/bin/python gagnavinnsla/1_saekja_ord.py
venv/bin/python gagnavinnsla/2_reikna_tidni.py
venv/bin/python gagnavinnsla/3_byggja_lista.py leikur
```
Mörkin og handvirku listarnir (`BAETA`, `FJARLAEGJA`) eru efst í `3_byggja_lista.py`.

## Leyfi
- **Kóðinn** er með [MIT-leyfinu](LICENSE).
- **Orðagögnin** (`ord.csv`, `mynstur.json` og `runur.json` í `leikur/`) eru með [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Þau eru unnin úr [Beygingarlýsingu íslensks nútímamáls](https://bin.arnastofnun.is), Stofnun Árna Magnússonar í íslenskum fræðum. Höfundur og ritstjóri: Kristín Bjarnadóttir. Gögnunum hefur verið breytt, sjá [LICENSE-gogn.md](leikur/LICENSE-gogn.md).

Orðtíðni er úr [Icegrams](https://github.com/mideind/Icegrams) frá Miðeind ehf. (MIT), sem byggir á Risamálheildinni.
