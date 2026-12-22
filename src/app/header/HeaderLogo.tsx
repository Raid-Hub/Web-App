import Image from "next/image"

export const HeaderLogo = () => (
    <div className="flex items-center justify-center gap-4 p-[0.2rem]">
        <Image src="/logo.png" alt="logo" width={35} height={35} />
        <span className="font-['Inter',sans-serif] text-[1.25rem] font-extrabold tracking-[2px] whitespace-nowrap text-white uppercase max-md:hidden">
            Raid<span className="text-raidhub">Hub</span>
        </span>
    </div>
)
