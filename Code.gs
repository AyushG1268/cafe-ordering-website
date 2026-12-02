/**
 * CAFE ORDER BACKEND — Google Apps Script
 * ----------------------------------------
 * Handles 3 things using one Google Sheet ("Orders" tab):
 *   1. Customer places an order      -> doPost (default / action=newOrder)
 *   2. Owner updates order status    -> doPost (action=updateStatus)
 *   3. Customer page checks status   -> doGet  (?orderId=...)
 *   4. Staff panel lists open orders -> doGet  (?active=1)
 *
 * SETUP:
 *   1. Open (or create) the Google Sheet you want orders saved to.
 *   2. Extensions -> Apps Script. Paste this whole file in, replacing
 *      whatever is there now.
 *   3. Deploy -> New deployment -> Web app.
 *        Execute as: Me
 *        Who has access: Anyone
 *   4. Copy the deployment URL — it goes in BOTH:
 *        - ORDER_API_URL in menu-section.html (customer page)
 *        - API_URL in staff-panel.html (your page)
 *   5. If you already had a script here for saving orders, this file
 *      replaces it — it does everything the old one did, plus status.
 */

const SHEET_NAME = "Orders";
const COLS = ["OrderID","Date","Name","Phone","Note","ItemsJSON","Total","Status","LastUpdated"];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(COLS);
  }
  return sheet;
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function findRowByOrderId_(sheet, orderId) {
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(orderId)) return { rowIndex: i + 1, row: data[i] };
  }
  return null;
}

function doPost(e) {
  const sheet = getSheet_();
  const p = e.parameter;
  const action = p.action || "newOrder";

  if (action === "updateStatus") {
    const found = findRowByOrderId_(sheet, p.orderId);
    if (!found) return jsonOut_({ ok: false, error: "Order not found" });
    sheet.getRange(found.rowIndex, 8).setValue(p.status);       // Status column
    sheet.getRange(found.rowIndex, 9).setValue(new Date());     // LastUpdated column
    return jsonOut_({ ok: true, orderId: p.orderId, status: p.status });
  }

  // default: save a brand new order
  const order = JSON.parse(p.data);
  sheet.appendRow([
    order.id,
    order.date,
    order.customer.name,
    order.customer.phone,
    order.customer.note,
    JSON.stringify(order.items),
    order.total,
    order.status || "Pending",
    new Date()
  ]);
  return jsonOut_({ ok: true, orderId: order.id });
}

function doGet(e) {
  const sheet = getSheet_();
  const p = e.parameter;

  // Customer page: check one order's status
  if (p.orderId) {
    const found = findRowByOrderId_(sheet, p.orderId);
    if (!found) return jsonOut_({ found: false });
    return jsonOut_({
      found: true,
      id: found.row[0],
      status: found.row[7],
      total: found.row[6]
    });
  }

  // Staff panel: list every order that isn't Delivered yet
  if (p.active === "1") {
    const data = sheet.getDataRange().getValues();
    const orders = [];
    for (let i = 1; i < data.length; i++) {
      if (data[i][7] !== "Delivered") {
        orders.push({
          id: data[i][0],
          name: data[i][2],
          phone: data[i][3],
          total: data[i][6],
          status: data[i][7]
        });
      }
    }
    // Most recent first
    orders.reverse();
    return jsonOut_({ orders: orders });
  }

  return jsonOut_({ error: "Provide ?orderId=... or ?active=1" });
}
