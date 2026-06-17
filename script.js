const tickets = [
  {
    id: "HD-2417",
    type: "Help Desk",
    title: "User locked out after password reset",
    requester: "Maya Patel",
    system: "Azure AD / Microsoft 365",
    priority: "High",
    status: "SLA Risk",
    sla: "42m left",
    summary:
      "A pharmacy operations user reset their password but remains locked out of Outlook and Teams. Issue may be related to cached credentials on a mobile mail client.",
    timeline: [
      "Confirmed user identity and checked account status in directory.",
      "Verified password reset succeeded and MFA registration is active.",
      "Reviewed recent sign-in attempts and found repeated failures from mobile mail.",
      "Recommended clearing cached credentials and removing the stale mobile account connection."
    ],
    escalation:
      "Escalate to identity admin if lockouts continue after stale mobile credentials are removed.",
    resolution:
      "Clear cached credentials, reset active sessions, unlock account, and monitor sign-in logs for 15 minutes."
  },
  {
    id: "APP-1048",
    type: "Application",
    title: "Prescription queue fails after role update",
    requester: "Jordan Lee",
    system: "Scriptly Workflow",
    priority: "High",
    status: "Escalated",
    sla: "1h 12m left",
    summary:
      "A newly promoted user can open the prescription dashboard but receives an authorization error when moving items from review to verification.",
    timeline: [
      "Confirmed the user can authenticate and access the dashboard.",
      "Reproduced the error when changing prescription state from Review to Verification.",
      "Compared role permissions against a working user with the same title.",
      "Captured timestamp, user role, workflow action, and expected permission group for engineering review."
    ],
    escalation:
      "Send to application engineering with user role, affected workflow, reproduction steps, and permission comparison.",
    resolution:
      "Refresh role mapping, verify permission sync, and add regression coverage for role changes on workflow transitions."
  },
  {
    id: "HD-2391",
    type: "Help Desk",
    title: "VPN connects but shared drive is unavailable",
    requester: "Nicole Brown",
    system: "VPN / File Share",
    priority: "Medium",
    status: "In Progress",
    sla: "3h 08m left",
    summary:
      "Remote user reports VPN connection is active, but mapped drives and internal file shares do not load.",
    timeline: [
      "Confirmed public internet and VPN connection are both active.",
      "Checked whether the issue affects one user or multiple users.",
      "Validated that the user can access browser-based internal apps.",
      "Identified likely DNS or mapped drive refresh issue after VPN connection."
    ],
    escalation:
      "Escalate to infrastructure if DNS resolution fails for multiple users or if file server is unreachable.",
    resolution:
      "Reconnect VPN, flush DNS, remap the drive, and document whether internal hostname resolution succeeds."
  },
  {
    id: "APP-1052",
    type: "Application",
    title: "CSV export missing pending approvals",
    requester: "Renee Williams",
    system: "Access Review",
    priority: "Medium",
    status: "SLA Risk",
    sla: "54m left",
    summary:
      "Manager can see pending approvals in the table, but the exported CSV omits those records when a department filter is applied.",
    timeline: [
      "Confirmed manager role and department filter are active.",
      "Compared visible table count to exported CSV row count.",
      "Reproduced missing pending rows on two department filters.",
      "Prepared escalation note with expected vs actual export behavior."
    ],
    escalation:
      "Escalate to product engineering with filtered row count, exported row count, and pending approval examples.",
    resolution:
      "Align export source with visible filtered table state and add regression coverage for pending approvals."
  },
  {
    id: "HD-2375",
    type: "Help Desk",
    title: "Printer defaults reset after workstation update",
    requester: "Chris Morgan",
    system: "Windows Endpoint",
    priority: "Low",
    status: "Open",
    sla: "6h 20m left",
    summary:
      "User reports prescription labels routing to the wrong printer after a workstation update and reboot.",
    timeline: [
      "Confirmed affected workstation, user profile, and printer name.",
      "Checked default printer assignment and recent Windows update history.",
      "Validated whether issue follows user profile or device.",
      "Documented current printer mapping for endpoint support."
    ],
    escalation:
      "Escalate to endpoint support if printer mapping resets again after profile correction.",
    resolution:
      "Set the correct default printer, test label print, and confirm persistence after sign out and restart."
  }
];

const ticketList = document.getElementById("ticketList");
const searchInput = document.getElementById("ticketSearch");
const filterButtons = document.querySelectorAll(".filter-chip");
const resetButton = document.getElementById("resetFilters");
const simulateButton = document.getElementById("simulateTicket");

