// Reservation add-on pricing wrappers built on BaseReservation

class ReservationItem {
  getCost() {
    throw new Error("Abstract method 'getCost()' must be implemented.");
  }

  getDescription() {
    throw new Error("Abstract method 'getDescription()' must be implemented.");
  }

  getAddonsList() {
    throw new Error("Abstract method 'getAddonsList()' must be implemented.");
  }
}

// Base reservation holding the facility and hourly rate
class BaseReservation extends ReservationItem {
  #asset;
  #baseHourlyRate;

  constructor(asset, baseHourlyRate = null) {
    super();
    if (!asset) throw new Error("BaseReservation requires an asset instance.");
    this.#asset = asset;
    this.#baseHourlyRate = baseHourlyRate !== null ? Number(baseHourlyRate) : (Number(asset.baseRate) || 80);
  }

  getCost() {
    return this.#baseHourlyRate;
  }

  getDescription() {
    return `Base Facility Booking: ${this.#asset.name} (${this.#asset.location})`;
  }

  getAddonsList() {
    return [];
  }
}

// Base wrapper class delegating calls to the wrapped reservation item
class ReservationDecorator extends ReservationItem {
  #wrapped;
  static #MAX_DEPTH = 10;

  constructor(wrappedItem, depth = 1) {
    super();
    if (!wrappedItem || !(wrappedItem instanceof ReservationItem)) {
      throw new Error("ReservationDecorator requires an instance of ReservationItem to wrap.");
    }
    if (depth > ReservationDecorator.#MAX_DEPTH) {
      throw new Error("Decorator chain recursion depth exceeded limit.");
    }
    this.#wrapped = wrappedItem;
    this.depth = depth;
  }

  getWrapped() {
    return this.#wrapped;
  }

  getCost() {
    return this.#wrapped.getCost();
  }

  getDescription() {
    return this.#wrapped.getDescription();
  }

  getAddonsList() {
    return this.#wrapped.getAddonsList();
  }
}

// Adds an HD laser projector (+BDT 45)
class ProjectorDecorator extends ReservationDecorator {
  constructor(item) {
    super(item, (item.depth || 0) + 1);
  }

  getCost() {
    return super.getCost() + 45;
  }

  getDescription() {
    return `${super.getDescription()} + [HD Laser Projector (+BDT 45)]`;
  }

  getAddonsList() {
    return [...super.getAddonsList(), "HD Laser Projector"];
  }
}

// Adds emergency UPS power backup (+BDT 25)
class UPSBackupDecorator extends ReservationDecorator {
  constructor(item) {
    super(item, (item.depth || 0) + 1);
  }

  getCost() {
    return super.getCost() + 25;
  }

  getDescription() {
    return `${super.getDescription()} + [Emergency UPS Power Backup (+BDT 25)]`;
  }

  getAddonsList() {
    return [...super.getAddonsList(), "Emergency UPS Power Backup"];
  }
}

// Adds a dedicated lab technical assistant (+BDT 60)
class LabAssistantDecorator extends ReservationDecorator {
  constructor(item) {
    super(item, (item.depth || 0) + 1);
  }

  getCost() {
    return super.getCost() + 60;
  }

  getDescription() {
    return `${super.getDescription()} + [Dedicated Lab Staff Assistant (+BDT 60)]`;
  }

  getAddonsList() {
    return [...super.getAddonsList(), "Dedicated Lab Staff Assistant"];
  }
}

// Adds dedicated gigabit network priority (+BDT 35)
class GigabitNetworkDecorator extends ReservationDecorator {
  constructor(item) {
    super(item, (item.depth || 0) + 1);
  }

  getCost() {
    return super.getCost() + 35;
  }

  getDescription() {
    return `${super.getDescription()} + [Gigabit Network Priority (+BDT 35)]`;
  }

  getAddonsList() {
    return [...super.getAddonsList(), "Gigabit Network Priority"];
  }
}

window.ReservationItem = ReservationItem;
window.BaseReservation = BaseReservation;
window.ReservationDecorator = ReservationDecorator;
window.ProjectorDecorator = ProjectorDecorator;
window.UPSBackupDecorator = UPSBackupDecorator;
window.LabAssistantDecorator = LabAssistantDecorator;
window.GigabitNetworkDecorator = GigabitNetworkDecorator;
