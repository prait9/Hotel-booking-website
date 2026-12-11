-- Algandmed: Figma disaini kuus Tartu hotelli.
-- Nimed, aadressid, tärnid, tubade arv ja alghinnad on võetud disainist.
-- Omanikud, registrikoodid ja toatüüpide jaotus on väljamõeldud.
PRAGMA foreign_keys = ON;
BEGIN;

INSERT INTO Hotelliomanik VALUES
    (1, 'Näidisomanik 1 OÜ', 'OÜ', 'EE', 'DEMO-001'),
    (2, 'Näidisomanik 2 OÜ', 'OÜ', 'EE', 'DEMO-002'),
    (3, 'Näidisomanik 3 OÜ', 'OÜ', 'EE', 'DEMO-003'),
    (4, 'Näidisomanik 4 OÜ', 'OÜ', 'EE', 'DEMO-004'),
    (5, 'Näidisomanik 5 OÜ', 'OÜ', 'EE', 'DEMO-005'),
    (6, 'Näidisomanik 6 OÜ', 'OÜ', 'EE', 'DEMO-006');

INSERT INTO Hotell VALUES
    (1, 1, 'Dorpat Hotel', 'Eesti', 'Tartu', 'Soola 6', 3),
    (2, 2, 'V Spa & Conference Hotel', 'Eesti', 'Tartu', 'Riia 2', 4),
    (3, 3, 'Hotel Sophia', 'Eesti', 'Tartu', 'Lääneringtee 39', 3),
    (4, 4, 'Lydia Hotel', 'Eesti', 'Tartu', 'Ülikooli 14', 4),
    (5, 5, 'Art Hotel Pallas', 'Eesti', 'Tartu', 'Riia 4', 3),
    (6, 6, 'Hotel Tartu', 'Eesti', 'Tartu', 'Soola 3', 3);

-- Pildid on kaustas client/public/images/hotels.
INSERT INTO Hotelli_pilt VALUES
    (1, 1, '/images/hotels/dorpat-hotel.jpg', 1, 'Dorpat Hotel at night'),
    (2, 2, '/images/hotels/v-spa-conference-hotel.jpg', 1, 'V Spa & Conference Hotel at night'),
    (3, 3, '/images/hotels/hotel-sophia.jpg', 1, 'Hotel Sophia at night'),
    (4, 4, '/images/hotels/lydia-hotel.jpg', 1, 'Lydia Hotel at night'),
    (5, 5, '/images/hotels/art-hotel-pallas.jpg', 1, 'Art Hotel Pallas at night'),
    (6, 6, '/images/hotels/hotel-tartu.jpg', 1, 'Hotel Tartu at night');

INSERT INTO Hotelli_toatüüp
    (Hotelli_toatüübi_ID, Hotelli_ID, Toatüübi_nimetus, Ööhind)
VALUES
    (1, 1, 'Standard double', 89),
    (2, 1, 'Superior, river view', 109),
    (3, 1, 'Family room', 139),
    (4, 2, 'Standard double', 119),
    (5, 2, 'Superior double', 149),
    (6, 3, 'Standard double', 79),
    (7, 3, 'Family room', 109),
    (8, 4, 'Classic double', 129),
    (9, 4, 'Junior suite', 179),
    (10, 5, 'Art double', 69),
    (11, 5, 'Art suite', 119),
    (12, 6, 'Standard double', 65),
    (13, 6, 'Family room', 95);

-- Toad luuakse plaani järgi: iga toatüüp saab hotelli sees järjestikused
-- toad Esimene..Viimane. Toa number on korrus ja kahekohaline toa number
-- (20 tuba korrusel), nt 101, 120, 201.
WITH RECURSIVE
    plaan (Toatüüp, Esimene, Viimane, Voodikohti, Lisavoodeid) AS (VALUES
        (1, 1, 150, 2, 1), (2, 151, 185, 2, 1), (3, 186, 197, 3, 1),
        (4, 1, 70, 2, 1), (5, 71, 86, 2, 1),
        (6, 1, 60, 2, 1), (7, 61, 72, 3, 1),
        (8, 1, 60, 2, 1), (9, 61, 70, 2, 2),
        (10, 1, 52, 2, 1), (11, 53, 62, 2, 2),
        (12, 1, 61, 2, 1), (13, 62, 71, 3, 1)),
    nr (n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM nr WHERE n < 197)
INSERT INTO Tuba
    (Hotelli_toatüübi_ID, Toa_number, Voodikohtade_arv, Lisavoodite_ülempiir)
SELECT p.Toatüüp,
       printf('%d%02d', (nr.n - 1) / 20 + 1, (nr.n - 1) % 20 + 1),
       p.Voodikohti, p.Lisavoodeid
FROM plaan p, nr
WHERE nr.n BETWEEN p.Esimene AND p.Viimane
ORDER BY p.Toatüüp, nr.n;

INSERT INTO Teenus_või_mugavus VALUES
    (1, 'Wi-Fi'), (2, 'Parking'), (3, 'Restaurant'), (4, 'Spa'),
    (5, 'Conference rooms'), (6, 'Breakfast'), (7, 'Gym'),
    (8, '24-hour reception');

INSERT INTO Hotelli_teenus VALUES
    (1, 1, 'hotellis', 'Free Wi-Fi'), (1, 2, 'hotellis', NULL),
    (1, 3, 'hotellis', NULL), (1, 4, 'hotellis', NULL),
    (1, 5, 'hotellis', NULL), (1, 6, 'hotellis', NULL),
    (1, 7, 'hotellis', NULL), (1, 8, 'hotellis', NULL),
    (2, 1, 'hotellis', 'Free Wi-Fi'), (2, 2, 'hotellis', NULL),
    (2, 3, 'hotellis', NULL), (2, 4, 'hotellis', NULL),
    (2, 5, 'hotellis', NULL), (2, 6, 'hotellis', NULL),
    (2, 8, 'hotellis', NULL),
    (3, 1, 'hotellis', 'Free Wi-Fi'), (3, 2, 'hotellis', NULL),
    (3, 3, 'hotellis', NULL), (3, 5, 'hotellis', NULL),
    (3, 6, 'hotellis', NULL), (3, 8, 'hotellis', NULL),
    (4, 1, 'hotellis', 'Free Wi-Fi'), (4, 2, 'hotellis', NULL),
    (4, 3, 'hotellis', NULL), (4, 4, 'hotellis', NULL),
    (4, 5, 'hotellis', NULL), (4, 6, 'hotellis', NULL),
    (4, 8, 'hotellis', NULL),
    (5, 1, 'hotellis', 'Free Wi-Fi'), (5, 2, 'hotellis', NULL),
    (5, 3, 'hotellis', NULL), (5, 6, 'hotellis', NULL),
    (5, 8, 'hotellis', NULL),
    (6, 1, 'hotellis', 'Free Wi-Fi'), (6, 2, 'hotellis', NULL),
    (6, 3, 'hotellis', NULL), (6, 4, 'hotellis', NULL),
    (6, 6, 'hotellis', NULL), (6, 8, 'hotellis', NULL);

COMMIT;
