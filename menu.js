(function () {
  // ===== MENU DATA: ADD/REMOVE ITEMS HERE =====
  const menu = [
    {category:"Shakes", name:"Nutella Shake", price:190, icon:"🥤"},
    {category:"Shakes", name:"Oreo Shake", price:170, icon:"🥤"},
    {category:"Shakes", name:"Brownie Blast Shake", price:210, icon:"🍫"},
    {category:"Shakes", name:"Mango Shake", price:160, icon:"🥭"},
    {category:"Shakes", name:"Strawberry Shake", price:170, icon:"🍓"},
    {category:"Hot Coffee", name:"Café Latte", price:150, icon:"☕"},
    {category:"Hot Coffee", name:"Cappuccino", price:150, icon:"☕"},
    {category:"Hot Coffee", name:"Café Mocha", price:160, icon:"☕"},
    {category:"Hot Coffee", name:"Caramel Latte", price:170, icon:"☕"},
    {category:"Hot Coffee", name:"Tiramisu Latte", price:180, icon:"☕"},
    {category:"Iced Coffee", name:"Classic Iced Coffee", price:150, icon:"🧊"},
    {category:"Iced Coffee", name:"Iced Mocha", price:170, icon:"🧊"},
    {category:"Iced Coffee", name:"Vietnamese Iced Coffee", price:180, icon:"🧊"},
    {category:"Iced Coffee", name:"Cold Nutella Coffee", price:190, icon:"🥤"},
    {category:"Cold Coffee", name:"Cold Coffee with Brownie", price:180, icon:"🍫"},
    {category:"Cold Coffee", name:"Caramel Crunch", price:190, icon:"🥤"},
    {category:"Cold Coffee", name:"Choco Crunch", price:190, icon:"🍫"},
    {category:"Cold Coffee", name:"Oreo Cold Coffee", price:180, icon:"🍪"},
    {category:"Espresso", name:"Espresso", price:90, icon:"☕"},
    {category:"Espresso", name:"Americano", price:100, icon:"☕"},
    {category:"Espresso", name:"Macchiato", price:120, icon:"☕"},
    {category:"Espresso", name:"Affogato", price:150, icon:"🍨"},
    {category:"Tea", name:"Masala Tea", price:50, icon:"🍵"},
    {category:"Tea", name:"Green Tea", price:100, icon:"🍵"},
    {category:"Tea", name:"Lemon Tea", price:100, icon:"🍋"},
    {category:"Mocktails", name:"Mint Mojito", price:150, icon:"🍹"},
    {category:"Mocktails", name:"Blue Curacao Mojito", price:170, icon:"🍹"},
    {category:"Mocktails", name:"Watermelon Mojito", price:160, icon:"🍉"},
    {category:"Desserts", name:"Brownie with Ice Cream", price:180, icon:"🍰"},
    {category:"Desserts", name:"Brownie Sundae", price:190, icon:"🍨"},
    {category:"Garlic Bread", name:"Cheese Garlic Bread", price:150, icon:"🧄"},
    {category:"Garlic Bread", name:"Garlic Bread Supreme", price:180, icon:"🧀"},
    {category:"Fries", name:"Peri Peri Fries", price:150, icon:"🍟"},
    {category:"Fries", name:"Cheese Burst Fries", price:170, icon:"🍟"}
  ];


  const ORDER_API_URL = "https://script.google.com/macros/s/AKfycbwhys60AyKvup5FVFL4u5pbAzyHOU5pfYLT7GKOSDKyR0ea4NstZJzzgQHAtEY8lf3v/exec";

  const state = { category:"All", search:"", cart:[], activeOrder:null };
  const $ = id => document.getElementById(id);
  const categories = ["All", ...new Set(menu.map(x => x.category))];

  // ===== ORDER STATUS TRACKING =====
  // Steps shown in the tracker, in order.
  const STATUS_STEPS = [
    {key:"Pending",   icon:"🧾", label:"Pending",   msg:"We've received your order and it's in the queue."},
    {key:"Preparing", icon:"👩‍🍳", label:"Preparing", msg:"Your order is being freshly prepared."},
    {key:"Ready",     icon:"✅", label:"Ready",     msg:"Your order is ready for pickup / handover!"},
    {key:"Delivered", icon:"🎉", label:"Delivered", msg:"Order delivered. Enjoy! ☕"}
  ];

  const STATUS_TIMELINE_MS = [5000, 12000, 20000]; // Pending->Preparing, ->Ready, ->Delivered


  const REAL_STATUS_URL = ORDER_API_URL;

  function money(n){ return "₹" + n.toLocaleString("en-IN"); }

  function renderCategories(){
    $("cmCategories").innerHTML = categories.map(c =>
      `<button type="button" class="cm-cat ${state.category===c?"active":""}" data-category="${c}">${c}</button>`
    ).join("");
    document.querySelectorAll(".cm-cat").forEach(b => b.onclick = () => {
      state.category = b.dataset.category; renderCategories(); renderMenu();
    });
  }

  function renderMenu(){
    const q = state.search.toLowerCase();
    const items = menu.filter(i =>
      (state.category==="All" || i.category===state.category) &&
      (i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q))
    );
    $("cmMenuGrid").innerHTML = items.length ? items.map((i, idx) => {
      const id = menu.indexOf(i);
      return `<article class="cm-card">
        <div class="cm-card-top"><div class="cm-icon">${i.icon}</div><div class="cm-price">${money(i.price)}</div></div>
        <div class="cm-category-label">${i.category}</div>
        <h3>${i.name}</h3>
        <div class="cm-card-bottom"><span>Freshly prepared</span><button class="cm-add" data-add="${id}" type="button">+ Add</button></div>
      </article>`;
    }).join("") : `<div class="cm-empty">No menu items found.</div>`;

    document.querySelectorAll("[data-add]").forEach(b => b.onclick = () => addToCart(+b.dataset.add));
  }

  function addToCart(id){
    const found = state.cart.find(x => x.id===id);
    if(found) found.qty++;
    else state.cart.push({id, qty:1});
    renderCart(); toast(menu[id].name + " added to cart");
  }

  function changeQty(id, delta){
    const item = state.cart.find(x => x.id===id);
    if(!item) return;
    item.qty += delta;
    if(item.qty <= 0) state.cart = state.cart.filter(x => x.id!==id);
    renderCart();
  }

  function renderCart(){
    const totalQty = state.cart.reduce((s,x)=>s+x.qty,0);
    const total = state.cart.reduce((s,x)=>s+menu[x.id].price*x.qty,0);
    $("cmCartCount").textContent = totalQty;
    $("cmTotal").textContent = money(total);
    $("cmEmptyCart").style.display = state.cart.length ? "none" : "block";
    $("cmCartItems").innerHTML = state.cart.map(x => {
      const m = menu[x.id];
      return `<div class="cm-cart-item">
        <div><div class="cm-cart-item-name">${m.name}</div><div class="cm-qty">
          <button type="button" data-change="${x.id}|-1">−</button><strong>${x.qty}</strong>
          <button type="button" data-change="${x.id}|1">+</button>
          <button type="button" class="cm-remove" data-remove="${x.id}">Remove</button>
        </div></div>
        <strong>${money(m.price*x.qty)}</strong>
      </div>`;
    }).join("");
    document.querySelectorAll("[data-change]").forEach(b => b.onclick = () => {
      const [id,d] = b.dataset.change.split("|").map(Number); changeQty(id,d);
    });
    document.querySelectorAll("[data-remove]").forEach(b => b.onclick = () => {
      state.cart = state.cart.filter(x => x.id !== +b.dataset.remove); renderCart();
    });
  }

  function csvEscape(v){ return '"' + String(v ?? "").replace(/"/g,'""') + '"'; }
  function downloadCSV(order){
    const rows = [
      ["Order ID","Order Date","Customer Name","Phone","Item","Category","Quantity","Unit Price","Line Total","Note"],
      ...order.items.map(i => [order.id,order.date,order.customer.name,order.customer.phone,i.name,i.category,i.qty,i.price,i.qty*i.price,order.customer.note])
    ];
    const csv = rows.map(r=>r.map(csvEscape).join(",")).join("\n");
    const blob = new Blob([csv], {type:"text/csv;charset=utf-8;"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `order-${order.id}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  $("cmOrderForm").addEventListener("submit", async e => {
    e.preventDefault();
    if(!state.cart.length){ toast("Please add an item first"); return; }

    const order = {
      id: "ORD-" + Date.now(),
      date: new Date().toLocaleString(),
      status: "Pending",
      customer: {
        name:$("cmCustomerName").value.trim(),
        phone:$("cmCustomerPhone").value.trim(),
        note:$("cmCustomerNote").value.trim()
      },
      items: state.cart.map(x => ({...menu[x.id], qty:x.qty})),
      total: state.cart.reduce((s,x)=>s+menu[x.id].price*x.qty,0)
    };

    try {
      if(ORDER_API_URL && !ORDER_API_URL.includes("PASTE_YOUR")) {
        // URLSearchParams keeps the request simple for Google Apps Script.
        // The full order is sent as JSON inside the "data" field.
        await fetch(ORDER_API_URL, {
          method:"POST",
          mode:"no-cors",
          headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},
          body:new URLSearchParams({data: JSON.stringify(order)})
        });
        toast("Order sent to Google Sheet!");
      } else {
        downloadCSV(order);
        toast("Demo mode: CSV downloaded. Add Apps Script URL to use Google Sheets.");
      }

      state.cart=[]; renderCart();
      $("cmOrderForm").reset();
      startTracking(order);
    } catch(err) {
      console.error(err);
      toast("Could not send order. Please try again.");
    }
  });

  // ---- Order status tracker ----

  function stepIndex(status){ return STATUS_STEPS.findIndex(s => s.key === status); }

  function startTracking(order){
    state.activeOrder = order;
    clearTimeout(window.cmStatusTimer);
    clearInterval(window.cmStatusPoll);

    requestNotificationPermission();
    showView("tracker");
    renderTracker();

    $("cmTrackBtn").hidden = false;
    $("cmTrackBtn").classList.add("cm-track-btn-new");

    if(REAL_STATUS_URL){
      // Poll a real backend for live status instead of simulating.
      window.cmStatusPoll = setInterval(() => pollRealStatus(order), 4000);
    } else {
      scheduleNextStep(order);
    }
  }

  function scheduleNextStep(order){
    const idx = stepIndex(order.status);
    if(idx >= STATUS_STEPS.length - 1) return; // already Delivered
    const delay = STATUS_TIMELINE_MS[idx] ?? 10000;
    window.cmStatusTimer = setTimeout(() => {
      order.status = STATUS_STEPS[idx + 1].key;
      renderTracker();
      const step = STATUS_STEPS[idx + 1];
      toast(step.label + ": " + step.msg);
      notifyCustomer(order, step);
      if(state.activeOrder === order) scheduleNextStep(order);
    }, delay);
  }

  // ---- Browser notifications (works even if the customer switches tabs) ----
  function requestNotificationPermission(){
    if("Notification" in window && Notification.permission === "default"){
      Notification.requestPermission();
    }
  }

  function notifyCustomer(order, step){
    if(!("Notification" in window) || Notification.permission !== "granted") return;
    new Notification("Order " + order.id, {
      body: step.label + " — " + step.msg,
      icon: "d:\\cafe app\\img\\navlogo.png" // replace with a real hosted icon URL
    });
  }

  async function pollRealStatus(order){
    try {
      const res = await fetch(`${REAL_STATUS_URL}?orderId=${encodeURIComponent(order.id)}`);
      const data = await res.json();
      if(data.status && data.status !== order.status){
        order.status = data.status;
        renderTracker();
        toast(order.status + " update received");
      }
      if(order.status === "Delivered") clearInterval(window.cmStatusPoll);
    } catch(err){
      console.error("Status poll failed, falling back to simulation:", err);
      clearInterval(window.cmStatusPoll);
      scheduleNextStep(order);
    }
  }

  function renderTracker(){
    const order = state.activeOrder;
    if(!order) return;
    const currentIdx = stepIndex(order.status);

    $("cmTrackOrderId").textContent = order.id;
    $("cmTrackDot").style.background = order.status === "Delivered" ? "#4a9a5c" : "var(--accent)";

    $("cmTrackerSteps").innerHTML = STATUS_STEPS.map((s, i) => `
      <div class="cm-tstep ${i < currentIdx ? "done" : ""} ${i === currentIdx ? "active" : ""}">
        <div class="cm-tstep-line"></div>
        <div class="cm-tstep-circle">${i <= currentIdx ? s.icon : ""}</div>
        <div class="cm-tstep-label">${s.label}</div>
      </div>
    `).join("");

    $("cmTrackerMsg").textContent = STATUS_STEPS[currentIdx].msg;

    $("cmTrackerItems").innerHTML = order.items.map(i => `
      <div class="cm-cart-item">
        <div><div class="cm-cart-item-name">${i.name}</div><div class="cm-qty"><strong>x${i.qty}</strong></div></div>
        <strong>${money(i.price * i.qty)}</strong>
      </div>
    `).join("");
    $("cmTrackerTotal").textContent = money(order.total);
  }

  function showView(view){
    $("cmCartView").hidden = view !== "cart";
    $("cmTrackerView").hidden = view !== "tracker";
  }

  $("cmTrackBtn").onclick = () => {
    $("cmCartModal").classList.add("open");
    if(state.activeOrder){ showView("tracker"); renderTracker(); }
  };

  $("cmNewOrderBtn").onclick = () => {
    showView("cart");
    $("cmCartModal").classList.remove("open");
  };

  function toast(msg){
    const t=$("cmToast"); t.textContent=msg; t.classList.add("show");
    clearTimeout(window.cmToastTimer);
    window.cmToastTimer=setTimeout(()=>t.classList.remove("show"),2500);
  }

  $("cmSearch").addEventListener("input", e => {state.search=e.target.value; renderMenu();});
  $("cmOpenCart").onclick=()=>{ showView("cart"); $("cmCartModal").classList.add("open"); };
  document.querySelectorAll("[data-close-cart]").forEach(x=>x.onclick=()=>$("cmCartModal").classList.remove("open"));

  renderCategories(); renderMenu(); renderCart();
})();