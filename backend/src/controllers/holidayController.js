const { fetchHolidays, getHolidaysForMonth } = require('../services/holidayService');
const ApiResponse = require('../utils/apiResponse');

exports.getHolidays = async (req, res, next) => {
  try {
    const { year } = req.query;
    const targetYear = year ? parseInt(year, 10) : new Date().getFullYear();
    const holidays = await fetchHolidays(targetYear);
    ApiResponse.success(res, holidays);
  } catch (error) {
    next(error);
  }
};

exports.getMonthlyHolidays = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    if (!month || !year) {
      return ApiResponse.error(res, 'Month and year are required.', 400);
    }
    const holidays = await getHolidaysForMonth(
      parseInt(month, 10),
      parseInt(year, 10)
    );
    ApiResponse.success(res, holidays);
  } catch (error) {
    next(error);
  }
};
