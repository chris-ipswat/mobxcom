(function () {
  var EMAIL = "info@mobxcom.com";

  // Mobile menu
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Close" : "Menu";
    });
  }

  // Reveal on scroll. Only elements that start below the screen are hidden, and
  // only once this script runs, so content is never hidden without JavaScript.
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          revealer.unobserve(el);
          el.classList.add("is-visible");
          // Hand the element back to its normal hover transitions afterwards
          window.setTimeout(function () {
            el.classList.remove("reveal", "is-visible");
            el.style.transitionDelay = "";
          }, 1100);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    );

    document
      .querySelectorAll(
        ".band__head, .card, .audience__tile, .principles > div, .steps li, .feature > *, .service, .split, .cta .lede, .cta h2, .cta .actions, .contact > *"
      )
      .forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) return;
        var index = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.transitionDelay = Math.min(index, 5) * 70 + "ms";
        el.classList.add("reveal");
        revealer.observe(el);
      });
  }

  // Quote request: build an email from the form and open the visitor's email app
  var quote = document.querySelector(".quote");
  if (quote) {
    var error = quote.querySelector(".quote__error");

    // Arriving from a service's "Get a quote" link pre-selects that service
    var wanted = new URLSearchParams(window.location.search).get("service");
    if (wanted) {
      quote.querySelectorAll('input[name="service"]').forEach(function (box) {
        if (box.value === wanted) box.checked = true;
      });
    }

    quote.addEventListener("submit", function (event) {
      event.preventDefault();

      var services = Array.prototype.map.call(
        quote.querySelectorAll('input[name="service"]:checked'),
        function (box) {
          return box.value;
        }
      );
      if (!services.length) {
        error.hidden = false;
        quote.querySelector('input[name="service"]').focus();
        return;
      }
      error.hidden = true;

      var place = quote.querySelector('input[name="place"]:checked');
      var name = quote.elements.name.value.trim();
      var location = quote.elements.location.value.trim();
      var details = quote.elements.details.value.trim();

      var lines = [
        "Quote request",
        "",
        "Services: " + services.join(", "),
        "For: " + (place ? place.value : "Not specified"),
      ];
      if (location) lines.push("Location: " + location);
      if (details) lines.push("", details);
      if (name) lines.push("", name);

      window.location.href =
        "mailto:" +
        EMAIL +
        "?subject=" +
        encodeURIComponent("Quote request: " + services.join(", ")) +
        "&body=" +
        encodeURIComponent(lines.join("\n"));
    });
  }
})();
