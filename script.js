// Teknik Berkah Muda page data and operations.
//
// This module is the single source of truth for the published starting
// prices, the survey rules and the safety checklist. The manual estimator
// form on index.html, the agent actions in site-actions.js and the shared
// reads in bridge/bridge-actions.js all call the same App.page methods, so
// the assistant and the page can never quote different numbers.
//
// Loading this module must not require the page: the action bridge imports
// it in a hidden frame with no page elements. DOM wiring at the bottom runs
// only when the estimator form is present.

/**
 * The page object: published data plus one method per operation.
 *
 * Every operation is read-only. This site has no online booking and no
 * online payment, so nothing here changes state. An operation refuses bad
 * input by returning {ok: false, reason, field} and changing nothing.
 */
class Page {
  /** Published services with transparent starting prices (IDR). */
  static SERVICES = [
    {
      id: "installation_point",
      name_id: "Instalasi listrik",
      name_en: "Electrical installation",
      unit: "point",
      unit_id: "titik",
      starting_price_idr: 100000,
      price_display: "from Rp100.000 / point",
      price_display_id: "mulai Rp100.000 / titik",
    },
    {
      id: "fitting_point",
      name_id: "Fitting / saklar / stop kontak",
      name_en: "Fitting / switch / socket",
      unit: "point",
      unit_id: "titik",
      starting_price_idr: 60000,
      price_display: "from Rp60.000 / point",
      price_display_id: "mulai Rp60.000 / titik",
    },
    {
      id: "fence_m2",
      name_id: "Pagar",
      name_en: "Fence",
      unit: "m2",
      unit_id: "m²",
      starting_price_idr: 350000,
      price_display: "from Rp350.000 / m²",
      price_display_id: "mulai Rp350.000 / m²",
    },
    {
      id: "canopy_m2",
      name_id: "Kanopi galvanis",
      name_en: "Galvanized canopy",
      unit: "m2",
      unit_id: "m²",
      starting_price_idr: 500000,
      price_display: "from Rp500.000 / m²",
      price_display_id: "mulai Rp500.000 / m²",
    },
  ];

  /** Survey fee rules by distance from the workshop, in IDR. */
  static SURVEY = {
    free_within_km: 3,
    fee_3_to_10_km_idr: 50000,
    fee_over_10_km_idr: 100000,
    note_en: "Survey is free within 3 km, Rp50.000 for 3-10 km and Rp100.000 beyond 10 km. A paid survey fee is prepaid and deducted from the bill if the job proceeds.",
    note_id: "Survei gratis dalam 3 km, Rp50.000 untuk 3-10 km dan Rp100.000 di atas 10 km. Biaya survei dibayar di muka dan dipotong dari tagihan bila pekerjaan jadi.",
  };

  /** Safety checklist items, Indonesian and English. */
  static SAFETY = {
    electrical: {
      title_id: "Keselamatan listrik di rumah",
      title_en: "Home electrical safety",
      items_id: [
        "Stop kontak panas, bau terbakar, percikan api, atau bunyi dengung: matikan MCB/breaker sirkuit itu dulu, lalu panggil teknisi.",
        "Jangan membuka panel listrik yang masih bertegangan, dan jangan menyentuh kabel terbuka.",
        "Jauhkan air dari instalasi listrik; jangan memakai peralatan listrik dengan tangan basah.",
        "Jangan membebani satu stop kontak dengan banyak peralatan berdaya besar sekaligus.",
        "Pekerjaan instalasi dan perbaikan dilakukan teknisi setelah survei; jangan mencoba sendiri bila ragu.",
      ],
      items_en: [
        "Hot socket, burning smell, sparks, or buzzing: switch off that circuit's MCB/breaker first, then call a technician.",
        "Never open a live electrical panel, and do not touch exposed wires.",
        "Keep water away from electrical installations; do not use electrical equipment with wet hands.",
        "Do not overload one socket with many high-power appliances at once.",
        "Installation and repair work is done by a technician after a survey; do not try it yourself if in doubt.",
      ],
    },
    welding: {
      title_id: "Keselamatan las dan pekerjaan logam",
      title_en: "Welding and metalwork safety",
      items_id: [
        "Jauhkan bahan mudah terbakar dari area las dan siapkan pemadam atau air di dekat lokasi kerja.",
        "Gunakan kacamata las dan sarung tangan; jangan menatap busur las tanpa pelindung mata.",
        "Pastikan area kerja berventilasi baik agar asap las tidak terhirup.",
        "Logam yang baru dilas sangat panas: jangan disentuh dan jauhkan anak-anak sampai dingin.",
        "Pekerjaan pagar dan kanopi dilakukan teknisi setelah survei ukuran dan bahan di lokasi.",
      ],
      items_en: [
        "Keep flammable materials away from the welding area and keep an extinguisher or water nearby.",
        "Wear welding glasses and gloves; never look at the welding arc without eye protection.",
        "Make sure the work area is well ventilated so welding fumes are not breathed in.",
        "Freshly welded metal is very hot: do not touch it and keep children away until it cools.",
        "Fence and canopy work is done by a technician after an on-site survey of size and material.",
      ],
    },
  };

