const demo = require("../data/demoData");

async function tryDb(fn) {
  try {
    const data = await fn();
    return { data, demoMode: false };
  } catch (err) {
    if (demo.isDbUnavailable(err)) {
      return { data: null, demoMode: true, err };
    }
    throw err;
  }
}

function withDemoFlag(res, payload, demoMode) {
  if (demoMode) {
    return res.json({ ...payload, demoMode: true });
  }
  return res.json(payload);
}

module.exports = { tryDb, withDemoFlag, demo };
