export function PortalHeader() {
  return (
    <header className="portal-header">
      <div className="portal-header__inner">
        <a
          href="./"
          className="brand"
          aria-label="Снабжение — Кабинет покупателя"
        >
          <img
            src="./brand/logo-full.png"
            width={1537}
            height={353}
            alt="Снабжение — Кабинет покупателя"
            className="brand__logo"
            decoding="async"
          />
        </a>
      </div>
    </header>
  );
}
