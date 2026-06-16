import { fallbackDashboardPayload } from "../data/catalogDashboardData.js";

// const DASHBOARD_ENDPOINT = "/api/v1/gap-analysis/dashboard";

export async function fetchDashboardData({ signal, fallbackPayload = fallbackDashboardPayload } = {}) {
  try {
    console.log("Attempting to fetch dashboard data from API...");
    const formData = new FormData();
    Object.entries(fallbackPayload || {}).forEach(([key, value]) => {
      const formValue = value !== null && typeof value === "object"
        ? JSON.stringify(value)
        : String(value ?? "");
      formData.append(key, formValue);
    });

    const response = await fetch(createDashboardUrl(), {
      method: "POST",
      body: formData,
      signal,
    });

    if (!response.ok) {
      console.warn(`Dashboard API request failed with ${response.status}, falling back to static data.`);
      return normalizeDashboardPayload(fallbackPayload);
    }

    const apiPayload = await response.json();
    console.log("Dashboard data fetched from API successfully.");
    return normalizeDashboardPayload(apiPayload);
  } catch (error) {
    if (error?.name === "AbortError") {
      throw error;
    }

    console.warn("Dashboard API fetch failed, falling back to static data.", error);
    return normalizeDashboardPayload(fallbackPayload);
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

function createDashboardUrl() {
  const baseUrl = "http://localhost:8005/public/api/v1/ingest/process";
  console.log(`Dashboard API URL: ${baseUrl}`);
  return baseUrl;
}

export function normalizeDashboardPayload(payload) {
  const result = payload?.result ?? payload;
  const dashboard = result?.dashboard ?? result ?? {};
  const rawGaps = dashboard.heatmap
    ? flattenHeatmap(dashboard.heatmap)
    : dashboard.gaps ?? dashboard.gapHeatmap ?? dashboard.gap_heatmap ?? [];
  const rawSuggestions = dashboard.pending_review ?? dashboard.suggestions ?? dashboard.descriptionSuggestions ?? dashboard.description_suggestions ?? [];

  return {
    gaps: Array.isArray(rawGaps) ? rawGaps.map(normalizeGap) : [],
    suggestions: Array.isArray(rawSuggestions) ? rawSuggestions.map(normalizeSuggestion) : [],
    graphData: dashboard.graph_data ?? dashboard.graphData ?? {},
    summary: dashboard.summary ?? result.summary ?? {},
  };
}

function flattenHeatmap(heatmap) {
  if (!heatmap || typeof heatmap !== "object") {
    return [];
  }

  return Object.values(heatmap).flat();
}

function normalizeGap(gap) {
  return {
    sku: String(gap.sku ?? gap.SKU ?? ""),
    name: String(gap.name ?? gap.productName ?? gap.product_name ?? gap.product ?? ""),
    attr: String(gap.attr ?? gap.attribute ?? gap.missingAttribute ?? gap.missing_attribute ?? ""),
    cat: String(gap.cat ?? gap.category ?? ""),
    freq: Number(gap.freq ?? gap.queryFrequency ?? gap.query_frequency ?? gap.frequency ?? gap.query_frequency ?? 0),
    priority: normalizePriority(gap.priority),
    conf: normalizeConfidence(gap.conf ?? gap.confidence ?? gap.confidence_score ?? gap.generation_confidence),
    lastSeen: String(
      gap.lastSeen ?? gap.last_seen ?? gap.lastSeenAt ?? gap.last_seen_at ?? gap.last_detected_at ?? gap.lastDetectedAt ?? gap.latest_search_query ?? ""
    ),
  };
}

function normalizeSuggestion(suggestion) {
  const oldDescription =
    suggestion.oldDesc ??
    suggestion.oldDescription ??
    suggestion.old_description ??
    suggestion.old_description_html ??
    suggestion.currentDescription ??
    suggestion.current_description ??
    "";

  const revisedDescription =
    suggestion.newDesc ??
    suggestion.newDescription ??
    suggestion.new_description ??
    suggestion.revisedDescription ??
    suggestion.revised_description ??
    suggestion.revised_description_html ??
    suggestion.suggestedDescription ??
    suggestion.suggested_description ??
    "";

  return {
    id: suggestion.id ?? suggestion.gap_id ?? null,
    sku: String(suggestion.sku ?? suggestion.SKU ?? ""),
    name: String(suggestion.name ?? suggestion.productName ?? suggestion.product_name ?? suggestion.product ?? ""),
    attr: String(suggestion.attr ?? suggestion.attribute ?? suggestion.missingAttribute ?? suggestion.missing_attribute ?? ""),
    suggestedVal: String(
      suggestion.suggestedVal ?? suggestion.suggestedValue ?? suggestion.suggested_value ?? suggestion.suggested_attribute_value ?? ""
    ),
    oldDesc: String(oldDescription),
    newDesc: String(revisedDescription),
    old_description: String(oldDescription),
    revised_description: String(revisedDescription),
    conf: normalizeConfidence(
      suggestion.conf ?? suggestion.confidence ?? suggestion.confidence_score ?? suggestion.generation_confidence
    ),
    status: normalizeStatus(suggestion.status ?? suggestion.review_status),
    priority: normalizePriority(suggestion.priority),
    submittedAt: String(
      suggestion.submittedAt ?? suggestion.submitted_at ?? suggestion.createdAt ?? suggestion.created_at ?? suggestion.generated_at ?? ""
    ),
    model: String(
      suggestion.model ?? suggestion.modelVersion ?? suggestion.model_version ?? suggestion.llm_model ?? ""
    ),
    promptVersion: String(suggestion.prompt_version ?? ""),
  };
}

function normalizeConfidence(value) {
  const confidence = Number(value ?? 0);
  return confidence > 1 ? confidence / 100 : confidence;
}

function normalizePriority(value) {
  const priority = String(value ?? "Low").toLowerCase();
  if (priority === "critical") return "Critical";
  if (priority === "high") return "High";
  if (priority === "medium") return "Medium";
  return "Low";
}

function normalizeStatus(value) {
  const status = String(value ?? "Pending review").toLowerCase();
  if (status === "approved") return "Approved";
  if (status === "rejected") return "Rejected";
  return "Pending review";
}

export async function approveSuggestionApi(suggestionId) {
  const payload = {
    reviewed_by: "ganesh",
    review_comment: "Approved"
  };

  let baseUrl = "http://localhost:8005";
  try {
    const dashboardUrl = createDashboardUrl();
    const urlObj = new URL(dashboardUrl);
    baseUrl = urlObj.origin;
  } catch (e) {
    console.warn("Failed to derive origin from createDashboardUrl, using fallback:", e);
  }

  const url = `${baseUrl}/api/v1/gap-analysis/approve-suggestion/${suggestionId}`;
  console.log(`Approving suggestion ${suggestionId} at URL: ${url}`);

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`API returned status ${response.status}`);
  }

  return await response.json();
}
