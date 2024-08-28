"use client";

import Image from "next/image";
import Link from "next/link";

export default function ContactButtons() {
  return (
    <div className="absolute top-6 right-6 flex items-center gap-3">
      <Link
        href="https://claim.infiniteseas.io/"
        target="_blank"
        className="w-12 h-12 flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
      >
        <Image
          className="w-1/2 rounded-full ml-0.5"
          src="/frontend/onboarding/nft.png"
          alt="nft"
          width={32}
          height={32}
          priority
        />
      </Link>

      <Link
        href="https://discord.gg/6WTqKq2B"
        target="_blank"
        className="w-12 h-12 flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
      >
        <Image
          className="w-1/2 ml-0.5"
          src="/frontend/onboarding/discord.png"
          alt="discord"
          width={32}
          height={32}
          priority
        />
      </Link>

      <Link
        href="https://x.com/InfiniseasDev"
        target="_blank"
        className="w-12 h-12 flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
      >
        <Image
          className="w-1/2 ml-0.5"
          src="/frontend/onboarding/twitter.png"
          alt="twitter"
          width={32}
          height={32}
          priority
        />
      </Link>
    </div>
  );
}
