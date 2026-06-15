const DEMO_API_URL =  "http://localhost:8005/public/api/v1/ingest/process" ;

async function callDemoApi(payload, { timeout = 8000, signal } = {}) {
  const controller = new AbortController();
  const mergedSignal = signal ?? controller.signal;
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    console.log(`Calling demo API at ${DEMO_API_URL} with payload:`, payload?.payload);
    
    // Convert payload to FormData
    const formData = new FormData();
    appendToFormData(formData, payload?.payload);
    
    const res = await fetch(DEMO_API_URL, {
      method: "POST",
      body: formData,
      signal: mergedSignal,
    });

    clearTimeout(timer);

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Demo API returned ${res.status}: ${text}`);
    }

    const json = await res.json();
    return json;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Convert nested object to FormData with flattened keys
 * For nested objects, serializes them as JSON strings
 */
function appendToFormData(formData, data, parentKey = "") {
  if (data === null || data === undefined) {
    return;
  }

  if (Array.isArray(data)) {
    // For arrays, append as JSON string
    formData.append(parentKey, JSON.stringify(data));
  } else if (typeof data === "object" && data.constructor === Object) {
    // For objects, iterate and append each property
    Object.keys(data).forEach((key) => {
      const value = data[key];
      const newKey = parentKey ? `${parentKey}.${key}` : key;

      if (value === null || value === undefined) {
        formData.append(newKey, "");
      } else if (typeof value === "object") {
        // For nested objects/arrays, serialize as JSON
        formData.append(newKey, JSON.stringify(value));
      } else {
        // For primitive values, append directly
        formData.append(newKey, String(value));
      }
    });
  } else {
    // For primitive values
    formData.append(parentKey, String(data));
  }
}

export function getGapHeatmapData(payload, opts = {}) {
  return callDemoApi({ type: "gap_heatmap", payload }, opts);
}

export function getDistributionSuggestionData(payload, opts = {}) {
  return callDemoApi({ type: "distribution_suggestion", payload }, opts);
}

export const DEMO_API_URL_CONST = DEMO_API_URL;
