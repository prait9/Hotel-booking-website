import { Router } from 'express';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_GUESTS = 20;

class BadRequest extends Error {}

function parseDate(value, name) {
  if (value === undefined || value === '') return null;
  if (typeof value !== 'string' || !ISO_DATE.test(value)) {
    throw new BadRequest(`${name} must be a date in YYYY-MM-DD format`);
  }
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new BadRequest(`${name} is not a valid date`);
  }
  return value;
}

function parseGuests(value) {
  if (value === undefined || value === '') return 1;
  const guests = Number(value);
  if (!Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS) {
    throw new BadRequest(`guests must be a whole number from 1 to ${MAX_GUESTS}`);
  }
  return guests;
}

function parseSearch(query) {
  const checkIn = parseDate(query.checkIn, 'checkIn');
  const checkOut = parseDate(query.checkOut, 'checkOut');
  if ((checkIn === null) !== (checkOut === null)) {
    throw new BadRequest('Give both checkIn and checkOut, or neither');
  }
  if (checkIn !== null && checkIn >= checkOut) {
    throw new BadRequest('checkOut must be after checkIn');
  }
  return { checkIn, checkOut, guests: parseGuests(query.guests) };
}

// priceFrom is the cheapest room type that still has a bookable room for
// the guests that is free on the dates (same rules as the database triggers:
// capacity = beds + extra beds, only confirmed bookings block a room).
// It is NULL when the hotel has no such room.
const HOTELS_SQL = `
  SELECT
    h.Hotelli_ID AS id,
    h.Nimi AS name,
    h.Tärnide_arv AS stars,
    h.Aadress AS address,
    h.Asula AS city,
    (SELECT p.Pildi_URL FROM Hotelli_pilt p
      WHERE p.Hotelli_ID = h.Hotelli_ID
      ORDER BY p.Järjekorranumber LIMIT 1) AS imageUrl,
    (SELECT p.Pildiallkiri FROM Hotelli_pilt p
      WHERE p.Hotelli_ID = h.Hotelli_ID
      ORDER BY p.Järjekorranumber LIMIT 1) AS imageCaption,
    (SELECT COUNT(*) FROM Tuba t
      JOIN Hotelli_toatüüp ht USING (Hotelli_toatüübi_ID)
      WHERE ht.Hotelli_ID = h.Hotelli_ID) AS roomCount,
    (SELECT MIN(ht.Ööhind) FROM Hotelli_toatüüp ht
      JOIN Tuba t USING (Hotelli_toatüübi_ID)
      WHERE ht.Hotelli_ID = h.Hotelli_ID
        AND t.On_broneeritav = 1
        AND t.Voodikohtade_arv + t.Lisavoodite_ülempiir >= $guests
        AND ($checkIn IS NULL OR NOT EXISTS (
          SELECT 1 FROM Broneering b
          WHERE b.Toa_ID = t.Toa_ID
            AND b.Seisund = 'kinnitatud'
            AND b.Saabumiskuupäev < $checkOut
            AND b.Lahkumiskuupäev > $checkIn))) AS priceFrom
  FROM Hotell h
  ORDER BY h.Hotelli_ID
`;

const AMENITIES_SQL = `
  SELECT ht.Hotelli_ID AS hotelId, t.Nimetus AS name
  FROM Hotelli_teenus ht
  JOIN Teenus_või_mugavus t USING (Teenuse_või_mugavuse_ID)
  WHERE ht.Asukoht = 'hotellis'
  ORDER BY ht.Hotelli_ID, t.Teenuse_või_mugavuse_ID
`;

export default function createHotelsRouter(db) {
  const router = Router();
  const hotelsStmt = db.prepare(HOTELS_SQL);
  const amenitiesStmt = db.prepare(AMENITIES_SQL);

  // GET /api/hotels?checkIn=2026-12-18&checkOut=2026-12-21&guests=2
  router.get('/', (req, res) => {
    let search;
    try {
      search = parseSearch(req.query);
    } catch (err) {
      if (err instanceof BadRequest) {
        return res.status(400).json({ error: err.message });
      }
      throw err;
    }

    const hotels = hotelsStmt.all({
      $checkIn: search.checkIn,
      $checkOut: search.checkOut,
      $guests: search.guests,
    });

    const amenitiesByHotel = new Map();
    for (const { hotelId, name } of amenitiesStmt.all()) {
      if (!amenitiesByHotel.has(hotelId)) amenitiesByHotel.set(hotelId, []);
      amenitiesByHotel.get(hotelId).push(name);
    }

    res.json(
      hotels.map((hotel) => ({
        ...hotel,
        amenities: amenitiesByHotel.get(hotel.id) ?? [],
      })),
    );
  });

  return router;
}
