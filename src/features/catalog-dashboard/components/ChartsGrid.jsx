import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";
import { Info } from "lucide-react";
import { Bar, Doughnut, Pie } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

function ChartsGrid({ chartData }) {
  return (
    <div className="charts-grid">
      <ChartBox
        title="Attribute Gap Insights"
        badge="Top 8"
        badgeStyle={{ background: "#e0e7ff", color: "#3730a3" }}
        description="Shows the most frequent missing attributes across catalog gaps, helping you spot which product details need the most attention."
      >
        <Bar data={chartData.frequency} options={frequencyOptions} />
      </ChartBox>
      <ChartBox
        title="Priority distribution"
        badge="By SKU count"
        badgeStyle={{ background: "#fee2e2", color: "#991b1b" }}
        description="Breaks open catalog gaps by priority level so teams can understand how many SKUs need urgent, medium, or lower-priority review."
      >
        <Doughnut data={chartData.priority} options={circleOptions} />
      </ChartBox>
      <ChartBox
        title="Gaps by product category"
        badge="All categories"
        badgeStyle={{ background: "#dcfce7", color: "#166534" }}
        description="Compares gap volume across product categories to reveal where catalog completeness issues are concentrated."
      >
        <Bar data={chartData.category} options={categoryOptions} />
      </ChartBox>
      <ChartBox
        title="Suggestion status"
        badge="Review pipeline"
        badgeStyle={{ background: "#fef9c3", color: "#854d0e" }}
        description="Summarizes suggestion workflow status, showing how many recommendations are pending, approved, rejected, or otherwise in review."
      >
        <Pie data={chartData.status} options={circleOptions} />
      </ChartBox>
    </div>
  );
}

function ChartBox({ title, badge, badgeStyle, description, children }) {
  return (
    <div className="chart-box">
      <div className="chart-title">
        <span>{title}</span>
        <span className="ct-badge" style={badgeStyle}>
          {badge}
        </span>
        <span className="chart-info">
          <button className="chart-info-btn" type="button" aria-label={`About ${title}`}>
            <Info size={14} strokeWidth={2.5} aria-hidden="true" />
          </button>
          <span className="chart-info-tooltip" role="tooltip">
            {description}
          </span>
        </span>
      </div>
      <div className="chart">{children}</div>
    </div>
  );
}

const frequencyOptions = {
  indexAxis: "y",
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { beginAtZero: true, grid: { color: "#f1f5f9" } },
    y: { ticks: { font: { size: 11 } } },
  },
};

const categoryOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    y: { beginAtZero: true, grid: { color: "#f1f5f9" } },
    x: { ticks: { font: { size: 11 } } },
  },
};

const circleOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { position: "bottom" } },
};

export default ChartsGrid;
