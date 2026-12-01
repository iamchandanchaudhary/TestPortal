const Subject = require("../models/Subject");
const Test = require("../models/Test");
const TestResult = require("../models/TestResult");
const User = require("../models/User");

const daysInChart = 7;
const activityLimit = 5;
const dayInMs = 24 * 60 * 60 * 1000;

function getChartDates(now, formatter) {
  const parts = Object.fromEntries(formatter.formatToParts(now).map(({ type, value }) => [type, value]));
  const today = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
  return Array.from({ length: daysInChart }, (_, index) => {
    const date = new Date(today - (daysInChart - 1 - index) * dayInMs);
    return date.toISOString().slice(0, 10);
  });
}

async function recentActivity(Model, type, titleField) {
  const records = await Model.find({ createdAt: { $type: "date" } })
    .select(`${titleField} createdAt`)
    .sort({ createdAt: -1, _id: -1 })
    .limit(activityLimit)
    .lean();
  return records.map((record) => ({
    id: `${type}:${record._id}`,
    type,
    title: record[titleField],
    createdAt: record.createdAt,
  }));
}

const getDashboard = async (req, res) => {
  const { timeZone = "UTC" } = req.query;
  let formatter;
  try {
    if (typeof timeZone !== "string" || /^[+-]/.test(timeZone)) throw new RangeError();
    formatter = new Intl.DateTimeFormat("en", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  } catch {
    return res.status(400).json({ success: false, message: "Invalid dashboard time zone." });
  }

  const now = new Date();
  const dates = getChartDates(now, formatter);
  // Start early enough to include the first day in every supported time zone.
  const earliest = new Date(Date.parse(dates[0]) - dayInMs);

  try {
    const [tests, subjects, students, attempts, dailyCounts, recentTests, recentSubjects, recentAttempts] = await Promise.all([
      Test.countDocuments(),
      Subject.countDocuments(),
      User.countDocuments(),
      TestResult.countDocuments(),
      TestResult.aggregate([
        { $match: { createdAt: { $gte: earliest, $lte: now } } },
        { $group: {
          _id: { $dateToString: { date: "$createdAt", format: "%Y-%m-%d", timezone: formatter.resolvedOptions().timeZone } },
          count: { $sum: 1 },
        } },
      ]),
      recentActivity(Test, "test", "name"),
      recentActivity(Subject, "subject", "name"),
      recentActivity(TestResult, "attempt", "testName"),
    ]);

    const countsByDate = new Map(dailyCounts.map(({ _id, count }) => [_id, count]));
    const submissions = dates.map((date) => ({ date, count: countsByDate.get(date) ?? 0 }));
    const activity = [...recentTests, ...recentSubjects, ...recentAttempts]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, activityLimit);

    res.json({ success: true, dashboard: { totals: { tests, subjects, students, attempts }, submissions, activity } });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    res.status(500).json({ success: false, message: "Unable to load the dashboard." });
  }
};

module.exports = { getDashboard };
