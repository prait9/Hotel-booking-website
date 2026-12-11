-- SQLite 3: hotellibroneeringute andmebaasi skeem.
-- Tabelid, indeks ja trigerid on muutmata kujul võetud failist hotellibroneeringud.sql.
-- Algandmed on eraldi failis seed.sql.
PRAGMA foreign_keys = ON;
BEGIN;

CREATE TABLE Hotelliomanik (
    Omaniku_ID INTEGER PRIMARY KEY,
    Ärinimi TEXT NOT NULL,
    Ettevõtlusvorm TEXT NOT NULL,
    Registririik TEXT NOT NULL,
    Registrikood TEXT NOT NULL,
    UNIQUE (Registririik, Registrikood)
);
CREATE TABLE Isik (
    Isiku_ID INTEGER PRIMARY KEY,
    Eesnimi TEXT NOT NULL,
    Perenimi TEXT NOT NULL,
    Isikutunnuse_riik TEXT NOT NULL,
    Isikutunnus TEXT NOT NULL,
    E_post TEXT,
    On_platvormi_haldur INTEGER NOT NULL DEFAULT 0
        CHECK (On_platvormi_haldur IN (0, 1)),
    UNIQUE (Isikutunnuse_riik, Isikutunnus)
);
CREATE TABLE Omaniku_kasutaja (
    Omaniku_ID INTEGER NOT NULL REFERENCES Hotelliomanik(Omaniku_ID),
    Isiku_ID INTEGER NOT NULL REFERENCES Isik(Isiku_ID),
    On_administraator INTEGER NOT NULL CHECK (On_administraator IN (0, 1)),
    PRIMARY KEY (Omaniku_ID, Isiku_ID)
);
CREATE TABLE Hotell (
    Hotelli_ID INTEGER PRIMARY KEY,
    Omaniku_ID INTEGER NOT NULL REFERENCES Hotelliomanik(Omaniku_ID),
    Nimi TEXT NOT NULL,
    Riik TEXT NOT NULL,
    Asula TEXT NOT NULL,
    Aadress TEXT NOT NULL,
    Tärnide_arv INTEGER NOT NULL CHECK (Tärnide_arv BETWEEN 0 AND 5)
);
CREATE TABLE Hotelli_pilt (
    Pildi_ID INTEGER PRIMARY KEY,
    Hotelli_ID INTEGER NOT NULL REFERENCES Hotell(Hotelli_ID),
    Pildi_URL TEXT NOT NULL,
    Järjekorranumber INTEGER NOT NULL CHECK (Järjekorranumber > 0),
    Pildiallkiri TEXT,
    UNIQUE (Hotelli_ID, Järjekorranumber)
);
CREATE TABLE Hotelli_toatüüp (
    Hotelli_toatüübi_ID INTEGER PRIMARY KEY,
    Hotelli_ID INTEGER NOT NULL REFERENCES Hotell(Hotelli_ID),
    Toatüübi_nimetus TEXT NOT NULL,
    UNIQUE (Hotelli_ID, Toatüübi_nimetus)
);
CREATE TABLE Tuba (
    Toa_ID INTEGER PRIMARY KEY,
    Hotelli_toatüübi_ID INTEGER NOT NULL
        REFERENCES Hotelli_toatüüp(Hotelli_toatüübi_ID),
    Toa_number TEXT NOT NULL,
    Voodikohtade_arv INTEGER NOT NULL CHECK (Voodikohtade_arv >= 1),
    Lisavoodite_ülempiir INTEGER NOT NULL CHECK (Lisavoodite_ülempiir >= 0),
    On_broneeritav INTEGER NOT NULL DEFAULT 1 CHECK (On_broneeritav IN (0, 1)),
    UNIQUE (Toa_ID, Hotelli_toatüübi_ID)
);
CREATE TABLE Teenus_või_mugavus (
    Teenuse_või_mugavuse_ID INTEGER PRIMARY KEY,
    Nimetus TEXT NOT NULL UNIQUE
);
CREATE TABLE Hotelli_teenus (
    Hotelli_ID INTEGER NOT NULL REFERENCES Hotell(Hotelli_ID),
    Teenuse_või_mugavuse_ID INTEGER NOT NULL
        REFERENCES Teenus_või_mugavus(Teenuse_või_mugavuse_ID),
    Asukoht TEXT NOT NULL CHECK (Asukoht IN ('hotellis', 'läheduses')),
    Kirjeldus TEXT,
    PRIMARY KEY (Hotelli_ID, Teenuse_või_mugavuse_ID, Asukoht)
);
CREATE TABLE Toa_mugavus (
    Toa_ID INTEGER NOT NULL REFERENCES Tuba(Toa_ID),
    Teenuse_või_mugavuse_ID INTEGER NOT NULL
        REFERENCES Teenus_või_mugavus(Teenuse_või_mugavuse_ID),
    PRIMARY KEY (Toa_ID, Teenuse_või_mugavuse_ID)
);
CREATE TABLE Broneering (
    Broneeringu_ID INTEGER PRIMARY KEY,
    Broneerija_ID INTEGER NOT NULL REFERENCES Isik(Isiku_ID),
    Hotelli_toatüübi_ID INTEGER NOT NULL
        REFERENCES Hotelli_toatüüp(Hotelli_toatüübi_ID),
    Toa_ID INTEGER,
    Saabumiskuupäev TEXT NOT NULL,
    Lahkumiskuupäev TEXT NOT NULL,
    Seisund TEXT NOT NULL DEFAULT 'ootel'
        CHECK (Seisund IN ('ootel', 'kinnitatud', 'tühistatud')),
    Loomise_aeg TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (date(Saabumiskuupäev, '+0 days') IS NOT NULL
        AND date(Saabumiskuupäev, '+0 days') = Saabumiskuupäev),
    CHECK (date(Lahkumiskuupäev, '+0 days') IS NOT NULL
        AND date(Lahkumiskuupäev, '+0 days') = Lahkumiskuupäev),
    CHECK (Saabumiskuupäev < Lahkumiskuupäev),
    CHECK (Seisund <> 'kinnitatud' OR Toa_ID IS NOT NULL),
    FOREIGN KEY (Toa_ID, Hotelli_toatüübi_ID)
        REFERENCES Tuba(Toa_ID, Hotelli_toatüübi_ID)
);
CREATE TABLE Külaline (
    Broneeringu_ID INTEGER NOT NULL REFERENCES Broneering(Broneeringu_ID),
    Isiku_ID INTEGER NOT NULL REFERENCES Isik(Isiku_ID),
    On_laps_saabumisel INTEGER NOT NULL CHECK (On_laps_saabumisel IN (0, 1)),
    PRIMARY KEY (Broneeringu_ID, Isiku_ID)
);

