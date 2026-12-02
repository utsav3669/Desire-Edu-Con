import Link from "next/link";
import Image from "next/image";

export default function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link className={`brand ${light ? "brand-light" : ""}`} href="/" aria-label="Desire Educational Consultancy home">
      <Image className="brand-mark" src="/images/brand/desire-logo.png" alt="" aria-hidden="true" width={719} height={244} priority={!light} />
    </Link>
  );
}
