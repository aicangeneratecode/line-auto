const placeId = 'ChIJNUtDoNdvWkcRvvt0vYv4E1I';
const destination = encodeURIComponent('LINE-AUTO, Bore Stankovića 6lj, Beograd, Serbia');

export const COMPANY = {
    name: 'LINE AUTO',
    phone: '+381 69 504 46 22',
    phoneLink: '+381695044622',
    email: 'lineauto@gmail.com',
    address: 'Bore Stankovića 6lj, 11030 Beograd',
    workingHours: 'Пн–Сб: 09:00 – 18:00',
    telegram: 'https://t.me/Line_Auto_LimarLab',
    whatsapp: 'https://wa.me/381695044622',
    googleMaps: `https://www.google.com/maps/search/?api=1&query=${destination}&query_place_id=${placeId}`,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${destination}&destination_place_id=${placeId}`,
    instagram: 'https://instagram.com/lineauto',
    facebook: 'https://facebook.com/lineauto',
  } as const;