CREATE INDEX idx_broneering_tuba ON Broneering
    (Toa_ID, Seisund, Saabumiskuupäev, Lahkumiskuupäev);

-- Toanumber peab olema kordumatu kogu hotelli piires.
CREATE TRIGGER tuba_number_lisamine BEFORE INSERT ON Tuba
WHEN EXISTS (
    SELECT 1 FROM Tuba t JOIN Hotelli_toatüüp ht USING (Hotelli_toatüübi_ID)
    WHERE t.Toa_number = NEW.Toa_number AND ht.Hotelli_ID = (
        SELECT Hotelli_ID FROM Hotelli_toatüüp
        WHERE Hotelli_toatüübi_ID = NEW.Hotelli_toatüübi_ID))
BEGIN SELECT RAISE(ABORT, 'Toanumber on hotellis juba kasutusel'); END;
CREATE TRIGGER tuba_number_muutmine BEFORE UPDATE ON Tuba
WHEN EXISTS (
    SELECT 1 FROM Tuba t JOIN Hotelli_toatüüp ht USING (Hotelli_toatüübi_ID)
    WHERE t.Toa_ID <> OLD.Toa_ID AND t.Toa_number = NEW.Toa_number
    AND ht.Hotelli_ID = (SELECT Hotelli_ID FROM Hotelli_toatüüp
        WHERE Hotelli_toatüübi_ID = NEW.Hotelli_toatüübi_ID))
BEGIN SELECT RAISE(ABORT, 'Toanumber on hotellis juba kasutusel'); END;

-- Esmalt luuakse ootel broneering, seejärel lisatakse külalised.
CREATE TRIGGER broneering_loomine BEFORE INSERT ON Broneering
WHEN NEW.Seisund = 'kinnitatud'
BEGIN SELECT RAISE(ABORT, 'Lisa enne kinnitamist külalised'); END;
CREATE TRIGGER broneering_kinnitamine BEFORE UPDATE ON Broneering
WHEN NEW.Seisund = 'kinnitatud' AND (OLD.Seisund <> 'kinnitatud'
    OR OLD.Toa_ID IS NOT NEW.Toa_ID
    OR OLD.Saabumiskuupäev <> NEW.Saabumiskuupäev
    OR OLD.Lahkumiskuupäev <> NEW.Lahkumiskuupäev)
BEGIN
    SELECT RAISE(ABORT, 'Tuba pole broneeritav') WHERE NOT EXISTS (
        SELECT 1 FROM Tuba WHERE Toa_ID = NEW.Toa_ID AND On_broneeritav = 1);
    SELECT RAISE(ABORT, 'Majutujate arv ei sobi') WHERE NOT EXISTS (
        SELECT 1 FROM Tuba WHERE Toa_ID = NEW.Toa_ID AND
        (SELECT COUNT(*) FROM Külaline WHERE Broneeringu_ID = NEW.Broneeringu_ID)
        BETWEEN 1 AND Voodikohtade_arv + Lisavoodite_ülempiir);
    SELECT RAISE(ABORT, 'Tuba on sellel perioodil hõivatud') WHERE EXISTS (
        SELECT 1 FROM Broneering b WHERE b.Toa_ID = NEW.Toa_ID
        AND b.Broneeringu_ID <> OLD.Broneeringu_ID AND b.Seisund = 'kinnitatud'
        AND b.Saabumiskuupäev < NEW.Lahkumiskuupäev
        AND b.Lahkumiskuupäev > NEW.Saabumiskuupäev);
END;
-- Kinnitatud broneeringu külaliste lisamisel kontrollitakse mahutavust.
CREATE TRIGGER kylaline_lisamine BEFORE INSERT ON Külaline
WHEN EXISTS (SELECT 1 FROM Broneering b JOIN Tuba t ON b.Toa_ID = t.Toa_ID
    WHERE b.Broneeringu_ID = NEW.Broneeringu_ID AND b.Seisund = 'kinnitatud'
    AND (SELECT COUNT(*) FROM Külaline k WHERE k.Broneeringu_ID = NEW.Broneeringu_ID)
        >= t.Voodikohtade_arv + t.Lisavoodite_ülempiir)
BEGIN SELECT RAISE(ABORT, 'Toa mahutavus ületatud'); END;
COMMIT;
