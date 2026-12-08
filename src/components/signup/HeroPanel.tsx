import Image from "next/image";

/** Desktop-only left panel (hidden below `lg`). */
export function HeroPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-[#E4CBE8] lg:block">
      {/* big purple arc */}
      <div className="absolute -left-[30%] top-[34%] h-[160%] w-[170%] rounded-full bg-[#CF94E0]" />

      <div className="relative z-10 px-10 pt-10 xl:px-14">
        <Image
          src="/images/mamasure-logo.png"
          alt="Mamasure"
          width={230}
          height={110}
          priority
          className="mx-auto h-auto w-[210px]"
        />
        <h2 className="mt-8 text-5xl font-extrabold leading-[1.05] tracking-tight text-black xl:text-6xl">
          Your plan
          <span className="block text-[#E0206F]">starts here</span>
        </h2>
        <p className="mt-4 max-w-[17rem] text-sm text-neutral-900">
          A few details now, then start setting your maternity goal.
        </p>
      </div>

      {/* floating badges */}
      <svg className="absolute left-[46%] top-[40%] z-10 h-12 w-12 text-[#E0206F]" viewBox="0 0 48 48" aria-hidden>
        <path fill="currentColor" d="M24 6a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM8 42c0-9 6-15 16-15s16 6 16 15z" />
        <path fill="#fff" d="M24 38.5c-4-3-6-5-6-7.3 0-1.8 1.4-3 3-3 1.2 0 2.3.7 3 1.8.7-1.1 1.8-1.8 3-1.8 1.6 0 3 1.2 3 3 0 2.3-2 4.3-6 7.3z" />
      </svg>
      <svg className="absolute bottom-[22%] left-[8%] z-10 h-14 w-14 text-[#A816C6]" viewBox="0 0 48 48" aria-hidden>
        <path fill="currentColor" d="M22 44V24C10 24 6 14 6 8c11 0 16 6 16 16zM26 36V22c0-8 6-12 16-12 0 10-5 16-16 16z" />
      </svg>

      <Image
        src="/images/signup-hero.png"
        alt=""
        width={520}
        height={720}
        priority
        sizes="(min-width:1024px) 40vw, 0px"
        className="absolute bottom-0 right-0 z-10 h-auto w-[62%] max-w-[360px] object-contain"
      />
    </aside>
  );
}