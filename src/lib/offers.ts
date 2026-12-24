// Prices, dates and seat limits for everything the site sells. The booking
// function keeps its own copy (api/book.ts, same as the other functions, which
// import nothing from src/), so change both together.

export const WEEKEND = {
  name: "AI Builder Weekend",
  price: 999,
  /** Each, when two or more children are booked together. */
  groupPrice: 799,
  seats: 30,
  time: "11:00 am to 1:30 pm",
  classes: "Classes 6 to 12",
};

export const PROGRAM = {
  name: "AI Builder Program",
  price: 4999,
  starts: "Saturday 6 February 2027",
  weeks: 4,
};

export const SCHOOL = {
  /** A weekend just for one school's students. Parents pay WEEKEND.groupPrice
   *  each through /weekend?group=School+Name&batch=9-jan, so the school pays
   *  nothing. In the afternoon, because the open batch has the morning. */
  weekendTime: "3:30 to 6:00 pm",
  weekendMin: 25,
  freeTrainingFrom: 40,
  teacherSession: 9999,
  buildDay: 24999,
  extraStudent: 399,
  both: 29999,
};

export type Batch = {
  id: string;
  /** Saturday, 11:00 IST. Booking closes when it starts. */
  starts: string;
  label: string;
  full?: boolean;
};

export const BATCHES: Batch[] = [
  { id: "2-jan", starts: "2027-01-02T11:00:00+05:30", label: "2 and 3 January" },
  { id: "9-jan", starts: "2027-01-09T11:00:00+05:30", label: "9 and 10 January" },
  { id: "16-jan", starts: "2027-01-16T11:00:00+05:30", label: "16 and 17 January" },
  { id: "23-jan", starts: "2027-01-23T11:00:00+05:30", label: "23 and 24 January" },
  { id: "30-jan", starts: "2027-01-30T11:00:00+05:30", label: "30 and 31 January" },
];

export const upcoming = (now: Date): Batch[] => BATCHES.filter((b) => new Date(b.starts) > now);

export function weekendTotal(children: number, withSchool = false): number {
  return withSchool || children >= 2 ? children * WEEKEND.groupPrice : WEEKEND.price;
}

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
