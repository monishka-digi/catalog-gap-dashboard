import axios from "axios";

const DEMO_API_URL = "http://localhost:8005/public/api/v1/ingest/process";

async function callDemoApi({ type, payload }, { timeout = 8000, signal } = {}) {
  try {
    console.log(`Calling demo API at ${DEMO_API_URL} with type: ${type}`, payload);

    // Create FormData with payload as form field
    const formData = new FormData();
    formData.append("payload", JSON.stringify(payload));

    const response = await axios.post(DEMO_API_URL, formData, {
      timeout,
      signal,
      headers: {
        "Content-Type": "multipart/form-data",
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
