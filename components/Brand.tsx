import Link from "next/link";
import Image from "next/image";

export default function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link className={`brand ${light ? "brand-light" : ""}`} href="/" aria-label="Desire Educational Consultancy home">
      <Image className="brand-mark" src="/images/brand/desire-mark.png" alt="" aria-hidden="true" width={156} height={167} priority={!light} />
      <span className="brand-copy">
        <span className="brand-word">DESIRE<span className="brand-period">.</span></span>
        <span className="brand-descriptor">EDUCATIONAL CONSULTANCY</span>
      </span>
    </Link>
  );
}
