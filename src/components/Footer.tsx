import { INSTAGRAM_HANDLE, INSTAGRAM_URL, PHONE_DISPLAY, WA_MESSAGES, waLink } from "@/data/site";
import { FOOTER } from "@/data/content";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={`on-olive ${styles.footer}`}>
      <div className={`wrap ${styles.row}`}>
        <span>{FOOTER.copy}</span>
        <span>
          {PHONE_DISPLAY} ·{" "}
          <a href={waLink(WA_MESSAGES.general)} target="_blank" rel="noopener">
            WhatsApp
          </a>{" "}
          ·{" "}
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener">
            {INSTAGRAM_HANDLE}
          </a>
        </span>
      </div>
    </footer>
  );
}
