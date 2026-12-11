-- Veerud, mida algses skeemis (schema.sql) polnud, kuid mida veebileht vajab.

-- Toatüübi hind öö kohta eurodes. Hotellikaardil on "from €89 / night":
-- see on hotelli odavaima vaba sobiva toatüübi hind.
ALTER TABLE Hotelli_toatüüp
    ADD COLUMN Ööhind NUMERIC CHECK (Ööhind IS NULL OR Ööhind >= 0);
