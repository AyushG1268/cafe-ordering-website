(function(){
  // ===== CONFIG =====
  const API_URL = "https://script.google.com/macros/s/AKfycbwhys60AyKvup5FVFL4u5pbAzyHOU5pfYLT7GKOSDKyR0ea4NstZJzzgQHAtEY8lf3v/exec"; // same URL as ORDER_API_URL
  const STAFF_PIN = "1268"; 

  const STATUSES = ["Pending","Preparing","Ready","Delivered"];
  const $ = id => document.getElementById(id);

  // ---- PIN gate ----
  $("pinSubmit").onclick = () => {
    if ($("pinInput").value === STAFF_PIN) {
      $("pinGate").style.display = "none";
      $("panelWrap").style.display = "block";
      init();
    } else {
      toast("Wrong PIN");
    }
  };
  $("pinInput").addEventListener("keydown", e => { if(e.key === "Enter") $("pinSubmit").click(); });

  function toast(msg){
    const t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(window.staffToastTimer);
    window.staffToastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  function money(n){ return "₹" + Number(n).toLocaleString("en-IN"); }

  async function setStatus(orderId, status){
    try {
      await fetch(API_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},
        body: new URLSearchParams({ action:"updateStatus", orderId, status })
      });
      toast(orderId + " → " + status);
      setTimeout(refreshAll, 600); // give the sheet a moment to save
    } catch(err){
      console.error(err);
      toast("Could not update — check your connection");
    }
  }

  function orderCardHTML(order){
    const itemsHTML = (order.items && order.items.length)
      ? `<ul class="order-items">${order.items.map(i => `<li><span>${i.name} × ${i.qty}</span><span>${money(i.price * i.qty)}</span></li>`).join("")}</ul>`
      : "";
    const noteHTML = order.note ? `<div class="order-note">📝 ${order.note}</div>` : "";

    return `
      <div class="card">
        <div class="card-top">
          <div><span class="oid">${order.id}</span></div>
          <span class="status-pill status-${order.status}">${order.status}</span>
        </div>
        <div class="meta">
          ${order.name ? "👤 " + order.name + "<br>" : ""}
          ${order.phone ? "📞 " + order.phone + "<br>" : ""}
          ${order.date ? "🕒 " + order.date : ""}
        </div>
        ${itemsHTML}
        ${noteHTML}
        <div class="meta" style="font-weight:700;color:var(--brown)">Total: ${order.total !== undefined ? money(order.total) : "—"}</div>
        <div class="actions">
          ${STATUSES.map(s => `<button data-set="${order.id}|${s}" class="${order.status===s?"active":""}">${s}</button>`).join("")}
        </div>
      </div>`;
  }

  function wireActionButtons(container){
    container.querySelectorAll("[data-set]").forEach(btn => {
      btn.onclick = () => {
        const [id, status] = btn.dataset.set.split("|");
        setStatus(id, status);
      };
    });
  }

  async function loadSingleOrder(){
    const id = $("orderIdInput").value.trim();
    if(!id){ toast("Type an order ID first"); return; }
    try {
      const res = await fetch(`${API_URL}?orderId=${encodeURIComponent(id)}`);
      const data = await res.json();
      if(!data.found){ $("singleOrderSlot").innerHTML = `<div class="empty">No order found with that ID.</div>`; return; }
      $("singleOrderSlot").innerHTML = orderCardHTML({ id: data.id, status: data.status, total: data.total });
      wireActionButtons($("singleOrderSlot"));
    } catch(err){
      console.error(err);
      toast("Could not reach the backend");
    }
  }
  $("loadBtn").onclick = loadSingleOrder;

  async function refreshAll(){
    try {
      const res = await fetch(`${API_URL}?active=1`);
      const data = await res.json();
      const list = $("ordersList");
      if(!data.orders || !data.orders.length){
        list.innerHTML = `<div class="empty">No open orders right now. 🎉</div>`;
        return;
      }
      list.innerHTML = data.orders.map(orderCardHTML).join("");
      wireActionButtons(list);
    } catch(err){
      console.error(err);
    }
  }

  function init(){
    refreshAll();
    setInterval(refreshAll, 5000);
  }
})();