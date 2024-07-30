import Link from "next/link";

export default function NoWalletMenu({ handleCloseModal }: { handleCloseModal: () => void }) {
  return (
    <div className="w-1/3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 flex flex-col bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-white px-8 py-12 gap-12">
      <h2 className="text-center text-4xl font-bold">Seems like there is no wallet plugin in your browser</h2>

      <div className="flex justify-center items-center text-2xl font-bold gap-6">
        <Link
          href="https://chromewebstore.google.com/detail/sui-wallet/opcgpfmipidbgpenhmajoajpbobppdil"
          target="_blank"
          className="w-48 h-16 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center"
        >
          <span className="leading-none mt-1">Install</span>
        </Link>
        <button
          className="w-48 h-16 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center"
          type="button"
          onClick={handleCloseModal}
        >
          <span className="leading-none mt-1">Cancel</span>
        </button>
      </div>
    </div>
  );
}
