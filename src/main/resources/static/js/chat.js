// StyleSync chat assistant widget. Shown only to logged-in users.
(function () {
    if (!sessionStorage.getItem("accessToken")) return;

    function make(tag, style, text) {
        const node = document.createElement(tag);
        node.style.cssText = style;
        if (text) node.textContent = text;
        return node;
    }

    const toggle = make("button",
        "position:fixed;right:20px;bottom:20px;z-index:1000;padding:12px 18px;border:0;" +
        "border-radius:24px;background:#3b2b25;color:#fff;cursor:pointer", "Chat with us");
    const panel = make("div",
        "position:fixed;right:20px;bottom:76px;z-index:1000;display:none;flex-direction:column;" +
        "width:min(320px,calc(100vw - 40px));height:400px;background:#fff;color:#222;" +
        "border:1px solid #ddd;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.2)");
    const log = make("div", "flex:1;overflow-y:auto;padding:12px;font-size:14px");
    const form = make("form", "display:flex;gap:6px;padding:8px;border-top:1px solid #ddd");
    const input = make("input", "flex:1;min-width:0;padding:8px");
    const send = make("button", "padding:8px 12px;cursor:pointer", "Send");

    input.maxLength = 500;
    input.placeholder = "Ask about your order";
    form.append(input, send);
    panel.append(log, form);
    document.body.append(panel, toggle);

    function show(who, text) {
        const line = make("p", "margin:0 0 10px;white-space:pre-wrap", who + ": " + text);
        log.appendChild(line);
        log.scrollTop = log.scrollHeight;
        return line;
    }

    show("StyleSync", "Hi! Ask me about your orders or our store.");

    toggle.addEventListener("click", () => {
        // Session ended: remove the chat and its order history
        if (!sessionStorage.getItem("accessToken")) {
            panel.remove();
            toggle.remove();
            return;
        }
        panel.style.display = panel.style.display === "none" ? "flex" : "none";
    });
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const message = input.value.trim();
        if (!message || send.disabled) return;

        show("You", message);
        input.value = "";
        send.disabled = true;
        const answer = show("StyleSync", "Typing...");

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + sessionStorage.getItem("accessToken")
                },
                body: JSON.stringify({ message })
            });
            if (response.status === 401) {
                answer.textContent = "StyleSync: Please log in again.";
                return;
            }
            const data = await response.json();
            answer.textContent = "StyleSync: " +
                (response.ok ? data.reply : data.message || "Something went wrong.");
        } catch (error) {
            answer.textContent = "StyleSync: Could not reach the server.";
        } finally {
            send.disabled = false;
        }
    });
})();
