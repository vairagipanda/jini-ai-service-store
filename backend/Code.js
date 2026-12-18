// ============================================================================
// GOOGLE APPS SCRIPT + GOOGLE DRIVE JSON BACKEND FOR JINI AI SERVICE
// Deploy under bikrammondalrr840@gmail.com ("Execute as: Me", "Access: Anyone")
// ============================================================================

const DRIVE_FOLDER_NAME = "JINI_AI_Store_DB";
const DRIVE_IMAGES_FOLDER_NAME = "images";

const USERS_SHEET = "Users";
const PRODUCTS_SHEET = "Products";
const MESSAGES_SHEET = "Messages";
const BLOGS_SHEET = "Blogs";
const SETTINGS_SHEET = "Settings";
const ORDERS_SHEET = "Orders";

// ============================================================================
// GOOGLE DRIVE JSON STORAGE HELPERS
// ============================================================================

function getOrCreateDriveFolder(name, parentFolder) {
  const root = parentFolder || DriveApp.getRootFolder();
  const folders = root.getFoldersByName(name);
  if (folders.hasNext()) return folders.next();
  return root.createFolder(name);
}

function getDbFolder() {
  return getOrCreateDriveFolder(DRIVE_FOLDER_NAME);
}

function readDriveJson(filename, fallback) {
  try {
    const folder = getDbFolder();
    const files = folder.getFilesByName(filename);
    if (!files.hasNext()) return fallback;
    const content = files.next().getBlob().getDataAsString();
    return content ? JSON.parse(content) : fallback;
  } catch (err) {
    return fallback;
  }
}

function writeDriveJson(filename, data) {
  const folder = getDbFolder();
  const jsonText = JSON.stringify(data, null, 2);
  const files = folder.getFilesByName(filename);
  if (files.hasNext()) {
    files.next().setContent(jsonText);
  } else {
    folder.createFile(filename, jsonText, MimeType.PLAIN_TEXT);
  }
}

function saveImageToDrive(filename, base64OrUrl, meta) {
  const dbFolder = getDbFolder();
  const imgFolder = getOrCreateDriveFolder(DRIVE_IMAGES_FOLDER_NAME, dbFolder);
  let driveUrl = base64OrUrl;

  if (base64OrUrl && String(base64OrUrl).indexOf("data:") === 0) {
    const parts = String(base64OrUrl).split(",");
    const mimeMatch = parts[0].match(/data:(.*?);base64/);
    const mime = mimeMatch ? mimeMatch[1] : "image/png";
    const bytes = Utilities.base64Decode(parts[1]);
    const blob = Utilities.newBlob(bytes, mime, filename || ("img_" + Date.now() + ".png"));
    const file = imgFolder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    driveUrl = "https://drive.google.com/uc?export=view&id=" + file.getId();
  }

  const images = readDriveJson("images.json", []);
  const record = {
    id: (meta && meta.id) || Utilities.getUuid(),
    name: filename || "image",
    url: driveUrl,
    createdAt: new Date().toISOString()
  };
  images.unshift(record);
  writeDriveJson("images.json", images);
  return record;
}

function syncSheetToDriveJson(doc) {
  writeDriveJson("products.json", handleGetProducts(doc).data || []);
  writeDriveJson("users.json", handleGetUsers(doc).data || []);
  writeDriveJson("blogs.json", handleGetBlogs(doc).data || []);
  writeDriveJson("settings.json", handleGetSettings(doc).data || {});
}

function getOrCreateSpreadsheet() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;

  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty("SPREADSHEET_ID");
  if (savedId) {
    try {
      return SpreadsheetApp.openById(savedId);
    } catch (e) {}
  }

  const dbFolder = getDbFolder();
  const existing = dbFolder.getFilesByName("JINI_AI_Store_Sheet");
  if (existing.hasNext()) {
    const file = existing.next();
    props.setProperty("SPREADSHEET_ID", file.getId());
    return SpreadsheetApp.openById(file.getId());
  }

  const ss = SpreadsheetApp.create("JINI_AI_Store_Sheet");
  const file = DriveApp.getFileById(ss.getId());
  dbFolder.addFile(file);
  DriveApp.getRootFolder().removeFile(file);
  props.setProperty("SPREADSHEET_ID", ss.getId());
  return ss;
}

