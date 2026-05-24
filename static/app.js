const state = {
  schema: [],
  model: null
};

const demoStartup = {
  founders_count: 3,
  founders_dif_nationality: 1,
  founders_entrepreneurial_background: 2,
  founders_male_count: 2,
  founders_female_count: 1,
  founders_degree: 4,
  university: 4,
  round_count: 3,
  investor_count: 8,
  lead_investor_count: 2,
  total_founding_amount: 1600000,
  last_round_investors_count: 4,
  last_raised_amount: 900000,
  timelapse_until_fifth_year: 10,
  facebook: 10000,
  twitter: 17000,
  linkedin: 45000,
  employs: 65,
  trade_name: 2,
  invention: 1,
  type_of_company: 3,
  startup_age: 4
};

function percent(value) {
  if (!Number.isFinite(value)) return "--";
  return `${Math.round(value * 100)}%`;
}

function moneyAwarePlaceholder(feature) {
  if (feature.type === "currency") return "Example: 500000";

  if (feature.max) {
    return `${feature.min ?? 0}-${feature.max}`;
  }

  return "0";
}

function renderForm() {
  const form = document.querySelector("#predictForm");

  form.innerHTML = state.schema.map((feature) => `
    <label>
      ${feature.label}

      <input
        name="${feature.key}"
        type="number"
        min="${feature.min ?? 0}"
        ${feature.max ? `max="${feature.max}"` : ""}
        value="${demoStartup[feature.key] ?? 0}"
        placeholder="${moneyAwarePlaceholder(feature)}"
      >
    </label>
  `).join("");
}

function renderBars(target, items, options = {}) {

  const max = Math.max(
    ...items.map((item) =>
      Math.abs(item.value || item.contribution || 0)
    ),
    0.0001
  );

  document.querySelector(target).innerHTML =
    items.slice(0, options.limit || 8).map((item) => {

      const raw = item.contribution ?? item.value;

      const width = Math.max(
        4,
        Math.round((Math.abs(raw) / max) * 100)
      );

      return `
        <div class="bar-row">

          <div class="bar-label">
            <span>${item.label}</span>

            <strong>
              ${options.signed ? raw.toFixed(3) : percent(raw)}
            </strong>
          </div>

          <div class="bar-track">
            <div
              class="bar-fill ${raw < 0 ? "negative" : ""}"
              style="--width: ${width}%"
            ></div>
          </div>

        </div>
      `;
    }).join("");
}

function renderModel(model) {

  state.model = model;

  document.querySelector("#accuracy").textContent =
    percent(model.evaluation.accuracy);

  document.querySelector("#f1").textContent =
    percent(model.evaluation.f1);

  document.querySelector("#rows").textContent =
    model.rowCount;

  document.querySelector("#silhouette").textContent =
    percent(model.clusters.silhouette);

  renderBars("#importance", model.importance, {
    limit: 10
  });

  document.querySelector("#clusters").innerHTML =
    model.clusters.profiles.map((cluster) => `
      <article class="cluster">

        <p class="eyebrow">
          Cluster ${cluster.cluster}
        </p>

        <strong>
          ${percent(cluster.successRate)}
        </strong>

        <p>
          ${cluster.size} startups
        </p>

        <ul>
          ${cluster.topFeatures.map((feature) =>
            `<li>${feature.label}</li>`
          ).join("")}
        </ul>

      </article>
    `).join("");
}

function getStartupFromForm() {

  const data = new FormData(
    document.querySelector("#predictForm")
  );

  return Object.fromEntries(
    [...data.entries()].map(([key, value]) => [
      key,
      Number(value || 0)
    ])
  );
}

async function fetchJson(url, options) {

  const response = await fetch(url, options);

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error || "Request failed.");
  }

  return payload;
}

async function loadModel() {

  const model = await fetchJson("/api/model");

  renderModel(model);
}

async function predict() {

  const result = await fetchJson("/api/predict", {

    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify({
      startup: getStartupFromForm()
    })

  });

  const score = Math.round(
    result.probability * 100
  );

  document.querySelector("#score").textContent =
    `${score}%`;

  document.querySelector(".score-ring")
    .style
    .setProperty(
      "--score-deg",
      `${score * 3.6}deg`
    );

  document.querySelector("#decision").textContent =
    result.label
      ? "Likely successful"
      : "High risk";

  document.querySelector("#cluster").textContent =
    result.nearestCluster || "--";

  renderBars(
    "#contributions",
    result.contributions.map((item) => ({
      ...item,
      value: item.contribution
    })),
    {
      signed: true,
      limit: 7
    }
  );
}

async function init() {

  const schema = await fetchJson("/api/model");

  state.schema = [
    {
      key: "founders_count",
      label: "Founders Count",
      min: 0
    },
    {
      key: "founders_dif_nationality",
      label: "Different Nationalities",
      min: 0
    },
    {
      key: "founders_entrepreneurial_background",
      label: "Entrepreneurial Background",
      min: 0
    },
    {
      key: "founders_male_count",
      label: "Male Founders",
      min: 0
    },
    {
      key: "founders_female_count",
      label: "Female Founders",
      min: 0
    },
    {
      key: "founders_degree",
      label: "Founder Degree",
      min: 0,
      max: 5
    },
    {
      key: "university",
      label: "University Strength",
      min: 0,
      max: 5
    },
    {
      key: "round_count",
      label: "Funding Rounds",
      min: 0
    },
    {
      key: "investor_count",
      label: "Investor Count",
      min: 0
    },
    {
      key: "lead_investor_count",
      label: "Lead Investors",
      min: 0
    },
    {
      key: "total_founding_amount",
      label: "Total Funding Amount",
      type: "currency",
      min: 0
    },
    {
      key: "last_round_investors_count",
      label: "Last Round Investors",
      min: 0
    },
    {
      key: "last_raised_amount",
      label: "Last Raised Amount",
      type: "currency",
      min: 0
    },
    {
      key: "timelapse_until_fifth_year",
      label: "Months Until Fifth Year",
      min: 0
    },
    {
      key: "facebook",
      label: "Facebook Followers",
      min: 0
    },
    {
      key: "twitter",
      label: "Twitter Followers",
      min: 0
    },
    {
      key: "linkedin",
      label: "LinkedIn Followers",
      min: 0
    },
    {
      key: "employs",
      label: "Employees",
      min: 0
    },
    {
      key: "trade_name",
      label: "Trade Names",
      min: 0
    },
    {
      key: "invention",
      label: "Inventions",
      min: 0
    },
    {
      key: "type_of_company",
      label: "Company Type",
      min: 1,
      max: 9
    },
    {
      key: "startup_age",
      label: "Startup Age",
      min: 0
    }
  ];

  renderForm();

  renderModel(schema);

  await predict();
}

document.querySelector("#predictButton")
  .addEventListener("click", async (event) => {

    event.preventDefault();

    try {
      await predict();
    } catch (error) {
      document.querySelector("#status").textContent =
        error.message;
    }
});

init().catch((error) => {
  document.querySelector("#status").textContent =
    error.message;
});