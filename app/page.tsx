"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";

import ContactButtons from "@/components/shared/ContactButtons";
import AppLoading from "@/components/ui/AppLoading";
import NoWalletMenu from "@/components/menus/NoWalletMenu";
import ConnectWalletForm from "@/components/form/ConnectWalletForm";
// import { PLAY_BUTTON_CLICK_SOUND } from "@/components/shared/audio";

const CreatePlayerForm = dynamic(() => import("@/components/form/CreatePlayerForm"), { ssr: false });

export default function Page() {
  const [noWalletMenuFlag, setNoWalletMenuFlag] = useState<boolean>(false);
  const [newPlayerMenuFlag, setNewPlayerMenuFlag] = useState<boolean>(false);
  const [pending, setPending] = useState<boolean>(false);

  return (
    <div className="w-full h-screen relative flex justify-center items-center">
      {/* No wallet menu */}
      {noWalletMenuFlag && <NoWalletMenu handleCloseModal={() => setNoWalletMenuFlag(false)} />}

      {/* Create new player */}
      {newPlayerMenuFlag && (
        <CreatePlayerForm
          handleCloseModal={(registerFlag) => {
            setNewPlayerMenuFlag(false);
            if (!registerFlag) setPending(false);
          }}
        />
      )}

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

      {!newPlayerMenuFlag && (
        <div className="w-1/3 absolute top-3/4 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center font-bold gap-6 z-40">
          {!pending ? (
            <>
              <ConnectWalletForm
                handleNoWallet={(code: string) => {
                  if (code === "NO_WALLET") setNoWalletMenuFlag(true);
                }}
                handleNewPlayer={() => setNewPlayerMenuFlag(true)}
                handlePending={(flag) => setPending(flag)}
              />

              <Link
                href="/faucet"
                className="w-72 h-20 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex flex-col justify-center items-center"
                // onClick={() => PLAY_BUTTON_CLICK_SOUND()}
              >
                <span className="text-white text-3xl leading-none mt-1">FAUCET</span>
                <span className="text-[#D39853] text-sm leading-none mt-1">SUI Testnet Faucet</span>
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
