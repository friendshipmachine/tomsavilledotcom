(() => {
  const endpoint = "https://script.google.com/macros/s/AKfycbxf4EBUqGQuAb6gy54kNY-xTx4IDcQfiYwKiGSmIJ5DNAHuzwPRioRDyXBlhYmrFrU6/exec";
  if (!endpoint || navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
  const id = crypto.randomUUID();
  let first = true;
  function ping() {
    if (document.visibilityState !== "visible") return;
    const body = JSON.stringify({id, path: location.pathname, view: first});
    first = false;
    fetch(endpoint, {
      method: "POST", mode: "no-cors", credentials: "omit",
      referrerPolicy: "no-referrer", keepalive: true, body
    }).catch(() => {});
  }
  ping();
  document.addEventListener("visibilitychange", ping);
  setInterval(ping, 30000);
})();