// ============================================================================
// INITIAL SETUP
// ============================================================================

function setup() {
  const doc = getOrCreateSpreadsheet();

  let userSheet = doc.getSheetByName(USERS_SHEET);
  if (!userSheet) {
    userSheet = doc.insertSheet(USERS_SHEET);
    userSheet.appendRow(["ID", "PhoneNumber", "Password", "Data"]);
  }

  let prodSheet = doc.getSheetByName(PRODUCTS_SHEET);
  if (!prodSheet) {
    prodSheet = doc.insertSheet(PRODUCTS_SHEET);
    prodSheet.appendRow(["ID", "Category", "Data"]);
  }

  let msgSheet = doc.getSheetByName(MESSAGES_SHEET);
  if (!msgSheet) {
    msgSheet = doc.insertSheet(MESSAGES_SHEET);
    msgSheet.appendRow(["ID", "UserID", "UserName", "UserPhone", "Message", "Timestamp"]);
  }

  let blogSheet = doc.getSheetByName(BLOGS_SHEET);
  if (!blogSheet) {
    blogSheet = doc.insertSheet(BLOGS_SHEET);
    blogSheet.appendRow(["ID", "Title", "Date", "Data"]);
  }

  let orderSheet = doc.getSheetByName(ORDERS_SHEET);
  if (!orderSheet) {
    orderSheet = doc.insertSheet(ORDERS_SHEET);
    orderSheet.appendRow(["ID", "UserPhone", "TotalINR", "Status", "Data"]);
  }

  let settingSheet = doc.getSheetByName(SETTINGS_SHEET);
  if (!settingSheet) {
    settingSheet = doc.insertSheet(SETTINGS_SHEET);
    settingSheet.appendRow(["Key", "Value"]);
    settingSheet.appendRow(["heroTitle", 'Turn ideas into <span class="gradient-text-aurora">automated</span> growth.']);
    settingSheet.appendRow(["heroDescription", "We design and provide custom AI systems, automation tools, and premium software subscriptions that save time, reduce costs, and unlock new opportunities."]);
  }

  const adminRow = userSheet.getDataRange().getValues().find(r => r[1] == '9999999999');
  if (!adminRow) {
    userSheet.appendRow([
      Utilities.getUuid(),
      '9999999999',
      'admin',
      JSON.stringify({ name: 'Super Admin', role: 'ADMIN', purchases: [] })
    ]);
  }

  // Initialize Drive folder & JSON files
  getDbFolder();
  syncSheetToDriveJson(doc);
  if (!readDriveJson("orders.json", null)) writeDriveJson("orders.json", []);
  if (!readDriveJson("messages.json", null)) writeDriveJson("messages.json", []);
  if (!readDriveJson("images.json", null)) writeDriveJson("images.json", []);
}

