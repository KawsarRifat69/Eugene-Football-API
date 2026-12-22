
const API = window.location.origin;

const loginSection = document.getElementById("loginSection");
const dashboard = document.getElementById("dashboard");

let adminToken = sessionStorage.getItem("eugene_admin_token");

async function apiRequest(endpoint, options = {}) {
    const headers = {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + adminToken,
        ...(options.headers || {})
    };

    const response = await fetch(API + endpoint, {
        ...options,
        headers
    });

    const data = await response.json();

    if (response.status === 401 || response.status === 403) {
        logout();
        throw new Error("Admin session expired. Please login again.");
    }

    if (!response.ok || data.success === false) {
        throw new Error(data.error || "Request failed");
    }

    return data;
}

function showDashboard() {
    loginSection.classList.add("hidden");
    dashboard.classList.remove("hidden");
    loadDashboard();
}

function logout() {
    sessionStorage.removeItem("eugene_admin_token");
    adminToken = null;

    dashboard.classList.add("hidden");
    loginSection.classList.remove("hidden");

    document.getElementById("adminSecret").value = "";
}

document.getElementById("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = document.getElementById("loginMessage");
    const secret = document.getElementById("adminSecret").value;

    message.textContent = "Authenticating...";

    try {
        const response = await fetch(API + "/api/admin/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                adminSecret: secret
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success || !data.token) {
            throw new Error(data.error || "Login failed");
        }

        adminToken = data.token;

        sessionStorage.setItem("eugene_admin_token", adminToken);

        document.getElementById("adminSecret").value = "";
        message.textContent = "";

        showDashboard();

    } catch (error) {
        message.textContent = error.message;
    }
});

async function loadDashboard() {
    await Promise.allSettled([
        loadServer(),
        loadDatabase(),
        loadKeys(),
        loadCache()
    ]);
}

async function loadServer() {
    try {
        const response = await fetch(API + "/health");
        const data = await response.json();

        document.getElementById("serverStatus").textContent =
            data.status === "healthy" ? "Online" : "Unknown";

        document.getElementById("apiStatus").textContent =
            data.status || "Unknown";

    } catch {
        document.getElementById("serverStatus").textContent = "Offline";
        document.getElementById("apiStatus").textContent = "Unavailable";
    }
}

async function loadDatabase() {
    try {
        const data = await apiRequest("/api/database/test");

        document.getElementById("databaseStatus").textContent = "Connected";
        document.getElementById("dbInfo").textContent =
            data.database || "Connected";

    } catch {
        document.getElementById("databaseStatus").textContent = "Error";
        document.getElementById("dbInfo").textContent = "Unavailable";
    }
}

// API KEY MANAGEMENT
async function loadKeys() {
    const table = document.getElementById("keysTable");

    try {
        const data = await apiRequest("/api/admin/keys");
        const keys = data.keys || [];

        table.replaceChildren();

        document.getElementById("keyCount").textContent =
            data.count ?? keys.length;

        if (keys.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 4;
            cell.textContent = "No API keys found";

            row.appendChild(cell);
            table.appendChild(row);
            return;
        }

        keys.forEach(key => {
            const row = document.createElement("tr");

            const name = document.createElement("td");
            name.textContent = key.name || "Unknown";

            const prefix = document.createElement("td");
            prefix.textContent = key.key_prefix || "";

            const created = document.createElement("td");
            created.textContent = key.created_at
                ? new Date(key.created_at).toLocaleDateString()
                : "-";

            const action = document.createElement("td");

            if (key.revoked_at) {
                const status = document.createElement("span");
                status.textContent = "Revoked";
                status.style.color = "#ef4444";
                action.appendChild(status);
            } else {
                const revokeButton = document.createElement("button");

                revokeButton.type = "button";
                revokeButton.textContent = "Revoke";
                revokeButton.className = "danger";

                revokeButton.addEventListener("click", async (event) => {
                    event.preventDefault();
                    event.stopPropagation();

                    if (!confirm(
                        "Are you sure you want to revoke this API Key?"
                    )) {
                        return;
                    }

                    revokeButton.disabled = true;
                    revokeButton.textContent = "Revoking...";

                    try {
                        const result = await apiRequest(
                            "/api/admin/keys/" +
                            encodeURIComponent(key.id) +
                            "/revoke",
                            {
                                method: "PATCH"
                            }
                        );

                        alert(
                            result.message ||
                            "API Key revoked successfully."
                        );

                        await loadKeys();

                    } catch (error) {
                        alert("Revoke failed: " + error.message);

                        revokeButton.disabled = false;
                        revokeButton.textContent = "Revoke";
                    }
                });

                action.appendChild(revokeButton);
            }

            row.append(name, prefix, created, action);
            table.appendChild(row);
        });

    } catch (error) {
        table.replaceChildren();

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.textContent = "Error: " + error.message;

        row.appendChild(cell);
        table.appendChild(row);
    }
}

