(function () {
  var form = document.querySelector("[data-wl-booking-form]");
  if (!form) return;

  var price = parseFloat(form.getAttribute("data-price")) || 0;
  var maxGuests = parseInt(form.getAttribute("data-max-guests"), 10) || 16;
  var checkIn = form.querySelector("[name='checkIn']");
  var checkOut = form.querySelector("[name='checkOut']");
  var guestsSel = form.querySelector("[name='guests']");

  var elNights = document.querySelector("[data-wl-nights]");
  var elBase = document.querySelector("[data-wl-base]");
  var elClean = document.querySelector("[data-wl-clean]");
  var elService = document.querySelector("[data-wl-service]");
  var elTax = document.querySelector("[data-wl-tax]");
  var elTotal = document.querySelector("[data-wl-total]");

  function compute() {
    if (!checkIn || !checkOut || !checkIn.value || !checkOut.value) {
      return null;
    }
    var a = new Date(checkIn.value);
    var b = new Date(checkOut.value);
    var ms = b - a;
    if (ms <= 0) return null;
    var nights = Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
    var base = Math.round(price * nights);
    var cleaning = 200;
    var service = Math.round(base * 0.12);
    var taxes = Math.round((base + cleaning + service) * 0.05);
    var total = base + cleaning + service + taxes;
    return { nights, base, cleaning, service, taxes, total };
  }

  function fmt(n) {
    return "₹" + n.toLocaleString("en-IN");
  }

  function refresh() {
    var t = compute();
    if (!t) return;
    if (elNights) elNights.textContent = String(t.nights);
    if (elBase) elBase.textContent = fmt(t.base);
    if (elClean) elClean.textContent = fmt(t.cleaning);
    if (elService) elService.textContent = fmt(t.service);
    if (elTax) elTax.textContent = fmt(t.taxes);
    if (elTotal) elTotal.textContent = fmt(t.total);
  }

  [checkIn, checkOut].forEach(function (el) {
    if (el) el.addEventListener("change", refresh);
  });

  if (guestsSel && !guestsSel.value) guestsSel.value = "1";

  refresh();
})();
