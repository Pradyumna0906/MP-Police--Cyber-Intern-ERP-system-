const logger = require('../utils/logger');

const INDIAN_HOLIDAYS = {
  2025: [
    { date: '2025-01-14', name: 'Makar Sankranti' },
    { date: '2025-01-26', name: 'Republic Day' },
    { date: '2025-02-26', name: 'Maha Shivaratri' },
    { date: '2025-03-14', name: 'Holi' },
    { date: '2025-03-31', name: 'Id-ul-Fitr' },
    { date: '2025-04-06', name: 'Ram Navami' },
    { date: '2025-04-10', name: 'Mahavir Jayanti' },
    { date: '2025-04-14', name: 'Dr. Ambedkar Jayanti' },
    { date: '2025-04-18', name: 'Good Friday' },
    { date: '2025-05-01', name: 'May Day' },
    { date: '2025-05-12', name: 'Buddha Purnima' },
    { date: '2025-06-07', name: 'Id-ul-Zuha (Bakrid)' },
    { date: '2025-07-06', name: 'Muharram' },
    { date: '2025-08-15', name: 'Independence Day' },
    { date: '2025-08-16', name: 'Janmashtami' },
    { date: '2025-09-05', name: 'Milad-un-Nabi' },
    { date: '2025-10-02', name: 'Mahatma Gandhi Jayanti' },
    { date: '2025-10-02', name: 'Dussehra' },
    { date: '2025-10-20', name: 'Diwali' },
    { date: '2025-10-21', name: 'Diwali Holiday' },
    { date: '2025-11-05', name: 'Guru Nanak Jayanti' },
    { date: '2025-12-25', name: 'Christmas' },
  ],
  2026: [
    { date: '2026-01-14', name: 'Makar Sankranti' },
    { date: '2026-01-26', name: 'Republic Day' },
    { date: '2026-02-16', name: 'Maha Shivaratri' },
    { date: '2026-03-03', name: 'Holi' },
    { date: '2026-03-20', name: 'Id-ul-Fitr' },
    { date: '2026-03-26', name: 'Ram Navami' },
    { date: '2026-03-31', name: 'Mahavir Jayanti' },
    { date: '2026-04-03', name: 'Good Friday' },
    { date: '2026-04-14', name: 'Dr. Ambedkar Jayanti' },
    { date: '2026-05-01', name: 'May Day' },
    { date: '2026-05-31', name: 'Buddha Purnima' },
    { date: '2026-05-27', name: 'Id-ul-Zuha (Bakrid)' },
    { date: '2026-06-26', name: 'Muharram' },
    { date: '2026-08-05', name: 'Janmashtami' },
    { date: '2026-08-15', name: 'Independence Day' },
    { date: '2026-08-25', name: 'Milad-un-Nabi' },
    { date: '2026-10-02', name: 'Mahatma Gandhi Jayanti' },
    { date: '2026-10-19', name: 'Dussehra' },
    { date: '2026-11-08', name: 'Diwali' },
    { date: '2026-11-09', name: 'Diwali Holiday' },
    { date: '2026-11-24', name: 'Guru Nanak Jayanti' },
    { date: '2026-12-25', name: 'Christmas' },
  ],
};

const fetchHolidays = async (year) => {
  try {
    const https = require('https');
    return new Promise((resolve) => {
      const url = `https://date.nager.at/api/v3/PublicHolidays/${year}/IN`;
      https
        .get(url, (res) => {
          let data = '';
          res.on('data', (chunk) => {
            data += chunk;
          });
          res.on('end', () => {
            try {
              const holidays = JSON.parse(data);
              if (Array.isArray(holidays)) {
                resolve(
                  holidays.map((h) => ({
                    date: h.date,
                    name: h.localName || h.name,
                  }))
                );
              } else {
                resolve(INDIAN_HOLIDAYS[year] || []);
              }
            } catch {
              resolve(INDIAN_HOLIDAYS[year] || []);
            }
          });
        })
        .on('error', () => {
          resolve(INDIAN_HOLIDAYS[year] || []);
        });
    });
  } catch (error) {
    logger.error(`Holiday fetch error: ${error.message}`);
    return INDIAN_HOLIDAYS[year] || [];
  }
};

const getHolidaysForMonth = async (month, year) => {
  const holidays = await fetchHolidays(year);
  return holidays.filter((h) => {
    const d = new Date(h.date);
    return d.getMonth() + 1 === month;
  });
};

const isHoliday = async (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const holidays = await fetchHolidays(year);
  const dateStr = d.toISOString().split('T')[0];
  return holidays.find((h) => h.date === dateStr) || null;
};

const isSunday = (date) => {
  return new Date(date).getDay() === 0;
};

module.exports = { fetchHolidays, getHolidaysForMonth, isHoliday, isSunday };