// ============================================================================
// HTTP ENTRYPOINT
// ============================================================================

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    const doc = getOrCreateSpreadsheet();
    let payload = {};
    if (e && e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    }

    const action = payload.action;
    let result = {};

    switch (action) {
      case 'login': result = handleLogin(doc, payload); break;
      case 'register': result = handleRegister(doc, payload); break;
      case 'addProduct': result = handleAddProduct(doc, payload); break;
      case 'updateProduct': result = handleUpdateProduct(doc, payload); break;
      case 'deleteProduct': result = handleDeleteProduct(doc, payload); break;
      case 'getProducts': result = handleGetProducts(doc); break;
      case 'getUsers': result = handleGetUsers(doc); break;
      case 'assignProduct': result = handleAssignProduct(doc, payload); break;
      case 'updateUserPurchase': result = handleUpdateUserPurchase(doc, payload); break;
      case 'createOrder': result = handleCreateOrder(doc, payload); break;
      case 'getOrders': result = handleGetOrders(); break;
      case 'saveImage': result = handleSaveImage(payload); break;
      case 'sendMessage': result = handleSendMessage(doc, payload); break;
      case 'addBlog': result = handleAddBlog(doc, payload); break;
      case 'getBlogs': result = handleGetBlogs(doc); break;
      case 'deleteBlog': result = handleDeleteBlog(doc, payload); break;
      case 'getSettings': result = handleGetSettings(doc); break;
      case 'saveSettings': result = handleSaveSettings(doc, payload); break;
      default: result = { success: false, message: "Invalid action" };
    }

    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, message: "Error: " + err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// ============================================================================
// HANDLERS (SHEETS + DRIVE JSON)
// ============================================================================

function handleLogin(doc, data) {
  const sheet = doc.getSheetByName(USERS_SHEET);
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (String(row[1]) === String(data.phoneNumber) && String(row[2]) === String(data.password)) {
      const userData = JSON.parse(row[3]);
      return {
        success: true,
        message: "Login successful",
        data: {
          user: {
            id: row[0],
            phoneNumber: row[1],
            name: userData.name,
            role: userData.role,
            purchases: userData.purchases || []
          },
          token: Utilities.getUuid()
        }
      };
    }
  }
  return { success: false, message: "Invalid credentials" };
}

function handleRegister(doc, data) {
  const sheet = doc.getSheetByName(USERS_SHEET);
  const rows = sheet.getDataRange().getValues();
  const exists = rows.find(r => String(r[1]) === String(data.phoneNumber));
  if (exists) return { success: false, message: "Phone already registered" };

  const id = data.id || Utilities.getUuid();
  const userJson = JSON.stringify({
    name: data.name,
    role: 'USER',
    createdAt: data.createdAt || new Date().toISOString(),
    purchases: []
  });
  sheet.appendRow([id, "'" + data.phoneNumber, data.password, userJson]);
  writeDriveJson("users.json", handleGetUsers(doc).data || []);
  return { success: true, message: "Registered successfully" };
}

function handleAddProduct(doc, data) {
  const sheet = doc.getSheetByName(PRODUCTS_SHEET);
  const id = data.id || Utilities.getUuid();

  const productData = {
    id: id,
    name: data.name,
    category: data.category,
    price: Number(data.price),
    shortDescription: data.shortDescription,
    description: data.description,
    imageUrl: data.imageUrl,
    installationVideoUrl: data.installationVideoUrl || '',
    discountCode: data.discountCode,
    offerDetails: data.offerDetails,
    isHot: data.isHot,
    createdAt: new Date().toISOString()
  };

  sheet.appendRow([id, data.category, JSON.stringify(productData)]);
  writeDriveJson("products.json", handleGetProducts(doc).data || []);
  return { success: true, message: "Product added", data: productData };
}

function handleUpdateProduct(doc, data) {
  const sheet = doc.getSheetByName(PRODUCTS_SHEET);
  const rows = sheet.getDataRange().getValues();
  const rowIndex = rows.findIndex(r => r[0] == data.id);
  if (rowIndex === -1) return { success: false, message: "Product not found" };

  const productData = {
    ...data,
    price: Number(data.price),
    updatedAt: new Date().toISOString()
  };

  sheet.getRange(rowIndex + 1, 2).setValue(data.category);
  sheet.getRange(rowIndex + 1, 3).setValue(JSON.stringify(productData));
  writeDriveJson("products.json", handleGetProducts(doc).data || []);
  return { success: true, message: "Product updated" };
}

