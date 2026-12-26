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

## Gögn
Beygingarlýsing íslensks nútímamáls, Stofnun Árna Magnússonar í íslenskum fræðum.
Höfundur og ritstjóri: Kristín Bjarnadóttir. CC BY-SA 4.0, og því er `ord.csv` líka CC BY-SA 4.0.
Tíðni: Icegrams, Miðeind ehf. (MIT), byggt á Risamálheildinni.
