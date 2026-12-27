CREATE TABLE stig (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dagur TEXT NOT NULL,
  nafn TEXT NOT NULL,
  nafn_lykill TEXT NOT NULL,
  stig INTEGER NOT NULL,
  ord INTEGER NOT NULL,
  eydilykill TEXT NOT NULL,
  UNIQUE (dagur, nafn_lykill)
);
CREATE INDEX stig_dagur ON stig (dagur, stig DESC, id);