// CACHE MANAGEMENT
async function loadCache() {
    try {
        const data = await apiRequest("/api/admin/cache/stats");
        const cache = data.cache;

        document.getElementById("cacheEntries").textContent =
            cache.activeEntries;

        document.getElementById("cacheHits").textContent =
            cache.hits;

        document.getElementById("cacheMisses").textContent =
            cache.misses;

        document.getElementById("cacheEvictions").textContent =
            cache.evictions;

        document.getElementById("hitRate").textContent =
            cache.hitRate + "%";

        document.getElementById("cacheStatus").textContent =
            cache.enabled ? "Enabled" : "Disabled";

    } catch {
        document.getElementById("cacheStatus").textContent =
            "Unavailable";
    }
}

// CREATE API KEY
document.getElementById("createKeyForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const nameInput = document.getElementById("keyName");
    const result = document.getElementById("newKeyResult");

    try {
        const data = await apiRequest("/api/admin/keys", {
            method: "POST",
            body: JSON.stringify({
                name: nameInput.value.trim()
            })
        });

        result.replaceChildren();

        const message = document.createElement("p");
        message.textContent =
            "API Key created. Copy and save it now; it will not be shown again.";

        const keyText = document.createElement("input");
        keyText.readOnly = true;
        keyText.value = data.apiKey;

        const copyButton = document.createElement("button");
        copyButton.type = "button";
        copyButton.textContent = "Copy API Key";

        copyButton.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(data.apiKey);
                copyButton.textContent = "Copied!";
            } catch {
                keyText.select();
                document.execCommand("copy");
                copyButton.textContent = "Copied!";
            }
        });

        result.append(message, keyText, copyButton);

        nameInput.value = "";
        await loadKeys();

    } catch (error) {
        result.textContent = error.message;
    }
});

// CLEAR CACHE
document.getElementById("clearCacheBtn").addEventListener("click", async (event) => {
    event.preventDefault();

    if (!confirm("Are you sure you want to clear all cache entries?")) {
        return;
    }

    const message = document.getElementById("cacheMessage");
    const button = document.getElementById("clearCacheBtn");

    button.disabled = true;

    try {
        const data = await apiRequest("/api/admin/cache/clear", {
            method: "DELETE"
        });

        message.textContent =
            data.message + " | Deleted: " + data.deletedEntries;

        await loadCache();

    } catch (error) {
        message.textContent = error.message;

    } finally {
        button.disabled = false;
    }
});

// REFRESH
document.getElementById("refreshBtn").addEventListener("click", (event) => {
    event.preventDefault();
    loadDashboard();
});

// LOGOUT
document.getElementById("logoutBtn").addEventListener("click", (event) => {
    event.preventDefault();
    logout();
});

// REUSE SESSION AFTER REFRESH
if (adminToken) {
    showDashboard();
}
