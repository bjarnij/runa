-- Orð dagsins er með eigin töflu, svo sæti og met í leik dagsins haldast óháð
CREATE TABLE stig_ord (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dagur TEXT NOT NULL,
  nafn TEXT NOT NULL,
  nafn_lykill TEXT NOT NULL,
  stig INTEGER NOT NULL,
  ord INTEGER NOT NULL,
  eydilykill TEXT NOT NULL,
  UNIQUE (dagur, nafn_lykill)
);
CREATE INDEX stig_ord_dagur ON stig_ord (dagur, stig DESC, id);