function handleDeleteProduct(doc, data) {
  const sheet = doc.getSheetByName(PRODUCTS_SHEET);
  const rows = sheet.getDataRange().getValues();
  const rowIndex = rows.findIndex(r => r[0] == data.id);
  if (rowIndex === -1) return { success: false, message: "Product not found" };

  sheet.deleteRow(rowIndex + 1);
  writeDriveJson("products.json", handleGetProducts(doc).data || []);
  return { success: true, message: "Product deleted" };
}

function handleGetProducts(doc) {
  const sheet = doc.getSheetByName(PRODUCTS_SHEET);
  const rows = sheet.getDataRange().getValues();
  const products = [];
  for (let i = 1; i < rows.length; i++) {
    try {
      if (rows[i][2]) products.push(JSON.parse(rows[i][2]));
    } catch (err) {}
  }
  return { success: true, data: products };
}

function handleGetUsers(doc) {
  const sheet = doc.getSheetByName(USERS_SHEET);
  const rows = sheet.getDataRange().getValues();
  const users = [];
  for (let i = 1; i < rows.length; i++) {
    try {
      const userData = JSON.parse(rows[i][3]);
      users.push({
        id: rows[i][0],
        phoneNumber: rows[i][1],
        name: userData.name,
        role: userData.role,
        createdAt: userData.createdAt,
        purchases: userData.purchases || []
      });
    } catch (err) {}
  }
  return { success: true, data: users };
}

function handleAssignProduct(doc, data) {
  const sheet = doc.getSheetByName(USERS_SHEET);
  const rows = sheet.getDataRange().getValues();
  const rowIndex = rows.findIndex(r => r[0] == data.userId);
  if (rowIndex === -1) return { success: false, message: "User not found" };

  const userData = JSON.parse(rows[rowIndex][3]);
  if (!userData.purchases) userData.purchases = [];

  userData.purchases.push({
    id: Utilities.getUuid(),
    productId: data.productId,
    productName: data.productName,
    purchaseDate: new Date().toISOString(),
    expiryDate: data.expiryDate,
    active: true
  });

  sheet.getRange(rowIndex + 1, 4).setValue(JSON.stringify(userData));
  writeDriveJson("users.json", handleGetUsers(doc).data || []);
  return { success: true, message: "Product assigned successfully" };
}

function handleUpdateUserPurchase(doc, data) {
  const sheet = doc.getSheetByName(USERS_SHEET);
  const rows = sheet.getDataRange().getValues();
  const rowIndex = rows.findIndex(r => r[0] == data.userId);
  if (rowIndex === -1) return { success: false, message: "User not found" };

  const userData = JSON.parse(rows[rowIndex][3]);
  if (!userData.purchases) return { success: false, message: "No purchases to update" };

  const pIndex = userData.purchases.findIndex(p => p.id === data.purchaseId);
  if (pIndex === -1) return { success: false, message: "Purchase not found" };

  userData.purchases[pIndex].expiryDate = data.expiryDate;
  userData.purchases[pIndex].active = true;

  sheet.getRange(rowIndex + 1, 4).setValue(JSON.stringify(userData));
  writeDriveJson("users.json", handleGetUsers(doc).data || []);
  return { success: true, message: "Subscription renewed/updated successfully" };
}

function handleCreateOrder(doc, data) {
  let sheet = doc.getSheetByName(ORDERS_SHEET);
  if (!sheet) {
    sheet = doc.insertSheet(ORDERS_SHEET);
    sheet.appendRow(["ID", "UserPhone", "TotalINR", "Status", "Data"]);
  }

  const order = {
    id: data.id || Utilities.getUuid(),
    userId: data.userId || '',
    userName: data.userName || 'Guest',
    userPhone: data.userPhone || 'N/A',
    items: data.items || [],
    totalInr: Number(data.totalInr || 0),
    status: data.status || 'pending_whatsapp',
    createdAt: data.createdAt || new Date().toISOString()
  };

  sheet.appendRow([order.id, "'" + order.userPhone, order.totalInr, order.status, JSON.stringify(order)]);
  const orders = readDriveJson("orders.json", []);
  orders.unshift(order);
  writeDriveJson("orders.json", orders);

  return { success: true, message: "Order saved to Drive JSON", data: order };
}

