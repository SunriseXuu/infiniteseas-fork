"use client";

import { useState } from "react";
import Image from "next/image";

import ContactButtons from "@/components/shared/ContactButtons";
import AppLoading from "@/components/ui/AppLoading";
import NoWalletMenu from "@/components/menus/NoWalletMenu";
import ConnectWalletForm from "@/components/form/ConnectWalletForm";
import CreatePlayerForm from "@/components/form/CreatePlayerForm";
import Link from "next/link";

export default function page() {
  const [noWalletFlag, setNoWalletFlag] = useState<boolean>(false);
  const [newPlayerFlag, setNewPlayerFlag] = useState<boolean>(false);
  const [pending, setPending] = useState<boolean>(false);

  return (
    <div className="w-full h-screen relative flex justify-center items-center">
      {/* No wallet menu */}
      {noWalletFlag && <NoWalletMenu handleCloseModal={() => setNoWalletFlag(false)} />}

      {/* Create new player */}
      {newPlayerFlag && <CreatePlayerForm handleCloseModal={() => setNewPlayerFlag(false)} />}

      <Image
        className="absolute w-full h-full z-0"
        src="/frontend/onboarding/cover.png"
        alt="cover-img"
        width={1024}
        height={768}
      />

      <Image
        className="w-2/3 absolute top-1/3 left-1/2 -translate-x-1/2 z-10"
        src="/frontend/onboarding/title.png"
        alt="title-img"
        width={1000}
        height={200}
      />

      {!newPlayerFlag && (
        <div className="w-1/3 absolute top-3/4 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center font-bold gap-6 z-40">
          {!pending ? (
            <>
              <ConnectWalletForm
                handleNoWallet={(code: string) => {
                  if (code === "NO_WALLET") setNoWalletFlag(true);
                }}
                handleNewPlayer={() => setNewPlayerFlag(true)}
                handlePending={(flag) => setPending(flag)}
              />

              <Link
                href="/faucet"
                className="w-72 h-20 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex flex-col justify-center items-center"
              >
                <span className="text-white text-3xl leading-none mt-1">FAUCET</span>
                <span className="text-[#D39853] text-sm leading-none mt-1">Move Testnet Faucet</span>
              </Link>
            </>
          ) : (
            <AppLoading size={256} />
          )}
        </div>
      )}

      <ContactButtons />
    </div>
  );
}
