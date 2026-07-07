// 本地演示账号表（IndexedDB，非真 SQL / 无后端 / 不出网络 / 不存密码明文）。
// 仅当 lib/config.ts 的 DEMO_LOCAL_ACCOUNTS=true 时启用；不支持 IndexedDB 时降级 localStorage。

export interface LocalAccount {
  email: string;
  name: string;
  company?: string;
  role: "demand" | "supply";
  country: string;
  createdAt: string;
}

const DB_NAME = "eurasia-demo-accounts";
const STORE = "accounts";
const LS_KEY = "eurasia-demo-accounts-ls";

function hasIDB(): boolean {
  return typeof window !== "undefined" && "indexedDB" in window;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "email" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// ---- localStorage 降级实现 ----
function lsAll(): LocalAccount[] {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) ?? "[]");
  } catch {
    return [];
  }
}
function lsSave(list: LocalAccount[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(list));
}

/** 新增账号（不存密码）。同邮箱覆盖。 */
export async function addAccount(account: LocalAccount): Promise<void> {
  if (!hasIDB()) {
    const list = lsAll().filter((a) => a.email !== account.email);
    list.push(account);
    lsSave(list);
    return;
  }
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(account);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

/** 按邮箱查账号。 */
export async function findByEmail(
  email: string,
): Promise<LocalAccount | undefined> {
  if (!hasIDB()) return lsAll().find((a) => a.email === email);
  const db = await openDB();
  const acc = await new Promise<LocalAccount | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(email);
    req.onsuccess = () => resolve(req.result as LocalAccount | undefined);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return acc;
}

/** 列出全部账号。 */
export async function listAccounts(): Promise<LocalAccount[]> {
  if (!hasIDB()) return lsAll();
  const db = await openDB();
  const all = await new Promise<LocalAccount[]>((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result as LocalAccount[]);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return all;
}