  /**
   * Format an IDR amount the way the page shows it, such as Rp240.000.
   *
   * :param amount: The amount in rupiah.
   * :return: The formatted amount.
   */
  static formatIdr(amount) {
    const digits = String(Math.round(amount));
    return `Rp${digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
  }

  /**
   * Return the published state of this site as plain JSON data.
   *
   * This is exactly what the public page shows: services, starting prices,
   * survey rules and what the site does not support. It contains nothing
   * about any visitor.
   *
   * :return: A fresh copy of the site state.
   */
  getState() {
    return {
      business: "Teknik Berkah Muda",
      trade_en: "Electrical and welding service",
      trade_id: "Jasa listrik dan las",
      service_area: "Jakarta Barat - Tangerang, Indonesia",
      languages: ["id", "en"],
      services: Page.SERVICES.map((service) => ({ ...service })),
      survey: { ...Page.SURVEY },
      estimate_note_en: "Every price is a starting price. The final quote is confirmed after an on-site survey.",
      estimate_note_id: "Semua harga adalah harga mulai. Harga final dipastikan setelah survei di lokasi.",
      not_supported: [
        "online booking",
        "online payment",
        "final quotes without a survey",
        "work outside Jakarta Barat - Tangerang",
        "emergency call-out",
      ],
    };
  }

  /**
   * Return the ids of the published services, for action schemas.
   *
   * :return: The service ids.
   */
  serviceIds() {
    return Page.SERVICES.map((service) => service.id);
  }

  /**
   * Work out the survey fee for a distance.
   *
   * :param distanceKm: The distance in kilometres.
   * :return: The survey fee in IDR.
   */
  surveyFee(distanceKm) {
    if (distanceKm <= Page.SURVEY.free_within_km) {
      return 0;
    }
    if (distanceKm <= 10) {
      return Page.SURVEY.fee_3_to_10_km_idr;
    }
    return Page.SURVEY.fee_over_10_km_idr;
  }

  /**
   * Compute a transparent starting-price estimate.
   *
   * The manual estimator form and the estimate_price agent action both call
   * this. It changes nothing on the page.
   *
   * :param args: service (a service id), quantity (points or m2) and the
   *   optional distance_km for the survey fee.
   * :return: The estimate, or {ok: false, reason, field} when refused.
   */
  estimatePrice(args) {
    const { service, quantity, distance_km: distanceKm } = args || {};
    const found = Page.SERVICES.find((item) => item.id === service);
    if (!found) {
      return {
        ok: false,
        reason: `Unknown service "${service}". Choose one of: ${this.serviceIds().join(", ")}.`,
        field: "service",
      };
    }
    if (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity <= 0 || quantity > 100000) {
      return {
        ok: false,
        reason: "Quantity must be a number greater than 0 (points for electrical work, m2 for fence or canopy).",
        field: "quantity",
      };
    }
    const hasDistance = distanceKm !== undefined && distanceKm !== null;
    if (hasDistance && (typeof distanceKm !== "number" || !Number.isFinite(distanceKm) || distanceKm < 0 || distanceKm > 1000)) {
      return {
        ok: false,
        reason: "Distance must be a number of kilometres, 0 or more.",
        field: "distance_km",
      };
    }
    const work = Math.round(found.starting_price_idr * quantity);
    const survey = hasDistance ? this.surveyFee(distanceKm) : null;
    const total = survey === null ? work : work + survey;
    return {
      ok: true,
      service: found.id,
      service_name_en: found.name_en,
      service_name_id: found.name_id,
      quantity: quantity,
      unit: found.unit,
      unit_starting_price_idr: found.starting_price_idr,
      unit_price_display: found.price_display,
      work_estimate_idr: work,
      work_estimate_display: Page.formatIdr(work),
      distance_km: hasDistance ? distanceKm : null,
      survey_fee_idr: survey,
      survey_fee_display: survey === null ? null : Page.formatIdr(survey),
      total_starting_estimate_idr: total,
      total_starting_estimate_display: Page.formatIdr(total),
      note_en: survey === null
        ? "Starting estimate for the work only; the survey fee depends on distance (free within 3 km). Final quote after survey."
        : "Starting estimate including the survey fee. A paid survey fee is prepaid and deducted from the bill if the job proceeds. Final quote after survey.",
      note_id: survey === null
        ? "Estimasi mulai untuk pekerjaannya saja; biaya survei tergantung jarak (gratis dalam 3 km). Harga final setelah survei."
        : "Estimasi mulai termasuk biaya survei. Biaya survei dibayar di muka dan dipotong dari tagihan bila pekerjaan jadi. Harga final setelah survei.",
    };
  }

  /**
   * Return the safety checklist for a topic.
   *
   * :param args: topic: "electrical", "welding" or "general" (both).
   * :return: The checklist, or {ok: false, reason, field} when refused.
   */
  safetyChecklist(args) {
    const topic = (args && args.topic) || "general";
    if (topic === "general") {
      return {
        ok: true,
        topic: "general",
        electrical: Page.SAFETY.electrical,
        welding: Page.SAFETY.welding,
      };
    }
    if (!Object.hasOwn(Page.SAFETY, topic)) {
      return {
        ok: false,
        reason: `Unknown topic "${topic}". Choose electrical, welding or general.`,
        field: "topic",
      };
    }
    return { ok: true, topic: topic, ...Page.SAFETY[topic] };
  }
}

/**
 * The page's single page object, shared by the form, the agent actions and
 * the bridge reads. Never create a second one.
 */
export class App {
  static page = new Page();
}

// Manual estimator form: the same estimatePrice() the agent action calls.
// Guarded so importing this module in the bridge frame (no page) or in Node
// tests without the form does nothing.
if (typeof document !== "undefined" && document.getElementById) {
  let form = null;
  try {
    form = document.getElementById("estimate-form");
  } catch {
    form = null;
  }
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const service = document.getElementById("estimate-service").value;
      const quantity = Number(document.getElementById("estimate-quantity").value);
      const distanceText = document.getElementById("estimate-distance").value;
      const args = { service: service, quantity: quantity };
      if (distanceText !== "") {
        args.distance_km = Number(distanceText);
      }
      const result = App.page.estimatePrice(args);
      const output = document.getElementById("estimate-result");
      if (!result.ok) {
        output.textContent = result.reason;
        return;
      }
      const surveyText = result.survey_fee_idr === null
        ? "Survey fee depends on distance (free within 3 km)."
        : `Survey fee: ${result.survey_fee_display}.`;
      output.textContent =
        `${result.service_name_en}: ${result.quantity} ${result.unit} x ${result.unit_price_display} = ${result.work_estimate_display}. ` +
        `${surveyText} Starting estimate: ${result.total_starting_estimate_display}. Final quote after survey.`;
    });
  }
}
