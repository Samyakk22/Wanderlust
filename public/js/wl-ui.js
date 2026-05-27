(function () {
  document.querySelectorAll("[data-wl-dropdown]").forEach(function (root) {
    var trigger = root.querySelector("[data-wl-dropdown-trigger]");
    var panel = root.querySelector("[data-wl-dropdown-panel]");
    if (!trigger || !panel) return;

    function close() {
      root.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
    }

    function toggle() {
      var open = root.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
    }

    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      toggle();
    });

    document.addEventListener("click", function () {
      close();
    });

    panel.addEventListener("click", function (e) {
      e.stopPropagation();
    });
  });

  document.querySelectorAll("[data-wl-counter]").forEach(function (wrap) {
    var minus = wrap.querySelector("[data-wl-counter-minus]");
    var plus = wrap.querySelector("[data-wl-counter-plus]");
    var input = wrap.querySelector("input[type='hidden']");
    var display = wrap.querySelector("[data-wl-counter-val]");
    var min = parseInt(wrap.getAttribute("data-min") || "1", 10);
    var max = parseInt(wrap.getAttribute("data-max") || "16", 10);

    function sync() {
      var v = parseInt(input.value, 10);
      if (Number.isNaN(v)) v = min;
      v = Math.min(max, Math.max(min, v));
      input.value = String(v);
      if (display) display.textContent = String(v);
    }

    if (minus) {
      minus.addEventListener("click", function () {
        input.value = String(parseInt(input.value, 10) - 1);
        sync();
      });
    }
    if (plus) {
      plus.addEventListener("click", function () {
        input.value = String(parseInt(input.value, 10) + 1);
        sync();
      });
    }
    sync();
  });

  document.querySelectorAll("[data-wl-pay-tabs]").forEach(function (root) {
    var tabs = root.querySelectorAll(".wl-pay-tab");
    var panels = root.querySelectorAll("[data-wl-pay-panel]");
    var methodField = document.getElementById("wlPaymentMethodField");
    function show(id) {
      tabs.forEach(function (t) {
        t.classList.toggle("is-active", t.getAttribute("data-tab") === id);
      });
      panels.forEach(function (p) {
        p.hidden = p.getAttribute("data-panel") !== id;
      });
      if (methodField) methodField.value = id;
    }
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        var id = t.getAttribute("data-tab");
        var radio = t.querySelector("input[type=radio]");
        if (radio) radio.checked = true;
        show(id);
      });
    });
  });

  // ── Save / Heart toggle ──────────────────────────────────────────────────
  var saveBtn = document.getElementById("saveListing");
  if (saveBtn) {
    saveBtn.addEventListener("click", function () {
      var listingId = saveBtn.getAttribute("data-listing-id");
      var loginUrl  = saveBtn.getAttribute("data-login-url") || "/login";
      var isSaved   = saveBtn.getAttribute("data-saved") === "true";
      var icon      = saveBtn.querySelector("i");
      var label     = saveBtn.querySelector("span");

      // Optimistic UI update
      var nextSaved = !isSaved;
      applyHeartState(saveBtn, icon, label, nextSaved);

      fetch("/listings/" + listingId + "/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
      })
        .then(function (res) {
          if (res.status === 401) {
            // Not logged in — revert and redirect
            applyHeartState(saveBtn, icon, label, isSaved);
            window.location.href = loginUrl;
            return null;
          }
          return res.json();
        })
        .then(function (data) {
          if (!data) return;
          // Confirm server state
          applyHeartState(saveBtn, icon, label, data.saved);
          // Animate heart pop
          if (data.saved && icon) {
            icon.classList.add("wl-heart-pop");
            setTimeout(function () {
              icon.classList.remove("wl-heart-pop");
            }, 400);
          }
        })
        .catch(function () {
          // Revert on network error
          applyHeartState(saveBtn, icon, label, isSaved);
        });
    });
  }

  function applyHeartState(btn, icon, label, saved) {
    btn.setAttribute("data-saved", saved ? "true" : "false");
    btn.setAttribute("aria-label", saved ? "Unsave listing" : "Save listing");
    if (saved) {
      btn.classList.add("is-saved");
      if (icon) {
        icon.className = "fa-solid fa-heart";
        icon.style.color = "#ff385c";
      }
      if (label) label.textContent = "Saved";
    } else {
      btn.classList.remove("is-saved");
      if (icon) {
        icon.className = "fa-regular fa-heart";
        icon.style.color = "";
      }
      if (label) label.textContent = "Save";
    }
  }
})();
