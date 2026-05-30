// Начальные данные для демонстрации

export const initialCars = [
  { id: 1, brand: "Toyota", model: "Camry", year: 2022, power: 150, transmission: "АКП", condition: "Новая", mileage: 0, features: "Климат-контроль, кожаный салон", price: 2800000 },
  { id: 2, brand: "BMW", model: "3 Series", year: 2019, power: 184, transmission: "АКП", condition: "С пробегом", mileage: 45000, features: "Панорамная крыша, навигация", price: 3200000 },
  { id: 3, brand: "Volkswagen", model: "Passat", year: 2020, power: 150, transmission: "МКП", condition: "С пробегом", mileage: 28000, features: "Подогрев сидений, камера", price: 1950000 },
  { id: 4, brand: "Mercedes-Benz", model: "C-Class", year: 2023, power: 204, transmission: "АКП", condition: "Новая", mileage: 0, features: "Ambient lighting, MBUX", price: 4500000 },
  { id: 5, brand: "Hyundai", model: "Sonata", year: 2021, power: 180, transmission: "АКП", condition: "С пробегом", mileage: 22000, features: "Беспроводная зарядка, Apple CarPlay", price: 2100000 },
  { id: 6, brand: "Kia", model: "K5", year: 2022, power: 180, transmission: "АКП", condition: "Новая", mileage: 0, features: "Электрические сиденья, LED фары", price: 2350000 },
  { id: 7, brand: "Audi", model: "A4", year: 2018, power: 150, transmission: "МКП", condition: "С пробегом", mileage: 67000, features: "Виртуальная кокпит, quattro", price: 2600000 },
  { id: 8, brand: "Skoda", model: "Octavia", year: 2021, power: 150, transmission: "МКП", condition: "С пробегом", mileage: 15000, features: "DSG, парктроник", price: 1700000 },
];

export const initialBuyers = [
  { id: 1, fullName: "Иванов Алексей Петрович", phone: "+7 (912) 345-67-89", email: "ivanov@mail.ru", city: "Москва", preferredBrand: "Toyota", preferredModel: "Camry", preferredYear: 2020, preferredCondition: "Любое", maxPrice: 3000000 },
  { id: 2, fullName: "Петрова Мария Сергеевна", phone: "+7 (923) 456-78-90", email: "petrova@gmail.com", city: "Санкт-Петербург", preferredBrand: "BMW", preferredModel: "3 Series", preferredYear: 2018, preferredCondition: "Любое", maxPrice: 3500000 },
  { id: 3, fullName: "Сидоров Дмитрий Николаевич", phone: "+7 (934) 567-89-01", email: "sidorov@yandex.ru", city: "Казань", preferredBrand: "Volkswagen", preferredModel: "", preferredYear: 2019, preferredCondition: "С пробегом", maxPrice: 2000000 },
  { id: 4, fullName: "Козлова Елена Викторовна", phone: "+7 (945) 678-90-12", email: "kozlova@mail.ru", city: "Новосибирск", preferredBrand: "", preferredModel: "", preferredYear: 2021, preferredCondition: "Новая", maxPrice: 2500000 },
  { id: 5, fullName: "Новиков Игорь Александрович", phone: "+7 (956) 789-01-23", email: "novikov@gmail.com", city: "Екатеринбург", preferredBrand: "Mercedes-Benz", preferredModel: "C-Class", preferredYear: 2022, preferredCondition: "Новая", maxPrice: 5000000 },
];

export const initialStores = [
  { id: 1, name: "АвтоПрестиж", address: "ул. Ленина, 15", phone: "+7 (495) 123-45-67", workingHours: "09:00–21:00" },
  { id: 2, name: "МоторМир", address: "пр. Победы, 42", phone: "+7 (495) 234-56-78", workingHours: "10:00–20:00" },
  { id: 3, name: "АвтоЦентр Плюс", address: "ул. Советская, 88", phone: "+7 (495) 345-67-89", workingHours: "08:00–22:00" },
];
