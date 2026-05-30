-- Запустить один раз: psql -U postgres -d autosales -f backend/schema.sql

DROP TABLE IF EXISTS buyers CASCADE;
DROP TABLE IF EXISTS cars CASCADE;
DROP TABLE IF EXISTS stores CASCADE;

CREATE TABLE cars (
  id           SERIAL PRIMARY KEY,
  brand        VARCHAR(100) NOT NULL,
  model        VARCHAR(100) NOT NULL,
  year         INTEGER,
  power        INTEGER,
  transmission VARCHAR(10)  CHECK (transmission IN ('AT', 'MT')),
  condition    VARCHAR(20)  CHECK (condition IN ('New', 'Used')),
  mileage      INTEGER      DEFAULT 0,
  features     TEXT,
  price        NUMERIC(14,2) NOT NULL
);

CREATE TABLE buyers (
  id                   SERIAL PRIMARY KEY,
  full_name            VARCHAR(200) NOT NULL,
  phone                VARCHAR(50),
  email                VARCHAR(150),
  city                 VARCHAR(100),
  preferred_brand      VARCHAR(100),
  preferred_model      VARCHAR(100),
  preferred_year       INTEGER,
  preferred_condition  VARCHAR(20) DEFAULT 'Any',
  max_price            NUMERIC(14,2) NOT NULL
);

CREATE TABLE stores (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(200) NOT NULL,
  address       TEXT,
  phone         VARCHAR(50),
  working_hours VARCHAR(100)
);

-- ─── Начальные данные ──────────────────────────────────────

INSERT INTO cars (brand, model, year, power, transmission, condition, mileage, features, price) VALUES
  ('Toyota',        'Camry',    2022, 150, 'AT', 'New',  0,     'Climate control, leather seats',       2800000),
  ('BMW',           '3 Series', 2019, 184, 'AT', 'Used', 45000, 'Panoramic roof, navigation',           3200000),
  ('Volkswagen',    'Passat',   2020, 150, 'MT', 'Used', 28000, 'Heated seats, rear camera',            1950000),
  ('Mercedes-Benz', 'C-Class',  2023, 204, 'AT', 'New',  0,     'Ambient lighting, MBUX',               4500000),
  ('Hyundai',       'Sonata',   2021, 180, 'AT', 'Used', 22000, 'Wireless charging, Apple CarPlay',     2100000),
  ('Kia',           'K5',       2022, 180, 'AT', 'New',  0,     'Electric seats, LED headlights',       2350000),
  ('Audi',          'A4',       2018, 150, 'MT', 'Used', 67000, 'Virtual cockpit, quattro',             2600000),
  ('Skoda',         'Octavia',  2021, 150, 'MT', 'Used', 15000, 'DSG, parking sensors',                 1700000);

INSERT INTO buyers (full_name, phone, email, city, preferred_brand, preferred_model, preferred_year, preferred_condition, max_price) VALUES
  ('Ivanov Alexey',    '+7 (912) 345-67-89', 'ivanov@mail.ru',    'Moscow',          'Toyota',        'Camry',    2020, 'Any',  3000000),
  ('Petrova Maria',    '+7 (923) 456-78-90', 'petrova@gmail.com', 'St. Petersburg',  'BMW',           '3 Series', 2018, 'Any',  3500000),
  ('Sidorov Dmitry',   '+7 (934) 567-89-01', 'sidorov@yandex.ru', 'Kazan',           'Volkswagen',    '',         2019, 'Used', 2000000),
  ('Kozlova Elena',    '+7 (945) 678-90-12', 'kozlova@mail.ru',   'Novosibirsk',     '',              '',         2021, 'New',  2500000),
  ('Novikov Igor',     '+7 (956) 789-01-23', 'novikov@gmail.com', 'Yekaterinburg',   'Mercedes-Benz', 'C-Class',  2022, 'New',  5000000);

INSERT INTO stores (name, address, phone, working_hours) VALUES
  ('AutoPrestige',   '15 Lenin St.',    '+7 (495) 123-45-67', '09:00–21:00'),
  ('MotorWorld',     '42 Victory Ave.', '+7 (495) 234-56-78', '10:00–20:00'),
  ('AutoCenter Plus','88 Soviet St.',   '+7 (495) 345-67-89', '08:00–22:00');
