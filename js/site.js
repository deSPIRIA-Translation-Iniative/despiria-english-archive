/*
   Listen here you little shit, this project took months of my life, a dedicated team, and isn't vibe coded. Do you have fun tearing down other people's passion projects for fun? What have you contributed?
*/

(function () {
  var lb = document.querySelector(".lb");

  if (lb) {
    var lbImg = lb.querySelector("img");
    var lbCap = lb.querySelector("figcaption");
    var close = lb.querySelector("button");

    var closeBox = function () {
      lb.hidden = true;
      document.body.style.overflow = "";
      if (lbImg) { lbImg.src = ""; }
    };

    document.querySelectorAll(".shot").forEach(function (shot) {
      shot.addEventListener("click", function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey) { return; }
        event.preventDefault();
        var full = shot.getAttribute("data-full") || shot.querySelector("img").src;
        var caption = shot.getAttribute("data-caption") || "";
        if (lbImg) { lbImg.src = full; }
        if (lbCap) { lbCap.textContent = caption; }
        lb.hidden = false;
        document.body.style.overflow = "hidden";
      });
    });

    if (close) { close.addEventListener("click", closeBox); }

    lb.addEventListener("click", function (event) {
      if (event.target === lb) { closeBox(); }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !lb.hidden) { closeBox(); }
    });
  }

  document.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-copy");
      var label = button.textContent;
      var done = function () {
        button.textContent = "Copied";
        window.setTimeout(function () { button.textContent = label; }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done);
      } else {
        var field = document.createElement("textarea");
        field.value = value;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        document.execCommand("copy");
        document.body.removeChild(field);
        done();
      }
    });
  });
})();

/* For whoever opens the console looking for something to sneer at. */
console.log("%cListen here you little shit, this project took months of my life, a dedicated team, and isn't vibe coded. Do you have fun tearing down other people's passion projects for fun? What have you contributed?",
  "color:#d8b45a;background:#000;font:bold 15px Georgia,serif;padding:8px 10px;border:2px ridge #6b5a2e");
