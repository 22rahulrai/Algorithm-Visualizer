import { useState } from "react";
import { buildHash } from "../lib/link.js";

const onlyHere = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);

export default function ShareButton({ id, raw, step }) {
  const [shared, setShared] = useState(null);

  const share = async () => {
    const url = window.location.href.split("#")[0] + buildHash(id, raw, step);
    let copied = true;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      copied = false; // blocked by the browser, so show the link to copy by hand
    }
    setShared({ url, copied, step });
  };

  return (
    <>
      <button type="button" onClick={share}>Copy link</button>
      {shared && (
        <div className="share-result" role="status">
          <p>
            {shared.copied ? "Link copied." : "Copy this link:"} It opens this exact input{shared.step ? ` at step ${shared.step}` : ""}.
            {onlyHere && " Right now the site runs only on your computer, so put it online before you send links to others."}
          </p>
          {!shared.copied && <input type="text" readOnly aria-label="Share link" value={shared.url} onFocus={(e) => e.target.select()} />}
        </div>
      )}
    </>
  );
}
