document.getElementById("analyzeBtn").addEventListener("click", analyze);

async function analyze() {
  const url = document.getElementById("urlInput").value;

  document.getElementById("loading").classList.remove("hidden");
  document.getElementById("resultSection").classList.add("hidden");

  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url })
  });

  const data = await res.json();

  document.getElementById("loading").classList.add("hidden");
  document.getElementById("resultSection").classList.remove("hidden");

  // SCORE
  document.getElementById("scoreValue").textContent = data.score;
  const bar = document.getElementById("scoreBar");
  bar.style.width = data.score + "%";

  if (data.score >= 80) bar.className = "progress-bar bg-success";
  else if (data.score >= 50) bar.className = "progress-bar bg-warning";
  else bar.className = "progress-bar bg-danger";

  // METRICS (UI level)
  document.getElementById("healthScore").textContent = data.score + "%";
  document.getElementById("contentScore").textContent =
    Math.max(data.score - 10, 0) + "%";
  document.getElementById("securityScore").textContent =
    url.startsWith("https") ? "100%" : "50%";

  // CLEAR LISTS
  errorList.innerHTML = "";
  warningList.innerHTML = "";
  successList.innerHTML = "";

  // DISTRIBUTE FEEDBACK
  data.feedback.forEach(msg => {
    const li = document.createElement("li");
    li.className = "list-group-item";

    if (msg.toLowerCase().includes("missing") || msg.toLowerCase().includes("not")) {
      errorList.appendChild(li).textContent = msg;
    } else if (msg.toLowerCase().includes("should")) {
      warningList.appendChild(li).textContent = msg;
    } else {
      successList.appendChild(li).textContent = msg;
    }
  });
}
