import { Router } from "express";

const router = Router();

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

const schema = {
  type: "OBJECT",
  properties: {
    currency: { type: "STRING" },
    currencyName: { type: "STRING" },
    transportation: { type: "NUMBER" },
    accommodation: { type: "NUMBER" },
    food: { type: "NUMBER" },
    activities: { type: "NUMBER" },
    other: { type: "NUMBER" },
  },
  required: [
    "currency",
    "currencyName",
    "transportation",
    "accommodation",
    "food",
    "activities",
    "other",
  ],
};

const fields = [
  "transportation",
  "accommodation",
  "food",
  "activities",
  "other",
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateWithGemini(prompt, key) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: schema,
          },
        }),
        signal: AbortSignal.timeout(30000),
      }
    );

    if (response.ok) {
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("");

      if (!text) throw new Error("Empty Gemini response");

      return JSON.parse(text);
    }

    const errorText = await response.text();

    console.error(
      `Gemini attempt ${attempt} failed:`,
      response.status,
      errorText.slice(0, 200)
    );

    if (![429, 500, 502, 503, 504].includes(response.status)) {
      throw new Error(`Gemini returned ${response.status}`);
    }

    if (attempt < 3) {
      await sleep(attempt * 1500);
    }
  }

  throw new Error("Gemini unavailable after retries");
}

// Approximate INR fallback.
// These are broad planning assumptions, not live market prices.
function createFallback({
  days,
  travellers,
  travelMode,
  accommodation,
}) {
  const transportRates = {
    Flight: 12000,
    Train: 2500,
    Bus: 1500,
    Car: 5000,
  };

  const accommodationRates = {
    Budget: 1200,
    Standard: 3000,
    Luxury: 8000,
  };

  const transport = transportRates[travelMode] || 5000;
  const hotel = accommodationRates[accommodation] || 3000;

  const transportation = transport * travellers;
  const accommodationCost = hotel * days * Math.ceil(travellers / 2);
  const food = 1000 * days * travellers;
  const activities = 500 * days * travellers;
  const other = 300 * days * travellers;

  return {
    currency: "INR",
    currencyName: "Indian Rupee",
    transportation,
    accommodation: accommodationCost,
    food,
    activities,
    other,
    source: "fallback",
  };
}

router.post("/", async (req, res) => {
  try {
    const {
      destination,
      startingCity,
      days,
      travellers,
      travelMode,
      accommodation,
      budget,
    } = req.body || {};

    const dayCount = Number(days);
    const travellerCount = Number(travellers);

    if (
      typeof destination !== "string" ||
      !destination.trim() ||
      typeof startingCity !== "string" ||
      !startingCity.trim() ||
      !Number.isInteger(dayCount) ||
      dayCount < 1 ||
      dayCount > 14 ||
      !Number.isInteger(travellerCount) ||
      travellerCount < 1 ||
      travellerCount > 20
    ) {
      return res.status(400).json({
        error: "Invalid trip details",
      });
    }

    const input = {
      destination: destination.trim(),
      startingCity: startingCity.trim(),
      days: dayCount,
      travellers: travellerCount,
      travelMode: travelMode || "Flight",
      accommodation: accommodation || "Standard",
      budget: budget || "Mid-range",
    };

    const prompt = `
You are a worldwide travel cost estimation assistant.

Estimate realistic travel expenses for this trip.

Starting city: ${input.startingCity}
Destination: ${input.destination}
Days: ${dayCount}
Travellers: ${travellerCount}
Travel mode: ${input.travelMode}
Accommodation: ${input.accommodation}
Budget: ${input.budget}

Rules:
- Return expenses in the destination country's local currency.
- Identify the correct ISO 4217 currency code.
- Transportation is round-trip for the entire group.
- Accommodation is the total hotel cost for the entire group.
- Food, activities and other expenses are for the entire group.
- Consider the number of travellers and days.
- Return reasonable approximate prices.
- Never claim these are confirmed booking prices.
- Return only valid JSON matching the schema.
`;

    let estimate;
    let source = "gemini";

    try {
      const key = process.env.GEMINI_API_KEY;

      if (!key) throw new Error("Gemini API key is not configured");

      estimate = await generateWithGemini(prompt, key);

      const currency = String(estimate.currency || "").toUpperCase();

      if (!/^[A-Z]{3}$/.test(currency)) {
        throw new Error("Invalid currency");
      }

      estimate.currency = currency;

      for (const field of fields) {
        if (
          typeof estimate[field] !== "number" ||
          !Number.isFinite(estimate[field]) ||
          estimate[field] < 0
        ) {
          throw new Error("Invalid expense estimate");
        }
      }
    } catch (error) {
      console.error("Using fallback cost estimate:", error.message);

      estimate = createFallback({
        days: dayCount,
        travellers: travellerCount,
        travelMode: input.travelMode,
        accommodation: input.accommodation,
      });

      source = "fallback";
    }

    let exchangeRate = 1;
    let rateDate = null;

    // Fallback estimates are already in INR.
    if (source === "gemini" && estimate.currency !== "INR") {
      const rateResponse = await fetch(
        `https://api.frankfurter.dev/v2/rate/${estimate.currency}/INR`,
        { signal: AbortSignal.timeout(10000) }
      );

      if (!rateResponse.ok) {
        throw new Error("Currency conversion unavailable");
      }

      const rateData = await rateResponse.json();

      exchangeRate = rateData.rate;
      rateDate = rateData.date;

      if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) {
        throw new Error("Invalid exchange rate");
      }
    }

    const localTotal = fields.reduce(
      (sum, field) => sum + estimate[field],
      0
    );

    const expensesINR = {};

    for (const field of fields) {
      expensesINR[field] = Math.round(
        estimate[field] * exchangeRate
      );
    }

    const totalINR = Object.values(expensesINR).reduce(
      (sum, value) => sum + value,
      0
    );

    res.json({
      ...input,

      currency: estimate.currency,
      currencyName: estimate.currencyName,

      localExpenses: {
        transportation: estimate.transportation,
        accommodation: estimate.accommodation,
        food: estimate.food,
        activities: estimate.activities,
        other: estimate.other,
        total: localTotal,
      },

      expensesINR,
      totalINR,
      perPersonINR: Math.round(totalINR / travellerCount),

      exchangeRate,
      rateDate,

      source,

      disclaimer:
        source === "fallback"
          ? "This is a rough INR fallback estimate based on general planning assumptions. It is not destination-specific or a live quote. Verify actual travel costs before booking."
          : "These are AI-generated estimates, not confirmed booking prices.",
    });
  } catch (error) {
    console.error("Cost estimation error:", error.message);

    res.status(502).json({
      error: "Unable to estimate trip expenses. Please try again.",
    });
  }
});

export default router;