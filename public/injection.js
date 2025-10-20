window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  if (event.data.type !== "PROMPTFLOW_INJECT_WORKFLOW" && event.data.type !== "PROMPTFLOW_UPDATE_WORKFLOW") return;

  const workflowJson = event.data.workflow;
  const isUpdate = event.data.type === "PROMPTFLOW_UPDATE_WORKFLOW";

  // Retry injection until store or canvas is ready
  const tryInjection = () => {
    const nuxt = window.$nuxt;
    const store = nuxt?.$store;
    const canvas = document.querySelector(".n8n-canvas");

    if (store) {
      try {
        if (isUpdate) {
          // For updates, replace the current workflow
          store.commit("workflows/setWorkflow", workflowJson);
          // Trigger a save action if available
          if (store.dispatch && typeof store.dispatch === 'function') {
            store.dispatch("workflows/saveWorkflow").catch(err => {
              console.warn("Auto-save failed:", err);
            });
          }
          console.log("Workflow updated via store!");
          window.postMessage({ type: "PROMPTFLOW_INJECTION_STATUS", success: true, method: "store-update" }, "*");
        } else {
          // For new workflows, use the standard injection
          store.commit("workflows/setWorkflow", workflowJson);
          const event = new CustomEvent("workflow:updated", { detail: workflowJson });
          document.dispatchEvent(event);
          console.log("Workflow injected via store!");
          window.postMessage({ type: "PROMPTFLOW_INJECTION_STATUS", success: true, method: "store" }, "*");
        }
        return;
      } catch (err) {
        console.warn("Store injection failed, falling back to paste", err);
      }
    }

    if (canvas) {
      try {
        canvas.focus();
        const pasteEvent = new ClipboardEvent("paste", {
          clipboardData: new DataTransfer(),
          bubbles: true,
          cancelable: true,
        });
        pasteEvent.clipboardData.setData("application/json", JSON.stringify(workflowJson));
        canvas.dispatchEvent(pasteEvent);
        
        if (isUpdate) {
          console.log("Workflow updated via canvas paste!");
          window.postMessage({ type: "PROMPTFLOW_INJECTION_STATUS", success: true, method: "paste-update" }, "*");
        } else {
          console.log("Workflow injected via canvas paste!");
          window.postMessage({ type: "PROMPTFLOW_INJECTION_STATUS", success: true, method: "paste" }, "*");
        }
        return;
      } catch (err) {
        console.warn("Canvas paste failed", err);
      }
    }

    // Retry after delay if neither method worked
    setTimeout(tryInjection, 500);
  };

  tryInjection();
});
