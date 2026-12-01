/* 777 Property: rental cash flow calculator. Estimate only, nothing is sent anywhere. */
(function () {
  "use strict";
  var form = document.getElementById("cf-form");
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id) { var v = parseFloat($(id).value); return isFinite(v) && v >= 0 ? v : 0; };
  var nzd = function (n, dp) {
    var neg = n < 0, s = Math.abs(n).toLocaleString("en-NZ", { minimumFractionDigits: dp || 0, maximumFractionDigits: dp || 0 });
    return (neg ? "minus $" : "$") + s;
  };
  var pct = function (n) { return (isFinite(n) ? n : 0).toFixed(2) + "%"; };
  var MGMT = 0.06 * 1.15;      // 6% + GST = 6.9%
  var TYPICAL = 0.0825 * 1.15; // a typical 8.25% + GST manager

  function run() {
    var rent = num("cf-rent"), price = num("cf-price"), vac = Math.min(num("cf-vacant"), 52);
    var dep = Math.min(num("cf-dep"), 100), rate = num("cf-rate"), term = Math.max(num("cf-term"), 1);
    var io = form.querySelector('input[name="cf-type"]:checked').value === "io";
    var rates = num("cf-rates"), ins = num("cf-ins"), maint = num("cf-maint"), bc = num("cf-bc");

    var income = rent * (52 - vac);
    var loan = price * (1 - dep / 100);
    var mort;
    if (io) mort = loan * rate / 100;
    else {
      var r = rate / 100 / 12, n = term * 12;
      mort = r === 0 ? loan : loan * r / (1 - Math.pow(1 + r, -n)) * 12;
      if (r === 0) mort = loan / n * 12;
    }
    var mgmt = income * MGMT;
    var exp = rates + ins + maint + bc + mgmt;
    var cash = income - mort - exp;

    $("o-income").textContent = nzd(income);
    $("o-income-wk").textContent = nzd(income / 52, 2);
    $("o-mtype").textContent = io ? "(interest only)" : "(principal and interest)";
    $("o-mort").textContent = nzd(mort);
    $("o-rates").textContent = nzd(rates);
    $("o-ins").textContent = nzd(ins);
    $("o-maint").textContent = nzd(maint);
    $("o-bc").textContent = nzd(bc);
    $("o-mgmt").textContent = nzd(mgmt);
    $("o-exp").textContent = nzd(exp);
    $("o-gy").textContent = price ? pct(rent * 52 / price * 100) : "n/a";
    $("o-ny").textContent = price ? pct((income - exp) / price * 100) : "n/a";
    $("o-loan").textContent = nzd(loan);
    $("cf-week").textContent = nzd(cash / 52);
    $("cf-year").textContent = nzd(cash) + " per year";
    var head = form.querySelector(".cf-head");
    head.classList.toggle("pos", cash >= 0);
    head.classList.toggle("neg", cash < 0);
    $("o-compare").innerHTML = "With a typical 8.25% + GST manager you'd pay <strong>" + nzd(income * (TYPICAL - MGMT)) + " more a year</strong> in management fees.";
  }
  form.addEventListener("input", run);
  form.addEventListener("change", run);
  run();
})();
