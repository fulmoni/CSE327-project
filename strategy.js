// Queue sorting strategies for pending facility reservations

class AllocationStrategy {
  constructor(name) {
    if (new.target === AllocationStrategy) {
      throw new TypeError("Cannot instantiate abstract AllocationStrategy directly.");
    }
    this.name = name;
  }

  // Sort and return a new prioritized array of requests
  prioritize(requests) {
    throw new Error("Abstract method 'prioritize()' must be implemented by concrete strategy.");
  }
}

// First-come, first-served sorting by submission timestamp
class FCFSStrategy extends AllocationStrategy {
  constructor() {
    super("First-Come, First-Served (FCFS)");
  }

  prioritize(requests) {
    if (!Array.isArray(requests)) return [];
    return [...requests].sort((a, b) => {
      const timeA = new Date(a.submittedAt || 0).getTime();
      const timeB = new Date(b.submittedAt || 0).getTime();
      return timeA - timeB;
    });
  }
}

// Places faculty bookings ahead of student bookings
class FacultyPriorityStrategy extends AllocationStrategy {
  constructor() {
    super("Faculty Academic Priority");
  }

  prioritize(requests) {
    if (!Array.isArray(requests)) return [];
    return [...requests].sort((a, b) => {
      const isFacultyA = a.userRole === "FACULTY" ? 1 : 0;
      const isFacultyB = b.userRole === "FACULTY" ? 1 : 0;

      if (isFacultyB !== isFacultyA) {
        return isFacultyB - isFacultyA;
      }
      return new Date(a.submittedAt || 0).getTime() - new Date(b.submittedAt || 0).getTime();
    });
  }
}

// Prioritizes exam, urgent, and makeup purposes, then faculty, then time
class EmergencyExamStrategy extends AllocationStrategy {
  constructor() {
    super("Emergency Exam & Lab Session Priority");
  }

  prioritize(requests) {
    if (!Array.isArray(requests)) return [];
    const isUrgent = (item) => {
      const txt = (item.purpose || "").toLowerCase();
      return txt.includes("exam") || txt.includes("urgent") || txt.includes("makeup") ? 1 : 0;
    };

    return [...requests].sort((a, b) => {
      const urgentA = isUrgent(a);
      const urgentB = isUrgent(b);
      if (urgentB !== urgentA) return urgentB - urgentA;

      const facultyA = a.userRole === "FACULTY" ? 1 : 0;
      const facultyB = b.userRole === "FACULTY" ? 1 : 0;
      if (facultyB !== facultyA) return facultyB - facultyA;

      return new Date(a.submittedAt || 0).getTime() - new Date(b.submittedAt || 0).getTime();
    });
  }
}

// Holds the active sorting strategy and runs it on demand
class SchedulerContext {
  #strategy = null;

  constructor(defaultStrategy = new FCFSStrategy()) {
    this.setStrategy(defaultStrategy);
  }

  setStrategy(strategy) {
    if (!(strategy instanceof AllocationStrategy)) {
      throw new Error("Invalid strategy: Must be an instance of AllocationStrategy.");
    }
    this.#strategy = strategy;
  }

  getStrategyName() {
    return this.#strategy ? this.#strategy.name : "None";
  }

  execute(requests) {
    if (!this.#strategy) {
      throw new Error("No allocation strategy configured.");
    }
    return this.#strategy.prioritize(requests);
  }
}

window.AllocationStrategy = AllocationStrategy;
window.FCFSStrategy = FCFSStrategy;
window.FacultyPriorityStrategy = FacultyPriorityStrategy;
window.EmergencyExamStrategy = EmergencyExamStrategy;
window.SchedulerContext = SchedulerContext;
