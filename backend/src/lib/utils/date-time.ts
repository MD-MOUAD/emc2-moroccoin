export const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;

export const oneWeekFromNow = () =>
  new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

export const oneDayFromNow = () =>
  new Date(Date.now() + 1 * 24 * 60 * 60 * 1000);

export const fortyFiveMinutesFromNow = (): Date => {
  const now = new Date();
  now.setMinutes(now.getMinutes() + 45);
  return now;
};

export const fifteenMinutesFromNow = () =>
  new Date(Date.now() + 15 * 60 * 1000);

export const tenMinutesAgo = (): Date => new Date(Date.now() - 10 * 60 * 1000);

export const fiveMinutesAgo = (): Date => new Date(Date.now() - 5 * 60 * 1000);

export const anHourFromNow = (): Date => new Date(Date.now() + 60 * 60 * 1000);
