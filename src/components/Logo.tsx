import Image from "next/image";
import Link from "next/link";

interface Props {
  variant?: "full" | "icon";
  priority?: boolean;
  onClick?: () => void;
}

export function Logo({ variant = "full", priority = false, onClick }: Props) {
  const full = variant === "full";
  return (
    <Link href="/" className="logo-link" aria-label="TECH BY AFRICA home" onClick={onClick}>
      <Image
        src={full ? "/logos/tech-by-africa-logo.png" : "/logos/tech-by-africa-icon.png"}
        alt="TECH BY AFRICA"
        width={full ? 1400 : 512}
        height={full ? 476 : 512}
        priority={priority}
        className={full ? "logo-img" : "logo-img logo-img-icon"}
      />
    </Link>
  );
}