function handleGetOrders() {
  const orders = readDriveJson("orders.json", []);
  return { success: true, data: orders };
}

function handleSaveImage(data) {
  const record = saveImageToDrive(data.name || ("image_" + Date.now() + ".png"), data.dataUrl || data.url, data);
  return { success: true, message: "Image saved to Drive", data: record };
}

function handleSendMessage(doc, data) {
  const sheet = doc.getSheetByName(MESSAGES_SHEET);
  const msg = {
    id: Utilities.getUuid(),
    userId: data.userId,
    userName: data.userName,
    userPhone: data.userPhone,
    message: data.message,
    timestamp: data.createdAt || new Date().toISOString()
  };
  sheet.appendRow([msg.id, msg.userId, msg.userName, "'" + msg.userPhone, msg.message, msg.timestamp]);

  const messages = readDriveJson("messages.json", []);
  messages.unshift(msg);
  writeDriveJson("messages.json", messages);

  return { success: true, message: "Message sent successfully" };
}

function handleAddBlog(doc, data) {
  const sheet = doc.getSheetByName(BLOGS_SHEET);
  const id = data.id || Utilities.getUuid();
  const date = data.date || new Date().toISOString();

  const blogData = {
    id: id,
    title: data.title,
    excerpt: data.excerpt,
    content: data.content,
    imageUrl: data.imageUrl,
    date: date
  };

  sheet.appendRow([id, data.title, date, JSON.stringify(blogData)]);
  writeDriveJson("blogs.json", handleGetBlogs(doc).data || []);
  return { success: true, message: "Blog posted successfully" };
}

function handleGetBlogs(doc) {
  const sheet = doc.getSheetByName(BLOGS_SHEET);
  const rows = sheet.getDataRange().getValues();
  const blogs = [];
  for (let i = 1; i < rows.length; i++) {
    try {
      if (rows[i][3]) blogs.push(JSON.parse(rows[i][3]));
    } catch (err) {}
  }
  return { success: true, data: blogs };
}

function handleDeleteBlog(doc, data) {
  const sheet = doc.getSheetByName(BLOGS_SHEET);
  const rows = sheet.getDataRange().getValues();
  const rowIndex = rows.findIndex(r => r[0] == data.id);
  if (rowIndex === -1) return { success: false, message: "Blog not found" };

  sheet.deleteRow(rowIndex + 1);
  writeDriveJson("blogs.json", handleGetBlogs(doc).data || []);
  return { success: true, message: "Blog deleted" };
}

function handleGetSettings(doc) {
  const sheet = doc.getSheetByName(SETTINGS_SHEET);
  if (!sheet) return { success: true, data: {} };

  const rows = sheet.getDataRange().getValues();
  const settings = {};
  for (let i = 1; i < rows.length; i++) {
    settings[rows[i][0]] = rows[i][1];
  }
  return { success: true, data: settings };
}

function handleSaveSettings(doc, data) {
  let sheet = doc.getSheetByName(SETTINGS_SHEET);
  if (!sheet) {
    sheet = doc.insertSheet(SETTINGS_SHEET);
    sheet.appendRow(["Key", "Value"]);
  }

  const rows = sheet.getDataRange().getValues();
  const updateOrAppend = (key, value) => {
    const rowIndex = rows.findIndex(r => r[0] === key);
    if (rowIndex > -1) {
      sheet.getRange(rowIndex + 1, 2).setValue(value);
    } else {
      sheet.appendRow([key, value]);
    }
  };

  if (data.heroTitle) updateOrAppend("heroTitle", data.heroTitle);
  if (data.heroDescription) updateOrAppend("heroDescription", data.heroDescription);

  writeDriveJson("settings.json", handleGetSettings(doc).data || {});
  return { success: true, message: "Settings saved" };
}
