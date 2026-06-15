import axios from "axios";

const DEMO_API_URL = "http://localhost:8005/public/api/v1/ingest/process";

async function callDemoApi({ type, payload }, { timeout = 8000, signal } = {}) {
  try {
    console.log(`Calling demo API at ${DEMO_API_URL} with type: ${type}`, payload);

    const response = await axios.post(DEMO_API_URL, payload, {
      timeout,
      signal,
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log("Demo API response:", response.data);
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(`Demo API returned ${error.response.status}: ${error.response.statusText}`);
    } else if (error.code === "ECONNABORTED") {
      throw new Error("Demo API request timeout");
    }
    throw error;
  }
}


export function getGapHeatmapData(payload, opts = {}) {
  return callDemoApi({ type: "gap_heatmap", payload }, opts);
}

export function getDistributionSuggestionData(payload, opts = {}) {
  return callDemoApi({ type: "distribution_suggestion", payload }, opts);
}

export const DEMO_API_URL_CONST = DEMO_API_URL;
