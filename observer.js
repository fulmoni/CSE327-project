// Event publisher and subscribers for booking and account updates

class BookingSubject {
  #observers = [];

  // Register a listener with an update(event, data) method
  subscribe(observer) {
    if (!observer || typeof observer.update !== "function") {
      throw new Error("Observer must implement an update(event, data) function.");
    }
    if (!this.#observers.includes(observer)) {
      this.#observers.push(observer);
    }
    return () => this.unsubscribe(observer);
  }

  unsubscribe(observer) {
    this.#observers = this.#observers.filter(obs => obs !== observer);
  }

  // Broadcast an event to all registered observers
  notify(event, data) {
    this.#observers.forEach(observer => {
      try {
        observer.update(event, data);
      } catch (err) {
        console.error("[BookingSubject] Error executing observer update:", err);
      }
    });
  }

  getObserverCount() {
    return this.#observers.length;
  }
}

// Renders toast banners into the UI toast shelf
class ToastNotificationObserver {
  update(event, data) {
    const container = document.getElementById("toast-shelf") || document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast-pill toast-${event.toLowerCase().replace(/_/g, "-")}`;

    let title = "System Notification";
    let message = "";

    if (event === "BOOKING_CREATED") {
      title = "Reservation Submitted";
      message = `Booking #${data.id} for ${data.assetName} submitted (PENDING).`;
    } else if (event === "BOOKING_APPROVED") {
      title = "Reservation Approved";
      message = `Booking #${data.id} for ${data.assetName} was approved.`;
    } else if (event === "BOOKING_REJECTED") {
      title = "Reservation Rejected";
      message = `Booking #${data.id} for ${data.assetName} was rejected.`;
    } else if (event === "BOOKING_CANCELLED") {
      title = "Reservation Cancelled";
      message = `Booking #${data.id} was cancelled and released.`;
    } else if (event === "USER_APPROVED") {
      title = "Account Approved";
      message = `Account for ${data.name} is now active.`;
    } else if (event === "USER_REJECTED") {
      title = "Account Rejected";
      message = `Registration for ${data.name} was rejected.`;
    } else {
      message = `Event: ${event}`;
    }

    const strongEl = document.createElement("strong");
    strongEl.textContent = title;
    const spanEl = document.createElement("span");
    spanEl.textContent = message;
    toast.appendChild(strongEl);
    toast.appendChild(spanEl);

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => toast.remove(), 350);
    }, 3800);
  }
}

// Logs simulated email dispatches for UI inspection
class EmailSimulationObserver {
  #sentEmails = [];

  update(event, data) {
    const subjectLine = `[CFERS Update] ${event.replace(/_/g, " ")}: ${data.assetName || "Facility"}`;
    const emailBody = `Dear ${data.userName || "Campus User"},

Your reservation request #${data.id} for ${data.assetName} on ${data.date} (${data.timeSlot}) has an updated status: ${data.status}.
Add-ons: ${(data.addons && data.addons.length > 0) ? data.addons.join(", ") : "None"}
Total Computed Cost: BDT ${data.totalCost || 0}

Regards,
CFERS Automated Dispatch Service
North South University`;

    const record = {
      id: "EML-" + String(Date.now()).slice(-4),
      to: `${(data.userName || "user").toLowerCase().replace(/\s+/g, ".")}@northsouth.edu`,
      subject: subjectLine,
      body: emailBody,
      timestamp: new Date().toLocaleTimeString()
    };

    this.#sentEmails.unshift(record);

    const badge = document.getElementById("email-badge");
    if (badge) badge.innerText = String(this.#sentEmails.length);

    const list = document.getElementById("email-inbox-list");
    if (list) {
      const item = document.createElement("div");
      item.className = "email-item";
      item.innerHTML = `
        <div class="email-header">
          <span class="email-to"></span>
          <span class="email-time"></span>
        </div>
        <div class="email-subject"></div>
        <pre class="email-body"></pre>
      `;
      item.querySelector(".email-to").textContent = `To: ${record.to}`;
      item.querySelector(".email-time").textContent = record.timestamp;
      item.querySelector(".email-subject").textContent = record.subject;
      item.querySelector(".email-body").textContent = record.body;
      list.prepend(item);
    }
  }

  getSentEmails() {
    return this.#sentEmails;
  }
}

// Persists booking and account transition events into the audit log
class AuditLogObserver {
  update(event, data) {
    const db = window.DatabaseManager.getInstance();
    const actor = data.userRole ? `${data.userName} (${data.userRole})` : (data.name ? `${data.name} (${data.role || "USER"})` : "System");
    const targetLabel = data.assetName || data.email || "Record";
    const details = `#${data.id} [${targetLabel}] transitioned to ${data.status || event}.`;
    db.logAudit(event, actor, details);
  }
}

window.BookingSubject = BookingSubject;
window.ToastNotificationObserver = ToastNotificationObserver;
window.EmailSimulationObserver = EmailSimulationObserver;
window.AuditLogObserver = AuditLogObserver;