let activeFilter = "all";
let activeTicketId = tickets[0].id;

function getFilteredTickets() {
  const query = searchInput.value.trim().toLowerCase();

  return tickets.filter((ticket) => {
    const matchesFilter =
      activeFilter === "all" ||
      ticket.type === activeFilter ||
      ticket.status === activeFilter;

    const matchesQuery = [ticket.id, ticket.title, ticket.requester, ticket.system, ticket.type]
      .join(" ")
      .toLowerCase()
      .includes(query);

    return matchesFilter && matchesQuery;
  });
}

function renderMetrics() {
  document.getElementById("openCount").textContent = tickets.length;
  document.getElementById("slaRiskCount").textContent = tickets.filter((ticket) => ticket.status === "SLA Risk").length;
}

function renderTickets() {
  const filtered = getFilteredTickets();

  ticketList.innerHTML = filtered
    .map(
      (ticket) => `
        <button class="ticket-card ${ticket.id === activeTicketId ? "active" : ""}" type="button" data-ticket-id="${ticket.id}">
          <div class="ticket-card-head">
            <span class="ticket-id">${ticket.id}</span>
            <span class="badge ${ticket.priority.toLowerCase()}">${ticket.priority}</span>
          </div>
          <h3>${ticket.title}</h3>
          <div class="ticket-meta">
            <span>${ticket.type}</span>
            <span>${ticket.sla}</span>
          </div>
        </button>
      `
    )
    .join("");

  if (!filtered.some((ticket) => ticket.id === activeTicketId) && filtered.length) {
    activeTicketId = filtered[0].id;
  }

  if (!filtered.length) {
    ticketList.innerHTML = `<div class="ticket-card"><h3>No tickets found</h3><p>Try clearing search or changing filters.</p></div>`;
  }

  document.querySelectorAll(".ticket-card[data-ticket-id]").forEach((card) => {
    card.addEventListener("click", () => {
      activeTicketId = card.dataset.ticketId;
      renderTickets();
      renderDetail();
    });
  });
}

function renderDetail() {
  const ticket = tickets.find((item) => item.id === activeTicketId) || tickets[0];

  document.getElementById("ticketId").textContent = ticket.id;
  document.getElementById("ticketTitle").textContent = ticket.title;
  document.getElementById("ticketStatus").textContent = ticket.status;
  document.getElementById("ticketStatus").className = `status-pill ${ticket.priority.toLowerCase()}`;
  document.getElementById("requester").textContent = ticket.requester;
  document.getElementById("systemName").textContent = ticket.system;
  document.getElementById("priority").textContent = ticket.priority;
  document.getElementById("sla").textContent = ticket.sla;
  document.getElementById("summary").textContent = ticket.summary;
  document.getElementById("escalationNote").textContent = ticket.escalation;
  document.getElementById("resolution").textContent = ticket.resolution;
  document.getElementById("timeline").innerHTML = ticket.timeline.map((step) => `<li>${step}</li>`).join("");
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    renderTickets();
    renderDetail();
  });
});

searchInput.addEventListener("input", () => {
  renderTickets();
  renderDetail();
});

resetButton.addEventListener("click", () => {
  activeFilter = "all";
  searchInput.value = "";
  filterButtons.forEach((item) => item.classList.toggle("active", item.dataset.filter === "all"));
  activeTicketId = tickets[0].id;
  renderTickets();
  renderDetail();
});

simulateButton.addEventListener("click", () => {
  const simulated = {
    id: `HD-${Math.floor(2500 + Math.random() * 400)}`,
    type: "Help Desk",
    title: "New hire cannot access onboarding apps",
    requester: "Taylor Grant",
    system: "Identity / SaaS Apps",
    priority: "Medium",
    status: "Open",
    sla: "4h 00m left",
    summary:
      "Simulated ticket for a new hire whose core onboarding apps are missing from their application launcher.",
    timeline: [
      "Confirm start date, manager, department, and expected app group.",
      "Check user provisioning status and assigned access groups.",
      "Compare app list against another user in the same role.",
      "Document missing apps and route to access administration if group assignment is incorrect."
    ],
    escalation:
      "Escalate to access administration if the correct group assignment is missing or provisioning failed.",
    resolution:
      "Assign required app group, confirm application launcher refresh, and have the user sign out and back in."
  };

  tickets.unshift(simulated);
  activeTicketId = simulated.id;
  renderMetrics();
  renderTickets();
  renderDetail();
});

renderMetrics();
renderTickets();
renderDetail();
